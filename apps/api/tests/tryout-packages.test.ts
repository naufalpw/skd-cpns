import path from 'node:path';
import type { FastifyInstance } from 'fastify';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app';
import { env, REPO_ROOT } from '../src/config/env';
import { createDbConnection, type DbConnection } from '../src/db/index';
import { runMigrations } from '../src/db/migrate';
import {
  authSessions,
  examSessionItems,
  examSessions,
  questionOptions,
  questionReports,
  questions,
  tryoutPackageQuestions,
  tryoutPackages,
  userQuestionHistory,
} from '../src/db/schema';
import { runSeed } from '../src/db/seed';
import { LocalStorageProvider } from '../src/services/storage.service';

function extractCookieHeader(setCookie: string | string[] | undefined): string {
  if (!setCookie) return '';
  const arr = Array.isArray(setCookie) ? setCookie : [setCookie];
  return arr.map((c) => c.split(';')[0]).join('; ');
}

describe('Structured SKD Tryout Packages (TO 1..10, Zero Overlap, Deterministic Order, Option Shuffle, User Progress)', () => {
  let dbConn: DbConnection;
  let app: FastifyInstance;
  let currentNow = new Date('2026-12-30T08:00:00.000Z');
  let userCookie = '';

  beforeAll(async () => {
    await runMigrations(env.TEST_DATABASE_URL);
    dbConn = createDbConnection(env.TEST_DATABASE_URL);
    const storage = new LocalStorageProvider(path.join(REPO_ROOT, 'storage'));

    await dbConn.db.delete(questionReports);
    await dbConn.db.delete(examSessionItems);
    await dbConn.db.delete(examSessions);
    await dbConn.db.delete(tryoutPackageQuestions);
    await dbConn.db.delete(tryoutPackages);
    await dbConn.db.delete(userQuestionHistory);
    await dbConn.db.delete(questionOptions);
    await dbConn.db.delete(questions);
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

    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: env.SEED_USER_EMAIL, password: env.SEED_USER_PASSWORD },
    });
    expect(loginRes.statusCode).toBe(200);
    userCookie = extractCookieHeader(loginRes.headers['set-cookie']);
  });

  afterAll(async () => {
    await app.close();
    await dbConn.close();
  });

  it('1. Seeds 10 non-overlapping 110-question SKD Tryout packages (1,100 unique questions, TWK 30 -> TIU 35 -> TKP 45)', async () => {
    const guestRes = await app.inject({
      method: 'GET',
      url: '/api/v1/tryout-packages',
    });
    expect(guestRes.statusCode).toBe(401);

    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/tryout-packages',
      headers: { cookie: userCookie },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.editionCode).toBe('2026');
    expect(body.packages).toHaveLength(10);

    const seenGlobalQuestionIds = new Set<string>();

    for (let i = 0; i < 10; i++) {
      const pkg = body.packages[i];
      expect(pkg.packageNumber).toBe(i + 1);
      expect(pkg.code).toBe(`skd-2026-to-${String(i + 1).padStart(2, '0')}`);
      expect(pkg.title).toBe(`Tryout SKD ${i + 1}`);
      expect(pkg.totalQuestions).toBe(110);
      expect(pkg.durationMinutes).toBe(100);
      expect(pkg.userProgress).toMatchObject({
        attemptCount: 0,
        bestScore: null,
        passedBest: null,
        lastSessionId: null,
        lastStatus: null,
        lastScoreTotal: null,
        lastPassedOverall: null,
        lastSubmittedAt: null,
        activeSessionId: null,
        activeExpiresAt: null,
      });

      const rows = await dbConn.db
        .select({
          questionId: tryoutPackageQuestions.questionId,
          questionOrder: tryoutPackageQuestions.questionOrder,
          category: questions.category,
        })
        .from(tryoutPackageQuestions)
        .innerJoin(questions, eq(tryoutPackageQuestions.questionId, questions.id))
        .where(eq(tryoutPackageQuestions.packageId, pkg.id));

      expect(rows).toHaveLength(110);
      const sorted = [...rows].sort((a, b) => a.questionOrder - b.questionOrder);

      // Verify exact block ordering: 1..30 TWK, 31..65 TIU, 66..110 TKP
      expect(sorted.slice(0, 30).every((r) => r.category === 'TWK')).toBe(true);
      expect(sorted.slice(30, 65).every((r) => r.category === 'TIU')).toBe(true);
      expect(sorted.slice(65, 110).every((r) => r.category === 'TKP')).toBe(true);

      for (const r of sorted) {
        expect(seenGlobalQuestionIds.has(r.questionId)).toBe(false);
        seenGlobalQuestionIds.add(r.questionId);
      }
    }

    expect(seenGlobalQuestionIds.size).toBe(1100);
  });

  it('2. Creates deterministic sessions for Tryout SKD 1 across retakes, tracks progress on /tryout-packages & /me/sessions', async () => {
    const listRes = await app.inject({
      method: 'GET',
      url: '/api/v1/tryout-packages',
      headers: { cookie: userCookie },
    });
    expect(listRes.statusCode).toBe(200);
    const to1 = listRes.json().packages[0];
    expect(to1.title).toBe('Tryout SKD 1');

    // Attempt 1
    const create1 = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: { mode: 'full_cat', tryoutPackageId: to1.id },
    });
    expect(create1.statusCode).toBe(201);
    const session1Id = create1.json().sessionId as string;

    // Verify /tryout-packages shows activeSessionId while in progress
    const activeList = await app.inject({
      method: 'GET',
      url: '/api/v1/tryout-packages',
      headers: { cookie: userCookie },
    });
    const to1Active = activeList.json().packages[0];
    expect(to1Active.userProgress.activeSessionId).toBe(session1Id);

    const cat1 = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${session1Id}`,
      headers: { cookie: userCookie },
    });
    expect(cat1.statusCode).toBe(200);
    const cat1Body = cat1.json();
    expect(cat1Body.ruleSnapshot.tryoutPackageId).toBe(to1.id);
    expect(cat1Body.ruleSnapshot.tryoutPackageTitle).toBe('Tryout SKD 1');
    expect(cat1Body.items).toHaveLength(110);

    // Fetch exact questionIds in order for attempt 1
    const items1Db = await dbConn.db
      .select({
        questionId: examSessionItems.questionId,
        questionOrder: examSessionItems.questionOrder,
      })
      .from(examSessionItems)
      .where(eq(examSessionItems.sessionId, session1Id));
    const orderedIds1 = [...items1Db]
      .sort((a, b) => a.questionOrder - b.questionOrder)
      .map((x) => x.questionId);

    // Submit Attempt 1 after answering all 110 questions
    const batch1 = cat1Body.items.map((it: { id: string; options: Array<{ id: string }> }) => ({
      itemId: it.id,
      selectedOptionId: it.options[0]!.id,
      isDoubtful: false,
      timeSpentSeconds: 5,
      clientSeq: 1,
    }));
    const save1 = await app.inject({
      method: 'PUT',
      url: `/api/v1/sessions/${session1Id}/answers`,
      headers: { cookie: userCookie },
      payload: { items: batch1 },
    });
    expect(save1.statusCode).toBe(200);

    const sub1 = await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${session1Id}/submit`,
      headers: { cookie: userCookie },
    });
    expect(sub1.statusCode).toBe(200);
    const score1 = sub1.json().scores.total as number;

    // Attempt 2 on the SAME Tryout SKD 1 must contain identical 110 questionIds in identical order
    const create2 = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: { mode: 'full_cat', tryoutPackageCode: to1.code },
    });
    expect(create2.statusCode).toBe(201);
    const session2Id = create2.json().sessionId as string;

    const items2Db = await dbConn.db
      .select({
        questionId: examSessionItems.questionId,
        questionOrder: examSessionItems.questionOrder,
      })
      .from(examSessionItems)
      .where(eq(examSessionItems.sessionId, session2Id));
    const orderedIds2 = [...items2Db]
      .sort((a, b) => a.questionOrder - b.questionOrder)
      .map((x) => x.questionId);

    expect(orderedIds2).toEqual(orderedIds1);

    // Check progress on /tryout-packages & /me/sessions
    const listAfter = await app.inject({
      method: 'GET',
      url: '/api/v1/tryout-packages',
      headers: { cookie: userCookie },
    });
    const to1After = listAfter.json().packages[0];
    expect(to1After.userProgress.attemptCount).toBe(1);
    expect(to1After.userProgress.bestScore).toBe(score1);
    expect(to1After.userProgress.activeSessionId).toBe(session2Id);

    const historyRes = await app.inject({
      method: 'GET',
      url: '/api/v1/me/sessions',
      headers: { cookie: userCookie },
    });
    expect(historyRes.statusCode).toBe(200);
    expect(historyRes.json().items[0].tryoutPackageTitle).toBe('Tryout SKD 1');
  });
});
