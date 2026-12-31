import fs from 'node:fs/promises';
import path from 'node:path';
import type { FastifyInstance } from 'fastify';
import { and, count, eq, sql } from 'drizzle-orm';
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
  skbExamSessionAnswers,
  skbExamSessions,
  subTopics,
  tryoutPackageQuestions,
  tryoutPackages,
  userPracticeProgress,
  userQuestionHistory,
} from '../src/db/schema';
import { runSeed } from '../src/db/seed';
import { loadRemadeSkdRecords } from '../src/db/seed-questions-remade';
import { loadRemadeHotsRecords } from '../src/db/seed-questions-hots-remade';
import { LocalStorageProvider } from '../src/services/storage.service';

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

function buildMultipartForm(fieldName: string, filename: string, content: Buffer, contentType: string) {
  const boundary = '----SKDCATTestBoundary7MA4YWxkTrZu0gW';
  const header = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="${fieldName}"; filename="${filename}"\r\nContent-Type: ${contentType}\r\n\r\n`,
    'utf8',
  );
  const footer = Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8');
  return {
    payload: Buffer.concat([header, content, footer]),
    headers: {
      'content-type': `multipart/form-data; boundary=${boundary}`,
    },
  };
}

describe('HTTP API Integration Tests (Zero Leakage, Timer Auto-Close, Submit Guard, 2026 Seed, Versioning, Bulk Import, RBAC)', () => {
  let dbConn: DbConnection;
  let app: FastifyInstance;
  let storage: LocalStorageProvider;
  let currentNow = new Date('2026-12-21T08:00:00.000Z');

  beforeAll(async () => {
    await runMigrations(env.TEST_DATABASE_URL);
    dbConn = createDbConnection(env.TEST_DATABASE_URL);
    storage = new LocalStorageProvider(path.join(REPO_ROOT, 'storage'));

    // Clean dynamic & question tables so every test run starts from deterministic seed state
    await dbConn.db.delete(questionReports);
    await dbConn.db.delete(examSessionItems);
    await dbConn.db.delete(examSessions);
    await dbConn.db.delete(skbExamSessionAnswers);
    await dbConn.db.delete(skbExamSessions);
    await dbConn.db.delete(userPracticeProgress);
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
  });

  afterAll(async () => {
    await app.close();
    await dbConn.close();
  });

  async function loginAs(email: string, password: string): Promise<string> {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email, password },
    });
    expect(res.statusCode).toBe(200);
    return extractCookieHeader(res.headers['set-cookie']);
  }

  it('3. Guarantees ZERO answer leakage during in_progress session, enforces auth on guest sessions, locks /review, and returns full explanations & A-E rationales after submit', async () => {
    currentNow = new Date('2026-12-21T08:00:00.000Z');

    // Guest (unauthenticated) is blocked from starting even Mini-Tryout or reading private catalogs
    const guestMiniRes = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      payload: { mode: 'mini_tryout' },
    });
    expect(guestMiniRes.statusCode).toBe(401);

    const guestTaxRes = await app.inject({ method: 'GET', url: '/api/v1/taxonomy' });
    expect(guestTaxRes.statusCode).toBe(401);

    const guestTryoutRes = await app.inject({ method: 'GET', url: '/api/v1/tryout-packages' });
    expect(guestTryoutRes.statusCode).toBe(401);

    const guestSkbPkgRes = await app.inject({ method: 'GET', url: '/api/v1/skb/packages' });
    expect(guestSkbPkgRes.statusCode).toBe(401);

    const userCookie = await loginAs(env.SEED_USER_EMAIL, env.SEED_USER_PASSWORD);
    const otherUserCookie = await loginAs(env.SEED_ADMIN_EMAIL, env.SEED_ADMIN_PASSWORD);

    // Authenticated user starts Mini-Tryout
    const startRes = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: { mode: 'mini_tryout' },
    });
    expect(startRes.statusCode).toBe(201);
    const { sessionId } = startRes.json() as { sessionId: string };

    // Fetch live CAT session payload
    const catRes = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${sessionId}`,
      headers: { cookie: userCookie },
    });
    expect(catRes.statusCode).toBe(200);
    const catBody = catRes.json() as {
      status: string;
      expiresAt: string;
      items: Array<{ id: string; category: string; options: Array<{ id: string }> }>;
    };
    expect(catBody.status).toBe('in_progress');
    expect(catBody.items.length).toBeGreaterThanOrEqual(15);

    // STRICT Zero Answer Leakage check across entire JSON payload
    const allKeys = collectAllKeys(catBody);
    for (const forbidden of [
      'scoreWeight',
      'score_weight',
      'isCorrect',
      'is_correct',
      'explanation',
      'rationale',
      'canonicalLabel',
      'canonical_label',
      'awardedScore',
      'bestOptionId',
    ]) {
      expect(allKeys.has(forbidden)).toBe(false);
    }

    // /review MUST be locked (403) while in_progress
    const lockedReview = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${sessionId}/review`,
      headers: { cookie: userCookie },
    });
    expect(lockedReview.statusCode).toBe(403);
    expect(lockedReview.json().error.code).toBe('REVIEW_LOCKED');

    // Another authenticated user CANNOT access this session (RBAC / ownership isolation)
    const stolenRes = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${sessionId}`,
      headers: { cookie: otherUserCookie },
    });
    expect(stolenRes.statusCode).toBe(403);

    // Submit guard check (100% answered OR time expired):
    // (a) Unanswered while time remains -> 409 SUBMIT_NOT_READY
    const earlyEmptySubmit = await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${sessionId}/submit`,
      headers: { cookie: userCookie },
    });
    expect(earlyEmptySubmit.statusCode).toBe(409);
    expect(earlyEmptySubmit.json().error.code).toBe('SUBMIT_NOT_READY');

    // (b) Even near end of exam (30s left), if 1 item is still unanswered -> 409 SUBMIT_NOT_READY
    const answerAllExceptLast = await app.inject({
      method: 'PUT',
      url: `/api/v1/sessions/${sessionId}/answers`,
      headers: { cookie: userCookie },
      payload: {
        items: catBody.items.slice(0, -1).map((it) => ({
          itemId: it.id,
          selectedOptionId: it.options[0]!.id,
          isDoubtful: false,
          timeSpentSeconds: 10,
          clientSeq: 1,
        })),
      },
    });
    expect(answerAllExceptLast.statusCode).toBe(200);

    currentNow = new Date(new Date(catBody.expiresAt).getTime() - 30_000); // 30s left, still 1 empty
    const nearEndIncomplete = await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${sessionId}/submit`,
      headers: { cookie: userCookie },
    });
    expect(nearEndIncomplete.statusCode).toBe(409);
    expect(nearEndIncomplete.json().error.code).toBe('SUBMIT_NOT_READY');

    // (c) Answer last item (even marked doubtful & with 10+ minutes left!) -> 200 OK immediately!
    currentNow = new Date(new Date(catBody.expiresAt).getTime() - 600_000); // 10m left
    const lastItem = catBody.items[catBody.items.length - 1]!;
    await app.inject({
      method: 'PUT',
      url: `/api/v1/sessions/${sessionId}/answers`,
      headers: { cookie: userCookie },
      payload: {
        items: [
          {
            itemId: lastItem.id,
            selectedOptionId: lastItem.options[0]!.id,
            isDoubtful: true,
            timeSpentSeconds: 10,
            clientSeq: 1,
          },
        ],
      },
    });
    const submitRes = await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${sessionId}/submit`,
      headers: { cookie: userCookie },
    });
    expect(submitRes.statusCode).toBe(200);
    expect(submitRes.json().status).toBe('submitted');

    // Review unlocks with full explanation AND A-E rationales for TWK, TIU, and TKP!
    const unlockedReview = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${sessionId}/review`,
      headers: { cookie: userCookie },
    });
    expect(unlockedReview.statusCode).toBe(200);
    const reviewBody = unlockedReview.json() as {
      items: Array<{
        category: string;
        explanation: string;
        options: Array<{ rationale: string | null }>;
      }>;
    };
    for (const item of reviewBody.items) {
      expect(item.explanation.length).toBeGreaterThan(10);
      expect(item.options).toHaveLength(5);
      for (const opt of item.options) {
        expect(opt.rationale && opt.rationale.length > 5).toBe(true);
      }
    }
  });

  it('5. Enforces server-authoritative expires_at, accepts within grace window, rejects late saves & auto-closes idempotently', async () => {
    currentNow = new Date('2026-12-21T09:00:00.000Z');
    const userCookie = await loginAs(env.SEED_USER_EMAIL, env.SEED_USER_PASSWORD);

    const startRes = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: { mode: 'mini_tryout' },
    });
    expect(startRes.statusCode).toBe(201);
    const { sessionId } = startRes.json() as { sessionId: string };

    const getRes = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${sessionId}`,
      headers: { cookie: userCookie },
    });
    const cat = getRes.json() as {
      expiresAt: string;
      items: Array<{ id: string; options: Array<{ id: string }> }>;
    };
    const item1 = cat.items[0]!;
    const item2 = cat.items[1]!;

    // Save within active time (T + 2 min)
    currentNow = new Date('2026-12-21T09:02:00.000Z');
    const saveOk = await app.inject({
      method: 'PUT',
      url: `/api/v1/sessions/${sessionId}/answers`,
      headers: { cookie: userCookie },
      payload: {
        items: [
          {
            itemId: item1.id,
            selectedOptionId: item1.options[0]!.id,
            isDoubtful: false,
            timeSpentSeconds: 18,
            clientSeq: 1,
          },
        ],
      },
    });
    expect(saveOk.statusCode).toBe(200);

    // Save within documented 5s network grace window (T + 15m + 4s) -> accepted
    currentNow = new Date(new Date(cat.expiresAt).getTime() + 4000);
    const saveGrace = await app.inject({
      method: 'PUT',
      url: `/api/v1/sessions/${sessionId}/answers`,
      headers: { cookie: userCookie },
      payload: {
        items: [
          {
            itemId: item2.id,
            selectedOptionId: item2.options[0]!.id,
            isDoubtful: false,
            timeSpentSeconds: 12,
            clientSeq: 1,
          },
        ],
      },
    });
    expect(saveGrace.statusCode).toBe(200);

    // Save PAST expires_at + 5s grace (T + 15m + 6s) -> REJECTED with 409 SESSION_EXPIRED & auto-closed!
    currentNow = new Date(new Date(cat.expiresAt).getTime() + 6000);
    const lateSave = await app.inject({
      method: 'PUT',
      url: `/api/v1/sessions/${sessionId}/answers`,
      headers: { cookie: userCookie },
      payload: {
        items: [
          {
            itemId: item2.id,
            selectedOptionId: item2.options[1]!.id,
            isDoubtful: true,
            timeSpentSeconds: 25,
            clientSeq: 2,
          },
        ],
      },
    });
    expect(lateSave.statusCode).toBe(409);
    expect(lateSave.json().error.code).toBe('SESSION_EXPIRED');

    // Verify session was auto_submitted scoring the 2 previously saved answers (ignoring the rejected 3rd save)
    const resultRes = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${sessionId}/result`,
      headers: { cookie: userCookie },
    });
    expect(resultRes.statusCode).toBe(200);
    const resultBody = resultRes.json();
    expect(resultBody.status).toBe('auto_submitted');
    expect(resultBody.metrics.answeredCount).toBe(2);

    // Idempotent re-submit returns exact same score without error
    const reSubmit = await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${sessionId}/submit`,
      headers: { cookie: userCookie },
    });
    expect(reSubmit.statusCode).toBe(200);
    expect(reSubmit.json().scores.total).toBe(resultBody.scores.total);
  });

  it('6. Bulk import HTTP endpoint rejects entire batch atomically on invalid rows and imports cleanly when valid', async () => {
    const adminCookie = await loginAs(env.SEED_ADMIN_EMAIL, env.SEED_ADMIN_PASSWORD);

    const [beforeCount] = await dbConn.db.select({ v: count() }).from(questions);

    // Invalid CSV: row 2 valid, row 3 has duplicate TKP weights (1,2,3,4,4), row 4 has TWK double key (5,5,0,0,0)
    const mixedBadCsv = [
      'category,sub_topic_code,stem,image_url,image_alt,shuffle_options,difficulty,status,explanation,option_a_text,option_a_weight,option_a_rationale,option_b_text,option_b_weight,option_b_rationale,option_c_text,option_c_weight,option_c_rationale,option_d_text,option_d_weight,option_d_rationale,option_e_text,option_e_weight,option_e_rationale',
      'TWK,TWK_PILAR_NEGARA,"Baris valid untuk pengujian atomicity import.",,,"true",easy,draft,"Pembahasan valid.","Benar",5,,"Salah 1",0,,"Salah 2",0,,"Salah 3",0,,"Salah 4",0,',
      'TKP,TKP_PROFESIONALISME,"Baris error bobot TKP duplikat.",,,"true",medium,draft,"Pembahasan TKP.","A",1,,"B",2,,"C",3,,"D",4,,"E",4,',
      'TWK,TWK_INTEGRITAS,"Baris error kunci ganda TWK.",,,"true",medium,draft,"Pembahasan TWK.","A",5,,"B",5,,"C",0,,"D",0,,"E",0,',
    ].join('\n');

    const badForm = buildMultipartForm('file', 'bad.csv', Buffer.from(mixedBadCsv, 'utf8'), 'text/csv');
    const badRes = await app.inject({
      method: 'POST',
      url: '/api/v1/admin/questions/import?dryRun=false',
      headers: { cookie: adminCookie, ...badForm.headers },
      payload: badForm.payload,
    });
    expect(badRes.statusCode).toBe(422);
    const badBody = badRes.json();
    expect(badBody.importedCount).toBe(0);
    expect(badBody.errorCount).toBe(2);
    expect(badBody.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ row: 3, code: 'INVALID_TKP_WEIGHTS' }),
        expect.objectContaining({ row: 4, code: 'INVALID_TWK_TIU_WEIGHTS' }),
      ]),
    );

    // Verify ZERO partial DB inserts occurred
    const [afterBadCount] = await dbConn.db.select({ v: count() }).from(questions);
    expect(afterBadCount?.v).toBe(beforeCount?.v);

    // Valid template CSV commit -> inserts all 3 rows atomically
    const validCsvBuf = await fs.readFile(
      path.join(REPO_ROOT, 'templates/questions-import-template.csv'),
    );
    const validForm = buildMultipartForm('file', 'questions-import-template.csv', validCsvBuf, 'text/csv');

    const dryRes = await app.inject({
      method: 'POST',
      url: '/api/v1/admin/questions/import?dryRun=true',
      headers: { cookie: adminCookie, ...validForm.headers },
      payload: validForm.payload,
    });
    expect(dryRes.statusCode).toBe(200);
    expect(dryRes.json().validCount).toBe(3);
    expect(dryRes.json().importedCount).toBe(0);

    const commitRes = await app.inject({
      method: 'POST',
      url: '/api/v1/admin/questions/import?dryRun=false',
      headers: { cookie: adminCookie, ...validForm.headers },
      payload: validForm.payload,
    });
    expect(commitRes.statusCode).toBe(200);
    expect(commitRes.json().importedCount).toBe(3);
  });

  it('7. Preserves historical session snapshot immutability on question revision and enforces strict RBAC', async () => {
    currentNow = new Date('2026-12-21T10:00:00.000Z');
    const userCookie = await loginAs(env.SEED_USER_EMAIL, env.SEED_USER_PASSWORD);
    const adminCookie = await loginAs(env.SEED_ADMIN_EMAIL, env.SEED_ADMIN_PASSWORD);

    // RBAC checks: Guest blocked from full_cat & admin; normal user blocked from admin
    const guestFullCat = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      payload: { mode: 'full_cat' },
    });
    expect(guestFullCat.statusCode).toBe(401);

    const userAdmin = await app.inject({
      method: 'GET',
      url: '/api/v1/admin/questions',
      headers: { cookie: userCookie },
    });
    expect(userAdmin.statusCode).toBe(403);

    // User completes a session (via timeout expiry)
    const startRes = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: { mode: 'mini_tryout' },
    });
    const { sessionId, expiresAt } = startRes.json() as { sessionId: string; expiresAt: string };
    currentNow = new Date(new Date(expiresAt).getTime() + 1000);
    await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${sessionId}/submit`,
      headers: { cookie: userCookie },
    });

    const reviewBefore = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${sessionId}/review`,
      headers: { cookie: userCookie },
    });
    const firstItem = reviewBefore.json().items[0] as {
      questionId: string;
      stem: string;
      questionVersion: number;
      options: Array<{ id: string }>;
    };
    const originalStem = firstItem.stem;
    const originalOptIds = firstItem.options.map((o) => o.id);

    // Admin fetches and edits that used question -> MUST create v2 & archive v1
    const qDetailRes = await app.inject({
      method: 'GET',
      url: `/api/v1/admin/questions/${firstItem.questionId}`,
      headers: { cookie: adminCookie },
    });
    const qDetail = qDetailRes.json();

    const updateRes = await app.inject({
      method: 'PUT',
      url: `/api/v1/admin/questions/${firstItem.questionId}`,
      headers: { cookie: adminCookie },
      payload: {
        category: qDetail.category,
        subTopicId: qDetail.subTopicId,
        stem: `${originalStem} [REVISI V2]`,
        imageUrl: qDetail.imageUrl,
        imageAlt: qDetail.imageAlt,
        shuffleOptions: qDetail.shuffleOptions,
        difficulty: qDetail.difficulty,
        status: 'published',
        applicableEditions: qDetail.applicableEditions,
        explanation: qDetail.explanation,
        options: qDetail.options.map(
          (o: {
            canonicalLabel: string;
            optionText: string;
            scoreWeight: number;
            rationale: string | null;
          }) => ({
            canonicalLabel: o.canonicalLabel,
            optionText: o.optionText,
            scoreWeight: o.scoreWeight,
            rationale: o.rationale,
          }),
        ),
      },
    });
    expect(updateRes.statusCode).toBe(200);
    const updBody = updateRes.json();
    expect(updBody.revisionCreated).toBe(true);
    expect(updBody.question.version).toBe(firstItem.questionVersion + 1);

    // Check old version was archived, NOT mutated
    const [oldRow] = await dbConn.db
      .select()
      .from(questions)
      .where(eq(questions.id, firstItem.questionId));
    expect(oldRow?.status).toBe('archived');
    expect(oldRow?.stem).toBe(originalStem);

    // Verify user's historical session review STILL displays original v1 stem & exact option_order!
    const reviewAfter = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${sessionId}/review`,
      headers: { cookie: userCookie },
    });
    const firstItemAfter = reviewAfter.json().items[0] as {
      questionId: string;
      stem: string;
      questionVersion: number;
      options: Array<{ id: string }>;
    };
    expect(firstItemAfter.questionId).toBe(firstItem.questionId);
    expect(firstItemAfter.stem).toBe(originalStem);
    expect(firstItemAfter.options.map((o) => o.id)).toEqual(originalOptIds);

    // Verify seeded shuffleOptions=false 2026 Matriks 3x3 question preserves canonical A-E option order
    const [figuralSubTopic] = await dbConn.db
      .select()
      .from(subTopics)
      .where(eq(subTopics.code, 'TIU_FIGURAL'))
      .limit(1);
    expect(figuralSubTopic).toBeTruthy();

    const [fixedQ] = await dbConn.db
      .select()
      .from(questions)
      .where(
        and(
          eq(questions.subTopicId, figuralSubTopic!.id),
          eq(questions.shuffleOptions, false),
          eq(questions.status, 'published'),
        ),
      )
      .limit(1);
    expect(fixedQ).toBeTruthy();
    if (fixedQ) {
      const fixedOpts = await dbConn.db
        .select()
        .from(questionOptions)
        .where(eq(questionOptions.questionId, fixedQ.id));
      const canonicalIds = [...fixedOpts]
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((o) => o.id);

      const drillRes = await app.inject({
        method: 'POST',
        url: '/api/v1/sessions',
        headers: { cookie: userCookie },
        payload: {
          mode: 'drill',
          subTopicIds: [fixedQ.subTopicId],
          questionCount: 110,
          durationMinutes: 60,
          instantFeedback: true,
        },
      });
      const drillSessionId = drillRes.json().sessionId as string;
      const drillItems = await dbConn.db
        .select()
        .from(examSessionItems)
        .where(eq(examSessionItems.sessionId, drillSessionId));
      const matchedFixed = drillItems.find((it) => it.questionId === fixedQ.id);
      expect(matchedFixed).toBeTruthy();
      expect(matchedFixed?.optionOrder).toEqual(canonicalIds);

      // Even in drill mode, checking answers mid-exam MUST be rejected (keys locked until submit)
      const midExamCheck = await app.inject({
        method: 'POST',
        url: `/api/v1/sessions/${drillSessionId}/items/${matchedFixed!.id}/check`,
        headers: { cookie: userCookie },
        payload: { selectedOptionId: canonicalIds[0] },
      });
      expect(midExamCheck.statusCode).toBe(403);
      expect(midExamCheck.json().error.code).toBe('REVIEW_LOCKED');
    }
  });

  it('8. Verifies multi-year SKD seed bank: 2026 Matriks/Induktif SVGs, 2019/2024 Ketidaksamaan SVG, and strict 2026 edition tagging', async () => {
    // Classic Analogi Kata & Ketidaksamaan Gambar stems must NOT include '2026' in applicableEditions
    const leakedInto2026 = await dbConn.db
      .select({ id: questions.id, stem: questions.stem })
      .from(questions)
      .where(
        and(
          eq(questions.status, 'published'),
          sql`${questions.applicableEditions} @> ARRAY['2026']::text[]`,
          sql`(${questions.stem} ILIKE '%ketidaksamaan%' OR ${questions.stem} ILIKE '%hubungan kata yang setara%' OR ${questions.stem} ILIKE '%analogi kata%')`,
        ),
      );
    expect(leakedInto2026).toHaveLength(0);

    // Verify all 2026 and 2019/2024 figural SVGs exist on disk and are referenced by published TIU Figural questions
    const expectedSvgs = [
      '/media/assets/figural/figural-matriks-3x3-01.svg',
      '/media/assets/figural/figural-matriks-3x3-02.svg',
      '/media/assets/figural/figural-matriks-3x3-03-opsi.svg',
      '/media/assets/figural/figural-serial-spasial-04.svg',
      '/media/assets/figural/figural-ketidaksamaan-03.svg',
      '/media/assets/figural/figural-ketidaksamaan-04.svg',
    ];
    for (const url of expectedSvgs) {
      expect(await storage.existsByMediaUrl(url)).toBe(true);
      const [row] = await dbConn.db
        .select({ id: questions.id })
        .from(questions)
        .where(and(eq(questions.imageUrl, url), eq(questions.status, 'published')))
        .limit(1);
      expect(row).toBeTruthy();
    }

    // Verify published question count >= 70 across 2019/2024/2026
    const [pubCount] = await dbConn.db
      .select({ v: count() })
      .from(questions)
      .where(eq(questions.status, 'published'));
    expect(pubCount?.v ?? 0).toBeGreaterThanOrEqual(70);
  });

  it('9. Enforces multi-year CPNS edition isolation (2019, 2024, 2026) across rules, taxonomy, full/mini sessions, and Drill mode', async () => {
    currentNow = new Date('2026-12-21T11:00:00.000Z');
    const userCookie = await loginAs(env.SEED_USER_EMAIL, env.SEED_USER_PASSWORD);

    // 1. Active rules API exposes all 3 editions with exact official blueprint specs
    const rulesRes = await app.inject({
      method: 'GET',
      url: '/api/v1/rules/active',
    });
    expect(rulesRes.statusCode).toBe(200);
    const rulesBody = rulesRes.json() as {
      defaultEditionCode: string;
      editions: Array<{
        editionCode: string;
        editionLabel: string;
        fullCat: {
          durationMinutes: number;
          totalQuestions: number;
          blueprintConfig: {
            categories: {
              TWK: { count: number; passingGrade: number };
              TIU: { count: number; passingGrade: number };
              TKP: { count: number; passingGrade: number; subTopics: Record<string, number> };
            };
          };
        } | null;
        miniTryout: { totalQuestions: number; durationMinutes: number } | null;
      }>;
    };

    expect(rulesBody.defaultEditionCode).toBe('2026');
    const ed2019 = rulesBody.editions.find((e) => e.editionCode === '2019');
    const ed2024 = rulesBody.editions.find((e) => e.editionCode === '2024');
    const ed2026 = rulesBody.editions.find((e) => e.editionCode === '2026');
    expect(ed2019?.fullCat).toBeTruthy();
    expect(ed2024?.fullCat).toBeTruthy();
    expect(ed2026?.fullCat).toBeTruthy();

    // Verify PermenPANRB 24/2019 vs KepmenPANRB 321/2024 & 674/2026 specs
    expect(ed2019!.fullCat!.durationMinutes).toBe(90);
    expect(ed2019!.fullCat!.totalQuestions).toBe(100);
    expect(ed2019!.fullCat!.blueprintConfig.categories.TWK).toMatchObject({ count: 35, passingGrade: 65 });
    expect(ed2019!.fullCat!.blueprintConfig.categories.TIU).toMatchObject({ count: 30, passingGrade: 80 });
    expect(ed2019!.fullCat!.blueprintConfig.categories.TKP).toMatchObject({ count: 35, passingGrade: 126 });
    expect(ed2019!.fullCat!.blueprintConfig.categories.TKP.subTopics['TKP_ANTI_RADIKALISME'] ?? 0).toBe(0);

    expect(ed2024!.fullCat!.durationMinutes).toBe(100);
    expect(ed2024!.fullCat!.totalQuestions).toBe(110);
    expect(ed2024!.fullCat!.blueprintConfig.categories.TKP.passingGrade).toBe(166);

    expect(ed2026!.fullCat!.durationMinutes).toBe(100);
    expect(ed2026!.fullCat!.totalQuestions).toBe(110);
    expect(ed2026!.fullCat!.blueprintConfig.categories.TKP.passingGrade).toBe(166);

    // 2. Taxonomy filtered by edition=2019 reports 0 Anti-Radikalisme questions
    const tax2019Res = await app.inject({
      method: 'GET',
      url: '/api/v1/taxonomy?edition=2019',
      headers: { cookie: userCookie },
    });
    expect(tax2019Res.statusCode).toBe(200);
    const tax2019 = tax2019Res.json() as {
      editionCode: string;
      subTopics: Array<{ code: string; publishedCount: number }>;
    };
    expect(tax2019.editionCode).toBe('2019');
    const antiRad2019 = tax2019.subTopics.find((s) => s.code === 'TKP_ANTI_RADIKALISME');
    expect(antiRad2019?.publishedCount).toBe(0);

    // 3. Helper to assert 100% of items in a session carry expected editionCode
    async function assertSessionEditionIsolation(sessionId: string, expectedEdition: string) {
      const sItems = await dbConn.db
        .select({
          questionId: examSessionItems.questionId,
          applicableEditions: questions.applicableEditions,
          imageUrl: questions.imageUrl,
          stem: questions.stem,
        })
        .from(examSessionItems)
        .innerJoin(questions, eq(examSessionItems.questionId, questions.id))
        .where(eq(examSessionItems.sessionId, sessionId));

      expect(sItems.length).toBeGreaterThan(0);
      for (const item of sItems) {
        expect(item.applicableEditions).toContain(expectedEdition);
        if (expectedEdition === '2019' || expectedEdition === '2024') {
          expect(item.imageUrl ?? '').not.toContain('figural-matriks-3x3');
        }
        if (expectedEdition === '2026') {
          expect(item.imageUrl ?? '').not.toContain('figural-ketidaksamaan');
        }
      }
      return sItems;
    }

    // 4. CPNS 2019 Full CAT session: 90 min, editionCode='2019', zero Anti-Radikalisme, zero 2026 Matriks
    const full2019Res = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: { mode: 'full_cat', editionCode: '2019' },
    });
    expect(full2019Res.statusCode).toBe(201);
    const full2019Id = full2019Res.json().sessionId as string;

    const full2019Get = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${full2019Id}`,
      headers: { cookie: userCookie },
    });
    expect(full2019Get.statusCode).toBe(200);
    const full2019Body = full2019Get.json() as {
      durationSeconds: number;
      ruleSnapshot: { editionCode: string; editionLabel: string };
      items: Array<{ subTopicCode: string }>;
    };
    expect(full2019Body.durationSeconds).toBe(90 * 60);
    expect(full2019Body.ruleSnapshot.editionCode).toBe('2019');
    expect(full2019Body.ruleSnapshot.editionLabel).toBe('CPNS 2019');
    expect(full2019Body.items.some((it) => it.subTopicCode === 'TKP_ANTI_RADIKALISME')).toBe(false);
    await assertSessionEditionIsolation(full2019Id, '2019');

    // 5. CPNS 2024 Mini-Tryout session: strictly '2024'-tagged items
    const mini2024Res = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: { mode: 'mini_tryout', editionCode: '2024' },
    });
    expect(mini2024Res.statusCode).toBe(201);
    await assertSessionEditionIsolation(mini2024Res.json().sessionId as string, '2024');

    // 6. CPNS 2026 Mini-Tryout session: strictly '2026'-tagged items (no Ketidaksamaan/Analogi Kata)
    const mini2026Res = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: { mode: 'mini_tryout', editionCode: '2026' },
    });
    expect(mini2026Res.statusCode).toBe(201);
    await assertSessionEditionIsolation(mini2026Res.json().sessionId as string, '2026');

    // 7. Drill mode with editionCode='2019' returns ONLY 2019-tagged items
    const drill2019Res = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: {
        mode: 'drill',
        editionCode: '2019',
        category: 'TIU',
        questionCount: 10,
        durationMinutes: 15,
      },
    });
    expect(drill2019Res.statusCode).toBe(201);
    await assertSessionEditionIsolation(drill2019Res.json().sessionId as string, '2019');
  });

  it('10. Verifies authentic TIU expansion (full 35-item 2026 quota), KaTeX math explanations, and visual SVG option cards A-E', async () => {
    currentNow = new Date('2026-12-21T12:00:00.000Z');
    const userCookie = await loginAs(env.SEED_USER_EMAIL, env.SEED_USER_PASSWORD);

    // 1. Taxonomy for 2026 satisfies full CAT TIU quotas (Verbal >= 12, Numerik >= 18, Figural >= 10)
    const tax2026Res = await app.inject({
      method: 'GET',
      url: '/api/v1/taxonomy?edition=2026',
      headers: { cookie: userCookie },
    });
    expect(tax2026Res.statusCode).toBe(200);
    const tax2026 = tax2026Res.json() as {
      categoryTotals: { TWK: number; TIU: number; TKP: number };
      subTopics: Array<{ code: string; publishedCount: number }>;
    };
    expect(tax2026.categoryTotals.TIU).toBeGreaterThanOrEqual(40);
    expect(tax2026.subTopics.find((s) => s.code === 'TIU_VERBAL')?.publishedCount).toBeGreaterThanOrEqual(12);
    expect(tax2026.subTopics.find((s) => s.code === 'TIU_NUMERIK')?.publishedCount).toBeGreaterThanOrEqual(18);
    expect(tax2026.subTopics.find((s) => s.code === 'TIU_FIGURAL')?.publishedCount).toBeGreaterThanOrEqual(10);

    // 2. Full CAT 2026 session fills the exact 35-question TIU blueprint quota
    const full2026Res = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: { mode: 'full_cat', editionCode: '2026' },
    });
    expect(full2026Res.statusCode).toBe(201);
    const full2026Get = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${full2026Res.json().sessionId}`,
      headers: { cookie: userCookie },
    });
    expect(full2026Get.statusCode).toBe(200);
    const full2026Body = full2026Get.json() as {
      ruleSnapshot: { categories: { TIU: { targetCount: number; actualCount: number } } };
      items: Array<{
        category: string;
        subTopicCode: string;
        stem: string;
        imageUrl: string | null;
        options: Array<{ id: string; imageUrl: string | null }>;
      }>;
    };
    expect(full2026Body.ruleSnapshot.categories.TIU.targetCount).toBe(35);
    expect(full2026Body.ruleSnapshot.categories.TIU.actualCount).toBe(35);

    // Every sampled TIU Figural item in 2026 Full CAT is visual (SVG card/image or ```figural block) with zero answer leakage
    const figuralItems = full2026Body.items.filter((it) => it.subTopicCode === 'TIU_FIGURAL');
    expect(figuralItems).toHaveLength(10);
    const figuralVisualItems = figuralItems.filter(
      (it) =>
        Boolean(it.imageUrl) ||
        it.options.some((o) => Boolean(o.imageUrl)) ||
        it.stem.includes('```figural'),
    );
    expect(figuralVisualItems).toHaveLength(10);

    // Bank also holds >= 9 published 2026 TIU Figural questions with visual SVG option cards A-E
    const [svgOptionQuestionCount] = await dbConn.db
      .select({ v: sql<number>`count(distinct ${questions.id})::int` })
      .from(questions)
      .innerJoin(questionOptions, eq(questionOptions.questionId, questions.id))
      .where(
        and(
          eq(questions.status, 'published'),
          sql`${questions.applicableEditions} @> ARRAY['2026']::text[]`,
          sql`${questionOptions.imageUrl} IS NOT NULL`,
        ),
      );
    expect(svgOptionQuestionCount?.v ?? 0).toBeGreaterThanOrEqual(9);

    const leakedKeys = collectAllKeys(full2026Body);
    expect(leakedKeys.has('scoreWeight')).toBe(false);
    expect(leakedKeys.has('explanation')).toBe(false);
    expect(leakedKeys.has('rationale')).toBe(false);

    // 3. Every single published question imageUrl & option imageUrl exists on disk
    const publishedImgs = await dbConn.db
      .select({ imageUrl: questions.imageUrl })
      .from(questions)
      .where(eq(questions.status, 'published'));
    const optionImgs = await dbConn.db
      .select({ imageUrl: questionOptions.imageUrl })
      .from(questionOptions)
      .innerJoin(questions, eq(questionOptions.questionId, questions.id))
      .where(eq(questions.status, 'published'));

    const allMediaUrls = [
      ...publishedImgs.map((r) => r.imageUrl),
      ...optionImgs.map((r) => r.imageUrl),
    ].filter((u): u is string => Boolean(u && u.startsWith('/media/')));

    expect(allMediaUrls.length).toBeGreaterThanOrEqual(55);
    expect(allMediaUrls).toContain('/media/assets/figural/numerik-grafik-layanan-01.svg');
    expect(allMediaUrls).toContain('/media/assets/figural/numerik-geometri-taman-02.svg');
    for (const url of new Set(allMediaUrls)) {
      expect(await storage.existsByMediaUrl(url)).toBe(true);
    }

    // 4. TIU Numerik review contains KaTeX math fractions (\frac)
    const [numerikSubTopic] = await dbConn.db
      .select()
      .from(subTopics)
      .where(eq(subTopics.code, 'TIU_NUMERIK'))
      .limit(1);
    expect(numerikSubTopic).toBeTruthy();

    const numDrillRes = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: {
        mode: 'drill',
        editionCode: '2026',
        subTopicIds: [numerikSubTopic!.id],
        questionCount: 25,
        durationMinutes: 20,
      },
    });
    expect(numDrillRes.statusCode).toBe(201);
    const { sessionId: drillId, expiresAt } = numDrillRes.json() as {
      sessionId: string;
      expiresAt: string;
    };
    currentNow = new Date(new Date(expiresAt).getTime() + 1000);
    await app.inject({
      method: 'POST',
      url: `/api/v1/sessions/${drillId}/submit`,
      headers: { cookie: userCookie },
    });
    const reviewRes = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${drillId}/review`,
      headers: { cookie: userCookie },
    });
    expect(reviewRes.statusCode).toBe(200);
    const reviewItems = reviewRes.json().items as Array<{
      subTopicCode: string;
      explanation: string;
    }>;
    const numerikWithLatex = reviewItems.filter(
      (it) => it.subTopicCode === 'TIU_NUMERIK' && it.explanation.includes('\\frac'),
    );
    expect(numerikWithLatex.length).toBeGreaterThan(0);
  });

  it('11. Delivers full 110-question (2026 & 2024) and 100-question (2019) CAT sessions in strict TWK -> TIU -> TKP order, plus 110-question Latihan mode', async () => {
    currentNow = new Date('2026-12-22T12:00:00.000Z');
    const userCookie = await loginAs(env.SEED_USER_EMAIL, env.SEED_USER_PASSWORD);

    const assertCategoryBlocks = (
      items: Array<{ questionOrder: number; category: string; subTopicCode: string }>,
      counts: { TWK: number; TIU: number; TKP: number },
    ) => {
      const total = counts.TWK + counts.TIU + counts.TKP;
      expect(items).toHaveLength(total);
      items.forEach((it, idx) => {
        expect(it.questionOrder).toBe(idx + 1);
        if (idx < counts.TWK) {
          expect(it.category).toBe('TWK');
        } else if (idx < counts.TWK + counts.TIU) {
          expect(it.category).toBe('TIU');
        } else {
          expect(it.category).toBe('TKP');
        }
      });
    };

    // 1. CPNS 2026 Full CAT -> exact 110 questions (1-30 TWK, 31-65 TIU, 66-110 TKP)
    const create2026 = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: { mode: 'full_cat', editionCode: '2026' },
    });
    expect(create2026.statusCode).toBe(201);
    const get2026 = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${create2026.json().sessionId}`,
      headers: { cookie: userCookie },
    });
    expect(get2026.statusCode).toBe(200);
    assertCategoryBlocks(get2026.json().items, { TWK: 30, TIU: 35, TKP: 45 });

    // 2. CPNS 2024 Full CAT -> exact 110 questions (1-30 TWK, 31-65 TIU, 66-110 TKP)
    const create2024 = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: { mode: 'full_cat', editionCode: '2024' },
    });
    expect(create2024.statusCode).toBe(201);
    const get2024 = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${create2024.json().sessionId}`,
      headers: { cookie: userCookie },
    });
    expect(get2024.statusCode).toBe(200);
    assertCategoryBlocks(get2024.json().items, { TWK: 30, TIU: 35, TKP: 45 });

    // 3. CPNS 2019 Full CAT -> exact 100 questions (1-35 TWK, 36-65 TIU, 66-100 TKP, zero Anti-Radikalisme)
    const create2019 = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: { mode: 'full_cat', editionCode: '2019' },
    });
    expect(create2019.statusCode).toBe(201);
    const get2019 = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${create2019.json().sessionId}`,
      headers: { cookie: userCookie },
    });
    expect(get2019.statusCode).toBe(200);
    const items2019 = get2019.json().items as Array<{
      questionOrder: number;
      category: string;
      subTopicCode: string;
    }>;
    assertCategoryBlocks(items2019, { TWK: 35, TIU: 30, TKP: 35 });
    expect(items2019.some((it) => it.subTopicCode === 'TKP_ANTI_RADIKALISME')).toBe(false);

    // 4. Latihan (drill) up to 110 questions also preserves TWK -> TIU -> TKP order & uses Latihan Soal SKD title
    const createDrill110 = await app.inject({
      method: 'POST',
      url: '/api/v1/sessions',
      headers: { cookie: userCookie },
      payload: { mode: 'drill', questionCount: 110, durationMinutes: 100 },
    });
    expect(createDrill110.statusCode).toBe(201);
    const getDrill110 = await app.inject({
      method: 'GET',
      url: `/api/v1/sessions/${createDrill110.json().sessionId}`,
      headers: { cookie: userCookie },
    });
    expect(getDrill110.statusCode).toBe(200);
    const drill110Body = getDrill110.json() as {
      totalQuestions: number;
      ruleSnapshot: { ruleName: string };
      items: Array<{ category: string }>;
    };
    expect(drill110Body.totalQuestions).toBe(110);
    expect(drill110Body.ruleSnapshot.ruleName).toBe('Latihan Soal SKD');

    const catRank: Record<string, number> = { TWK: 0, TIU: 1, TKP: 2 };
    for (let i = 1; i < drill110Body.items.length; i++) {
      const prevRank = catRank[drill110Body.items[i - 1]!.category]!;
      const currRank = catRank[drill110Body.items[i]!.category]!;
      expect(currRank).toBeGreaterThanOrEqual(prevRank);
    }
  });

  it('12. Seeds all 1,363 questions idempotently, exposes official Empat Konsensus Kebangsaan name, and enforces KepmenPANRB 674/2026 isolation', async () => {
    const userCookie = await loginAs(env.SEED_USER_EMAIL, env.SEED_USER_PASSWORD);

    // 1. All-editions taxonomy exposes >= 1,363 published questions and official 2026 TWK sub-topic name
    const taxAllRes = await app.inject({
      method: 'GET',
      url: '/api/v1/taxonomy',
      headers: { cookie: userCookie },
    });
    expect(taxAllRes.statusCode).toBe(200);
    const taxAll = taxAllRes.json() as {
      totalPublished: number;
      categoryTotals: { TWK: number; TIU: number; TKP: number };
      subTopics: Array<{ code: string; name: string; publishedCount: number }>;
    };
    expect(taxAll.totalPublished).toBeGreaterThanOrEqual(1363);
    expect(taxAll.categoryTotals.TWK).toBeGreaterThanOrEqual(381);
    expect(taxAll.categoryTotals.TIU).toBeGreaterThanOrEqual(462);
    expect(taxAll.categoryTotals.TKP).toBeGreaterThanOrEqual(520);
    const empatKonsensus = taxAll.subTopics.find((s) => s.code === 'TWK_PILAR_NEGARA');
    expect(empatKonsensus?.name).toBe('Empat Konsensus Kebangsaan');

    // 2. Per-edition taxonomy counts reflect KepmenPANRB 674/2026 (including +60 gap-fill questions)
    const tax2026Res = await app.inject({
      method: 'GET',
      url: '/api/v1/taxonomy?edition=2026',
      headers: { cookie: userCookie },
    });
    expect(tax2026Res.statusCode).toBe(200);
    const tax2026 = tax2026Res.json() as {
      totalPublished: number;
      categoryTotals: { TWK: number; TIU: number; TKP: number };
    };
    expect(tax2026.totalPublished).toBeGreaterThanOrEqual(1256);
    expect(tax2026.categoryTotals.TWK).toBeGreaterThanOrEqual(342);
    expect(tax2026.categoryTotals.TIU).toBeGreaterThanOrEqual(396);
    expect(tax2026.categoryTotals.TKP).toBeGreaterThanOrEqual(517);

    const tax2024Res = await app.inject({
      method: 'GET',
      url: '/api/v1/taxonomy?edition=2024',
      headers: { cookie: userCookie },
    });
    expect(tax2024Res.statusCode).toBe(200);
    expect(tax2024Res.json().totalPublished).toBeGreaterThanOrEqual(1332);

    const tax2019Res = await app.inject({
      method: 'GET',
      url: '/api/v1/taxonomy?edition=2019',
      headers: { cookie: userCookie },
    });
    expect(tax2019Res.statusCode).toBe(200);
    const tax2019 = tax2019Res.json() as {
      totalPublished: number;
      subTopics: Array<{ code: string; publishedCount: number }>;
    };
    expect(tax2019.totalPublished).toBeGreaterThanOrEqual(1233);
    expect(tax2019.subTopics.find((s) => s.code === 'TKP_ANTI_RADIKALISME')?.publishedCount).toBe(0);

    // 3. DB-level verification: ZERO non-2026 remade or HOTS questions carry '2026'
    const excludedStems = new Set([
      ...loadRemadeSkdRecords()
        .filter((r) => !r.complies2026)
        .map((r) => r.stem.trim()),
      ...loadRemadeHotsRecords()
        .filter((r) => !r.complies2026)
        .map((r) => r.stem.trim()),
    ]);
    expect(excludedStems.size).toBeGreaterThanOrEqual(78);
    const all2026Db = await dbConn.db
      .select({ stem: questions.stem })
      .from(questions)
      .where(
        and(
          eq(questions.status, 'published'),
          sql`${questions.applicableEditions} @> ARRAY['2026']::text[]`,
        ),
      );
    const leaked = all2026Db.filter((row) => excludedStems.has(row.stem.trim()));
    expect(leaked).toHaveLength(0);

    // 4. Re-running runSeed() on an already-seeded DB is 100% idempotent (inserts 0 duplicates)
    const reseedSummary = await runSeed(dbConn.db);
    expect(reseedSummary.questionsInserted).toBe(0);
  });

  it('13. Study Progress Checklist Sync API enforces RBAC and supports idempotent toggle and guest batch merge', async () => {
    // 1. Guest rejected with 401
    const unauthGet = await app.inject({ method: 'GET', url: '/api/v1/me/study-progress' });
    expect(unauthGet.statusCode).toBe(401);
    const unauthPut = await app.inject({
      method: 'PUT',
      url: '/api/v1/me/study-progress',
      payload: { itemKey: 'skd:twk_integritas:9nilai', completed: true },
    });
    expect(unauthPut.statusCode).toBe(401);

    const userCookie = await loginAs(env.SEED_USER_EMAIL, env.SEED_USER_PASSWORD);

    // 2. Initial empty state
    const initial = await app.inject({
      method: 'GET',
      url: '/api/v1/me/study-progress',
      headers: { cookie: userCookie },
    });
    expect(initial.statusCode).toBe(200);
    expect(initial.json()).toEqual({ completedKeys: [] });

    // 3. Batch merge (simulating guest localStorage merge upon login)
    const merged = await app.inject({
      method: 'PUT',
      url: '/api/v1/me/study-progress',
      headers: { cookie: userCookie },
      payload: {
        completedKeys: [
          'skd:twk_integritas:9nilai',
          'skb:koperasi:shu',
          'skd:twk_integritas:9nilai', // duplicate handled idempotently
        ],
      },
    });
    expect(merged.statusCode).toBe(200);
    expect(merged.json()).toEqual({
      completedKeys: ['skb:koperasi:shu', 'skd:twk_integritas:9nilai'],
    });

    // 4. Single toggle off + toggle on
    const toggledOff = await app.inject({
      method: 'PUT',
      url: '/api/v1/me/study-progress',
      headers: { cookie: userCookie },
      payload: { itemKey: 'skb:koperasi:shu', completed: false },
    });
    expect(toggledOff.statusCode).toBe(200);
    expect(toggledOff.json()).toEqual({ completedKeys: ['skd:twk_integritas:9nilai'] });

    const toggledOn = await app.inject({
      method: 'PUT',
      url: '/api/v1/me/study-progress',
      headers: { cookie: userCookie },
      payload: { itemKey: 'skb:kemenkum:uu12', completed: true },
    });
    expect(toggledOn.statusCode).toBe(200);
    expect(toggledOn.json()).toEqual({
      completedKeys: ['skb:kemenkum:uu12', 'skd:twk_integritas:9nilai'],
    });

    // 5. Namespaced TA 2026 SKB position checklist keys persist alongside legacy SKB & SKD keys without resetting legacy state
    const pranataKey = 'skb:2026:kemenkum-pranata-komputer-ahli-pertama:skb-it-01-c01';
    const apbnKey =
      'skb:2026:koperasi-analis-pengelolaan-keuangan-apbn-ahli-pertama:skb-apbn-01-c01';
    const merged2026 = await app.inject({
      method: 'PUT',
      url: '/api/v1/me/study-progress',
      headers: { cookie: userCookie },
      payload: { completedKeys: [pranataKey, apbnKey] },
    });
    expect(merged2026.statusCode).toBe(200);
    expect(merged2026.json()).toEqual({
      completedKeys: [apbnKey, pranataKey, 'skb:kemenkum:uu12', 'skd:twk_integritas:9nilai'].sort(),
    });

    const toggled2026Off = await app.inject({
      method: 'PUT',
      url: '/api/v1/me/study-progress',
      headers: { cookie: userCookie },
      payload: { itemKey: pranataKey, completed: false },
    });
    expect(toggled2026Off.statusCode).toBe(200);
    expect(toggled2026Off.json()).toEqual({
      completedKeys: [apbnKey, 'skb:kemenkum:uu12', 'skd:twk_integritas:9nilai'].sort(),
    });
  });

  it('14. Enforces unified error handler (404/400/malformed JSON), cache headers, and 2-query active rules parity', async () => {
    const userCookie = await loginAs(env.SEED_USER_EMAIL, env.SEED_USER_PASSWORD);

    // 1. Unknown API route returns unified Indonesian 404 JSON + x-request-id
    const notFoundRes = await app.inject({ method: 'GET', url: '/api/v1/tidak-ada' });
    expect(notFoundRes.statusCode).toBe(404);
    expect(notFoundRes.headers['x-request-id']).toBeTruthy();
    expect(notFoundRes.json()).toMatchObject({
      error: {
        code: 'NOT_FOUND',
        message: 'Endpoint tidak ditemukan.',
      },
    });

    // 2. Invalid UUID param returns 400 VALIDATION_ERROR for authenticated user (and 401 for guest)
    const guestBadUuidRes = await app.inject({
      method: 'GET',
      url: '/api/v1/sessions/bukan-uuid-valid',
    });
    expect(guestBadUuidRes.statusCode).toBe(401);

    const badUuidRes = await app.inject({
      method: 'GET',
      url: '/api/v1/sessions/bukan-uuid-valid',
      headers: { cookie: userCookie },
    });
    expect(badUuidRes.statusCode).toBe(400);
    expect(badUuidRes.json().error.code).toBe('VALIDATION_ERROR');

    // 3. Malformed JSON body returns structured Indonesian 400 VALIDATION_ERROR
    const badJsonRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      headers: { 'content-type': 'application/json' },
      payload: '{"email": "broken-json',
    });
    expect(badJsonRes.statusCode).toBe(400);
    expect(badJsonRes.json().error.code).toBe('VALIDATION_ERROR');
    expect(badJsonRes.json().error.message).toContain('Format JSON');

    // 4. Public /rules/active emits Edge CDN Cache-Control + consolidated 2-query counts match private taxonomy
    const activeRulesRes = await app.inject({ method: 'GET', url: '/api/v1/rules/active' });
    expect(activeRulesRes.statusCode).toBe(200);
    expect(String(activeRulesRes.headers['cache-control'])).toContain('s-maxage=60');
    expect(String(activeRulesRes.headers['vary'])).toContain('Origin');

    const rulesBody = activeRulesRes.json() as {
      editions: Array<{
        editionCode: string;
        availableQuestions: { TWK: number; TIU: number; TKP: number };
        totalAvailableQuestions: number;
      }>;
    };

    for (const ed of rulesBody.editions) {
      const taxRes = await app.inject({
        method: 'GET',
        url: `/api/v1/taxonomy?edition=${encodeURIComponent(ed.editionCode)}`,
        headers: { cookie: userCookie },
      });
      expect(taxRes.statusCode).toBe(200);
      expect(String(taxRes.headers['cache-control'])).toContain('private');
      const tax = taxRes.json() as {
        categoryTotals: { TWK: number; TIU: number; TKP: number };
        totalPublished: number;
      };
      expect(ed.availableQuestions).toEqual(tax.categoryTotals);
      expect(ed.totalAvailableQuestions).toBe(tax.totalPublished);
    }

    // 5. Private endpoints enforce Cache-Control: no-store
    const authMeRes = await app.inject({ method: 'GET', url: '/api/v1/auth/me' });
    expect(authMeRes.statusCode).toBe(200);
    expect(authMeRes.headers['cache-control']).toBe('no-store');

    const adminCookie = await loginAs(env.SEED_ADMIN_EMAIL, env.SEED_ADMIN_PASSWORD);
    const adminDashRes = await app.inject({
      method: 'GET',
      url: '/api/v1/admin/dashboard',
      headers: { cookie: adminCookie },
    });
    expect(adminDashRes.statusCode).toBe(200);
    expect(adminDashRes.headers['cache-control']).toBe('no-store');
  });
});
