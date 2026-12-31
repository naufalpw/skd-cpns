import path from 'node:path';
import type { FastifyInstance } from 'fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  buildSkbTryoutCatalog,
  getDefaultSkbTryoutCatalog,
  type SkbTryoutCatalog,
} from '@skd/shared';
import { buildApp } from '../src/app';
import { env, REPO_ROOT } from '../src/config/env';
import { createDbConnection, type DbConnection } from '../src/db/index';
import { runMigrations } from '../src/db/migrate';
import {
  authSessions,
  skbExamSessionAnswers,
  skbExamSessions,
  userPracticeProgress,
  users,
} from '../src/db/schema';
import { runSeed } from '../src/db/seed';
import { LocalStorageProvider } from '../src/services/storage.service';
import { SKD_STUDY_MODULES } from '../../web/src/data/study-modules-skd';
import { SKD_EXTRA_SUBMATERIAL_QUIZZES } from '../../web/src/data/skd-submaterial-quizzes';

function extractCookieHeader(setCookie: string | string[] | undefined): string {
  if (!setCookie) return '';
  const arr = Array.isArray(setCookie) ? setCookie : [setCookie];
  return arr.map((c) => c.split(';')[0]).join('; ');
}

function collectAllKeys(obj: unknown, found = new Set<string>()): Set<string> {
  if (!obj || typeof obj !== 'object') return found;
  if (Array.isArray(obj)) {
    for (const item of obj) collectAllKeys(item, found);
    return found;
  }
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    found.add(k);
    collectAllKeys(v, found);
  }
  return found;
}

describe('SKB Server Simulation, Multi-Tryout Catalog (198 Qs), Security, Concurrency, Snapshot Immutability & Account Sync', () => {
  let dbConn: DbConnection;
  let app: FastifyInstance;
  let currentNow = new Date('2026-12-30T10:00:00.000Z');
  let userACookie = '';
  let userBCookie = '';

  beforeAll(async () => {
    await runMigrations(env.TEST_DATABASE_URL);
    dbConn = createDbConnection(env.TEST_DATABASE_URL);
    const storage = new LocalStorageProvider(path.join(REPO_ROOT, 'storage'));

    await dbConn.db.delete(skbExamSessionAnswers);
    await dbConn.db.delete(skbExamSessions);
    await dbConn.db.delete(userPracticeProgress);
    await dbConn.db.delete(authSessions);

    await runSeed(dbConn.db);

    app = await buildApp({
      db: dbConn.db,
      storage,
      enableRateLimit: false,
      sessionOptions: {
        clock: () => new Date(currentNow.getTime()),
        networkGraceSeconds: 5,
      },
    });

    // User A (seeded participant)
    const loginA = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: env.SEED_USER_EMAIL, password: env.SEED_USER_PASSWORD },
    });
    expect(loginA.statusCode).toBe(200);
    userACookie = extractCookieHeader(loginA.headers['set-cookie']);

    // User B (second participant for ownership isolation tests)
    const emailB = `skb-other-${Date.now()}@example.com`;
    const regB = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { name: 'Peserta Lain', email: emailB, password: 'Password123!' },
    });
    expect(regB.statusCode).toBe(201);
    userBCookie = extractCookieHeader(regB.headers['set-cookie']);
  });

  afterAll(async () => {
    await app.close();
    await dbConn.close();
  });

  it('1. Validates 6 SKB Tryout packages (198 unique questions, 0 overlap) and 42 SKD submaterial quiz items', () => {
    const catalog = getDefaultSkbTryoutCatalog();
    expect(catalog.agencies).toHaveLength(2);

    const pranata = catalog.findPosition('kemenkum', 'kemenkum-pranata-komputer-ahli-pertama');
    const apbn = catalog.findPosition(
      'koperasi',
      'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
    );
    expect(pranata?.packages).toHaveLength(3);
    expect(apbn?.packages).toHaveLength(3);

    const seenPranata = new Set<string>();
    for (const pkg of pranata!.packages) {
      expect(pkg.totalQuestions).toBe(30);
      expect(pkg.durationMinutes).toBe(30);
      const byMod = new Map<string, number>();
      for (const q of pkg.questions) {
        expect(seenPranata.has(q.id)).toBe(false);
        seenPranata.add(q.id);
        byMod.set(q.moduleId, (byMod.get(q.moduleId) ?? 0) + 1);
      }
      // Exactly 5 questions per each of the 6 syllabus modules
      expect(byMod.size).toBe(6);
      for (const cnt of byMod.values()) expect(cnt).toBe(5);
    }
    expect(seenPranata.size).toBe(90);

    const seenApbn = new Set<string>();
    for (const pkg of apbn!.packages) {
      expect(pkg.totalQuestions).toBe(36);
      expect(pkg.durationMinutes).toBe(36);
      const byMod = new Map<string, number>();
      for (const q of pkg.questions) {
        expect(seenApbn.has(q.id)).toBe(false);
        seenApbn.add(q.id);
        byMod.set(q.moduleId, (byMod.get(q.moduleId) ?? 0) + 1);
      }
      // Exactly 4 questions per each of the 9 syllabus modules (3 Umum + 6 Khusus)
      expect(byMod.size).toBe(9);
      for (const cnt of byMod.values()) expect(cnt).toBe(4);
    }
    expect(seenApbn.size).toBe(108);

    // Verify all 14 SKD study modules have 3 submaterial quiz questions (1 guidedExample + 2 extra = 42 total)
    expect(SKD_STUDY_MODULES).toHaveLength(14);
    let skdTotal = 0;
    for (const mod of SKD_STUDY_MODULES) {
      const extras = SKD_EXTRA_SUBMATERIAL_QUIZZES[mod.id] ?? [];
      expect(extras).toHaveLength(2);
      const allThree = [mod.guidedExample, ...extras];
      for (const item of allThree) {
        expect(item.options).toHaveLength(5);
        expect(new Set(item.options.map((o) => o.text.trim().toLowerCase())).size).toBe(5);
        expect(['A', 'B', 'C', 'D', 'E']).toContain(item.bestLabel);
        expect(item.explanation.trim().length).toBeGreaterThanOrEqual(10);
        skdTotal++;
      }
    }
    expect(skdTotal).toBe(42);
  });

  it('2. Enforces login requirement (401), strict owner isolation (403), zero answer leakage, and review lock while in_progress', async () => {
    // Guest cannot list SKB packages or create SKB session
    const guestPackages = await app.inject({
      method: 'GET',
      url: '/api/v1/skb/packages',
    });
    expect(guestPackages.statusCode).toBe(401);

    const guestCreate = await app.inject({
      method: 'POST',
      url: '/api/v1/skb/sessions',
      payload: {
        agencyId: 'kemenkum',
        positionId: 'kemenkum-pranata-komputer-ahli-pertama',
        packageCode: 'skb-kemenkum-pranata-to-01',
      },
    });
    expect(guestCreate.statusCode).toBe(401);

    // User A creates Tryout SKB 1 (30 questions, 30 minutes)
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/skb/sessions',
      headers: { cookie: userACookie },
      payload: {
        agencyId: 'kemenkum',
        positionId: 'kemenkum-pranata-komputer-ahli-pertama',
        packageCode: 'skb-kemenkum-pranata-to-01',
      },
    });
    expect(createRes.statusCode).toBe(201);
    const created = createRes.json();
    expect(created.totalQuestions).toBe(30);
    expect(created.durationSeconds).toBe(1800);

    // Fetch active session -> ZERO answer leakage!
    const getRes = await app.inject({
      method: 'GET',
      url: `/api/v1/skb/sessions/${created.sessionId}`,
      headers: { cookie: userACookie },
    });
    expect(getRes.statusCode).toBe(200);
    const examPayload = getRes.json();
    const keys = collectAllKeys(examPayload);
    expect(keys.has('correctOriginalIndex')).toBe(false);
    expect(keys.has('correctDisplayLabel')).toBe(false);
    expect(keys.has('explanation')).toBe(false);
    expect(examPayload.items).toHaveLength(30);
    expect(examPayload.remainingSeconds).toBe(1800);

    // Result & Review strictly locked while in_progress
    const lockedResult = await app.inject({
      method: 'GET',
      url: `/api/v1/skb/sessions/${created.sessionId}/result`,
      headers: { cookie: userACookie },
    });
    expect(lockedResult.statusCode).toBe(403);

    const lockedReview = await app.inject({
      method: 'GET',
      url: `/api/v1/skb/sessions/${created.sessionId}/review`,
      headers: { cookie: userACookie },
    });
    expect(lockedReview.statusCode).toBe(403);

    // User B is strictly blocked (403) from reading, saving, or submitting User A's session
    for (const req of [
      { method: 'GET' as const, url: `/api/v1/skb/sessions/${created.sessionId}` },
      {
        method: 'PUT' as const,
        url: `/api/v1/skb/sessions/${created.sessionId}/answers`,
        payload: {
          items: [
            {
              questionId: examPayload.items[0].questionId,
              selectedOriginalIndex: 0,
              clientSeq: 1,
            },
          ],
        },
      },
      { method: 'POST' as const, url: `/api/v1/skb/sessions/${created.sessionId}/submit` },
    ]) {
      const forbiddenRes = await app.inject({
        ...req,
        headers: { cookie: userBCookie },
      });
      expect(forbiddenRes.statusCode).toBe(403);
    }
  });

  it('3. Handles idempotent saves, monotonic clientSeq against out-of-order multi-tab writes, partial submit, and rejects post-submit edits', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/skb/sessions',
      headers: { cookie: userACookie },
      payload: {
        agencyId: 'koperasi',
        positionId: 'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
        packageCode: 'skb-koperasi-apk-apbn-to-02',
      },
    });
    expect(createRes.statusCode).toBe(201);
    const sessionId = createRes.json().sessionId as string;

    const catalog = getDefaultSkbTryoutCatalog();
    const pkg = catalog.findPackage(
      'koperasi',
      'koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama',
      'skb-koperasi-apk-apbn-to-02',
    )!;
    const q0 = pkg.questions[0]!;
    const q1 = pkg.questions[1]!;

    // Tab 1 writes newer seq=5 with correct answer for q0
    const saveNew = await app.inject({
      method: 'PUT',
      url: `/api/v1/skb/sessions/${sessionId}/answers`,
      headers: { cookie: userACookie },
      payload: {
        items: [
          {
            questionId: q0.id,
            selectedOriginalIndex: q0.correctOriginalIndex,
            isDoubtful: true,
            clientSeq: 5,
          },
        ],
        currentIndex: 2,
      },
    });
    expect(saveNew.statusCode).toBe(200);
    expect(saveNew.json().savedCount).toBe(1);

    // Tab 2 sends delayed stale seq=2 trying to overwrite q0 with a wrong answer -> must be skipped!
    const saveStale = await app.inject({
      method: 'PUT',
      url: `/api/v1/skb/sessions/${sessionId}/answers`,
      headers: { cookie: userACookie },
      payload: {
        items: [
          {
            questionId: q0.id,
            selectedOriginalIndex: (q0.correctOriginalIndex + 1) % 5,
            isDoubtful: false,
            clientSeq: 2,
          },
          {
            questionId: q1.id,
            selectedOriginalIndex: (q1.correctOriginalIndex + 1) % 5,
            isDoubtful: false,
            clientSeq: 1,
          },
        ],
      },
    });
    expect(saveStale.statusCode).toBe(200);
    expect(saveStale.json().skippedStaleCount).toBe(1);
    expect(saveStale.json().savedCount).toBe(1);

    // Simultaneous double-submit race -> both return 200 with exact identical counts (1 correct, 1 wrong, 34 empty)
    const [subA, subB] = await Promise.all([
      app.inject({
        method: 'POST',
        url: `/api/v1/skb/sessions/${sessionId}/submit`,
        headers: { cookie: userACookie },
      }),
      app.inject({
        method: 'POST',
        url: `/api/v1/skb/sessions/${sessionId}/submit`,
        headers: { cookie: userACookie },
      }),
    ]);
    expect(subA.statusCode).toBe(200);
    expect(subB.statusCode).toBe(200);
    expect(subA.json().correctCount).toBe(1);
    expect(subA.json().wrongCount).toBe(1);
    expect(subA.json().emptyCount).toBe(34);
    expect(subB.json().correctCount).toBe(1);
    expect(subA.json().scoreLabel).toBe('Skor Latihan');

    // Late answer after submit MUST be rejected with 409 and never alter result
    const lateAfterSubmit = await app.inject({
      method: 'PUT',
      url: `/api/v1/skb/sessions/${sessionId}/answers`,
      headers: { cookie: userACookie },
      payload: {
        items: [
          { questionId: q1.id, selectedOriginalIndex: q1.correctOriginalIndex, clientSeq: 99 },
        ],
      },
    });
    expect(lateAfterSubmit.statusCode).toBe(409);

    const reviewRes = await app.inject({
      method: 'GET',
      url: `/api/v1/skb/sessions/${sessionId}/review?filter=doubtful`,
      headers: { cookie: userACookie },
    });
    expect(reviewRes.statusCode).toBe(200);
    expect(reviewRes.json().items).toHaveLength(1);
    expect(reviewRes.json().items[0].questionId).toBe(q0.id);
    expect(reviewRes.json().items[0].isCorrect).toBe(true);
  });

  it('4. Auto-closes expired SKB sessions on server clock and rejects late edits past grace window', async () => {
    currentNow = new Date('2026-12-30T11:00:00.000Z');
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/skb/sessions',
      headers: { cookie: userACookie },
      payload: {
        agencyId: 'kemenkum',
        positionId: 'kemenkum-pranata-komputer-ahli-pertama',
        packageCode: 'skb-kemenkum-pranata-to-03',
      },
    });
    expect(createRes.statusCode).toBe(201);
    const sessionId = createRes.json().sessionId as string;

    const catalog = getDefaultSkbTryoutCatalog();
    const q0 = catalog.findPackage(
      'kemenkum',
      'kemenkum-pranata-komputer-ahli-pertama',
      'skb-kemenkum-pranata-to-03',
    )!.questions[0]!;

    // Save 1 correct answer before expiry
    await app.inject({
      method: 'PUT',
      url: `/api/v1/skb/sessions/${sessionId}/answers`,
      headers: { cookie: userACookie },
      payload: {
        items: [{ questionId: q0.id, selectedOriginalIndex: q0.correctOriginalIndex, clientSeq: 1 }],
      },
    });

    // Advance server clock 31 minutes past start (duration 30m + 5s grace exceeded)
    currentNow = new Date('2026-12-30T11:31:00.000Z');

    const lateSave = await app.inject({
      method: 'PUT',
      url: `/api/v1/skb/sessions/${sessionId}/answers`,
      headers: { cookie: userACookie },
      payload: {
        items: [
          {
            questionId: q0.id,
            selectedOriginalIndex: (q0.correctOriginalIndex + 1) % 5,
            clientSeq: 2,
          },
        ],
      },
    });
    expect(lateSave.statusCode).toBe(409);

    // Result must now be auto_submitted with the pre-expiry correct answer preserved
    const resultRes = await app.inject({
      method: 'GET',
      url: `/api/v1/skb/sessions/${sessionId}/result`,
      headers: { cookie: userACookie },
    });
    expect(resultRes.statusCode).toBe(200);
    expect(resultRes.json().status).toBe('auto_submitted');
    expect(resultRes.json().correctCount).toBe(1);
    expect(resultRes.json().emptyCount).toBe(29);
  });

  it('5. Preserves immutable session snapshot even if SKB question catalog changes later, and supports legacy browser session import', async () => {
    currentNow = new Date('2026-12-30T12:00:00.000Z');
    const storage = new LocalStorageProvider(path.join(REPO_ROOT, 'storage'));
    const baseCatalog = getDefaultSkbTryoutCatalog();
    const firstPkg = baseCatalog.findPackage(
      'kemenkum',
      'kemenkum-pranata-komputer-ahli-pertama',
      'skb-kemenkum-pranata-to-01',
    )!;
    const originalStem = firstPkg.questions[0]!.stem;

    // Import legacy browser attempt via app (V1 catalog)
    const importRes = await app.inject({
      method: 'POST',
      url: '/api/v1/skb/sessions/import-legacy',
      headers: { cookie: userACookie },
      payload: {
        agencyId: 'kemenkum',
        positionId: 'kemenkum-pranata-komputer-ahli-pertama',
        answers: { [firstPkg.questions[0]!.id]: firstPkg.questions[0]!.correctOriginalIndex },
        doubtful: [firstPkg.questions[0]!.id],
        index: 0,
        submitted: true,
      },
    });
    expect(importRes.statusCode).toBe(201);
    const importedId = importRes.json().sessionId as string;

    // Build a second app instance with a MUTATED V2 catalog (altered stem & explanation)
    const mutatedCatalog: SkbTryoutCatalog = {
      ...baseCatalog,
      version: '2.0.0-mutated',
      findPackage: () => null,
      findPosition: () => null,
      agencies: [],
    };

    const appV2 = await buildApp({
      db: dbConn.db,
      storage,
      skbCatalog: mutatedCatalog,
      enableRateLimit: false,
      sessionOptions: { clock: () => new Date(currentNow.getTime()) },
    });

    try {
      const reviewV2 = await appV2.inject({
        method: 'GET',
        url: `/api/v1/skb/sessions/${importedId}/review`,
        headers: { cookie: userACookie },
      });
      expect(reviewV2.statusCode).toBe(200);
      expect(reviewV2.json().items[0].stem).toBe(originalStem);
      expect(reviewV2.json().session.correctCount).toBe(1);
    } finally {
      await appV2.close();
    }
  });

  it('6. Syncs isolated practice & submaterial quiz progress to user account (GET/PUT/DELETE) and lists SKB history', async () => {
    const scopePrimary = 'skb:primary:kemenkum-pranata-komputer-ahli-pertama';
    const scopeSupport = 'skb:supporting:kemenkum';
    const scopeSkdQuiz = 'skd:quiz:TWK_NASIONALISME';

    // Save primary, supporting, and SKD quiz progress independently
    const put1 = await app.inject({
      method: 'PUT',
      url: `/api/v1/me/practice-progress/${encodeURIComponent(scopePrimary)}`,
      headers: { cookie: userACookie },
      payload: { answers: { 'skb-it-01-q01': 2 } },
    });
    expect(put1.statusCode).toBe(200);

    const put2 = await app.inject({
      method: 'PUT',
      url: `/api/v1/me/practice-progress/${encodeURIComponent(scopeSupport)}`,
      headers: { cookie: userACookie },
      payload: { answers: { 'kemenkum-q1': 1 } },
    });
    expect(put2.statusCode).toBe(200);

    const put3 = await app.inject({
      method: 'PUT',
      url: `/api/v1/me/practice-progress/${encodeURIComponent(scopeSkdQuiz)}`,
      headers: { cookie: userACookie },
      payload: { answers: { q1: 'C', q2: 'A' } },
    });
    expect(put3.statusCode).toBe(200);

    // Invalid scope key rejected with 400
    const badScope = await app.inject({
      method: 'PUT',
      url: '/api/v1/me/practice-progress/invalid-scope',
      headers: { cookie: userACookie },
      payload: { answers: { q1: 'A' } },
    });
    expect(badScope.statusCode).toBe(400);

    // Reset supporting scope leaves primary and SKD quiz untouched
    const delSupport = await app.inject({
      method: 'DELETE',
      url: `/api/v1/me/practice-progress/${encodeURIComponent(scopeSupport)}`,
      headers: { cookie: userACookie },
    });
    expect(delSupport.statusCode).toBe(200);

    const getAllA = await app.inject({
      method: 'GET',
      url: '/api/v1/me/practice-progress',
      headers: { cookie: userACookie },
    });
    expect(getAllA.statusCode).toBe(200);
    expect(getAllA.json().scopes[scopePrimary].answers).toEqual({ 'skb-it-01-q01': 2 });
    expect(getAllA.json().scopes[scopeSupport]).toBeUndefined();
    expect(getAllA.json().scopes[scopeSkdQuiz].answers).toEqual({ q1: 'C', q2: 'A' });

    // User B does not see User A's progress or SKB history
    const getAllB = await app.inject({
      method: 'GET',
      url: '/api/v1/me/practice-progress',
      headers: { cookie: userBCookie },
    });
    expect(getAllB.statusCode).toBe(200);
    expect(getAllB.json().scopes).toEqual({});

    const historyA = await app.inject({
      method: 'GET',
      url: '/api/v1/me/skb-sessions',
      headers: { cookie: userACookie },
    });
    expect(historyA.statusCode).toBe(200);
    expect(historyA.json().total).toBeGreaterThanOrEqual(4);

    const historyB = await app.inject({
      method: 'GET',
      url: '/api/v1/me/skb-sessions',
      headers: { cookie: userBCookie },
    });
    expect(historyB.statusCode).toBe(200);
    expect(historyB.json().total).toBe(0);
  });
});
