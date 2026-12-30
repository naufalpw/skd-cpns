import { and, asc, count, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import {
  CANONICAL_LABELS,
  CATEGORIES,
  ERROR_CODES,
  normalizeSessionRuleName,
  type Category,
  type RuleSnapshot,
} from '@skd/shared';
import { env } from '../config/env';
import type { AppDatabase } from '../db/index';
import {
  examRules,
  examSessionItems,
  examSessions,
  questionOptions,
  questions,
  subTopics,
  tryoutPackageQuestions,
  tryoutPackages,
  userQuestionHistory,
} from '../db/schema';
import {
  buildOptionOrder,
  orderQuestionsByCategoryBlocks,
  sampleStratifiedQuestions,
  type CandidateQuestion,
  type QuestionHistoryRecord,
  type RandomFn,
  type SubTopicQuota,
} from '../domain/sampler';
import {
  calculateSessionScore,
  computeAwardedScore,
  isWeakItemScore,
} from '../domain/scoring';
import {
  computeExpiresAt,
  computeRemainingSeconds,
  isExpiredPastGrace,
  isPastHardExpiry,
  isWithinSaveWindow,
} from '../domain/timer';
import { AppError } from '../utils/errors';
import type { RequestActor } from './auth.service';

export interface SessionServiceOptions {
  clock?: () => Date;
  rng?: RandomFn;
  networkGraceSeconds?: number;
}

export interface CreateSessionInput {
  mode: 'mini_tryout' | 'full_cat' | 'drill';
  examRuleId?: string;
  editionCode?: string;
  tryoutPackageId?: string;
  tryoutPackageCode?: string;
  category?: Category;
  subTopicIds?: string[];
  questionCount?: number;
  durationMinutes?: number;
  instantFeedback?: boolean;
}

export function createSessionService(db: AppDatabase, opts: SessionServiceOptions = {}) {
  const getNow = opts.clock ?? (() => new Date());
  const rng = opts.rng;
  const graceSeconds = opts.networkGraceSeconds ?? env.NETWORK_GRACE_SECONDS;

  function assertOwnership(
    session: typeof examSessions.$inferSelect,
    actor: RequestActor,
  ): void {
    if (session.userId) {
      if (!actor.user || actor.user.id !== session.userId) {
        throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Anda tidak memiliki akses ke sesi ujian ini.');
      }
      return;
    }

    if (session.guestTokenHash) {
      if (!actor.guestTokenHash || actor.guestTokenHash !== session.guestTokenHash) {
        throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Sesi guest ini bukan milik browser Anda.');
      }
      return;
    }

    throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Akses sesi tidak diizinkan.');
  }

  async function loadUserHistoryMap(userId: string): Promise<Map<string, QuestionHistoryRecord>> {
    const rows = await db
      .select()
      .from(userQuestionHistory)
      .where(eq(userQuestionHistory.userId, userId));

    return new Map(
      rows.map((r) => [
        r.questionGroupId,
        {
          questionGroupId: r.questionGroupId,
          timesSeen: r.timesSeen,
          lastScore: r.lastScore,
          isWeak: r.isWeak,
          lastSeenAt: r.lastSeenAt,
        },
      ]),
    );
  }

  async function createSession(actor: RequestActor, input: CreateSessionInput) {
    // RBAC enforcement
    if (input.mode === 'full_cat' && !actor.user) {
      throw new AppError(
        401,
        ERROR_CODES.UNAUTHORIZED,
        'Simulasi CAT Penuh memerlukan login agar riwayat dan progres tersimpan.',
      );
    }
    if (input.mode === 'drill' && !actor.user) {
      throw new AppError(
        401,
        ERROR_CODES.UNAUTHORIZED,
        'Mode Latihan memerlukan login agar progres tiap materi tersimpan.',
      );
    }
    if (input.mode === 'mini_tryout' && !actor.user && !actor.guestTokenHash) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Token sesi guest tidak tersedia.');
    }

    const allSubTopics = await db.select().from(subTopics).where(eq(subTopics.isActive, true));
    const subTopicById = new Map(allSubTopics.map((s) => [s.id, s]));
    const subTopicByCode = new Map(allSubTopics.map((s) => [s.code, s]));

    let quotas: SubTopicQuota[] = [];
    let durationMinutes = 15;
    let instantFeedback = false;
    let examRuleId: string | null = null;
    let tryoutPackageId: string | null = null;
    let tryoutPackageCode: string | null = null;
    let tryoutPackageTitle: string | null = null;
    let ruleName = 'Latihan Soal SKD';
    let effectivePeriod: string | null = null;
    let resolvedEditionCode: string | null = null;
    let resolvedEditionLabel: string | null = null;
    const targetByCat: Record<Category, { count: number; passingGrade: number }> = {
      TWK: { count: 0, passingGrade: 0 },
      TIU: { count: 0, passingGrade: 0 },
      TKP: { count: 0, passingGrade: 0 },
    };

    let orderedSelected: CandidateQuestion[] = [];
    const shuffleMap = new Map<string, boolean>();

    if (
      input.mode === 'full_cat' &&
      (input.tryoutPackageId || input.tryoutPackageCode)
    ) {
      const pkgRows = input.tryoutPackageId
        ? await db
            .select()
            .from(tryoutPackages)
            .where(
              and(eq(tryoutPackages.id, input.tryoutPackageId), eq(tryoutPackages.isActive, true)),
            )
            .limit(1)
        : await db
            .select()
            .from(tryoutPackages)
            .where(
              and(
                eq(tryoutPackages.code, input.tryoutPackageCode!),
                eq(tryoutPackages.isActive, true),
              ),
            )
            .limit(1);

      const pkg = pkgRows[0];
      if (!pkg) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Paket tryout tidak ditemukan atau tidak aktif.');
      }

      tryoutPackageId = pkg.id;
      tryoutPackageCode = pkg.code;
      tryoutPackageTitle = pkg.title;
      ruleName = pkg.title;
      durationMinutes = pkg.durationMinutes;
      resolvedEditionCode = pkg.editionCode;
      resolvedEditionLabel = `CPNS ${pkg.editionCode}`;

      const linkedRule = pkg.examRuleId
        ? (await db.select().from(examRules).where(eq(examRules.id, pkg.examRuleId)).limit(1))[0]
        : (
            await db
              .select()
              .from(examRules)
              .where(
                and(
                  eq(examRules.mode, 'full_cat'),
                  eq(examRules.editionCode, pkg.editionCode),
                  eq(examRules.isActive, true),
                ),
              )
              .limit(1)
          )[0];

      if (linkedRule) {
        examRuleId = linkedRule.id;
        effectivePeriod = linkedRule.effectivePeriod;
        resolvedEditionLabel = linkedRule.editionLabel;
        for (const cat of CATEGORIES) {
          const cfg = linkedRule.blueprintConfig.categories[cat];
          targetByCat[cat] = { count: cfg.count, passingGrade: cfg.passingGrade };
        }
      } else {
        targetByCat.TWK = { count: 30, passingGrade: 65 };
        targetByCat.TIU = { count: 35, passingGrade: 80 };
        targetByCat.TKP = { count: 45, passingGrade: 166 };
      }

      const pkgQuestionRows = await db
        .select({
          id: questions.id,
          questionGroupId: questions.questionGroupId,
          category: questions.category,
          subTopicId: questions.subTopicId,
          shuffleOptions: questions.shuffleOptions,
          questionOrder: tryoutPackageQuestions.questionOrder,
        })
        .from(tryoutPackageQuestions)
        .innerJoin(questions, eq(tryoutPackageQuestions.questionId, questions.id))
        .where(eq(tryoutPackageQuestions.packageId, pkg.id))
        .orderBy(asc(tryoutPackageQuestions.questionOrder));

      if (pkgQuestionRows.length === 0) {
        throw new AppError(
          400,
          ERROR_CODES.INSUFFICIENT_QUESTIONS,
          'Paket tryout ini belum memiliki soal aktif.',
        );
      }

      for (const row of pkgQuestionRows) {
        shuffleMap.set(row.id, row.shuffleOptions);
        orderedSelected.push({
          id: row.id,
          questionGroupId: row.questionGroupId,
          category: row.category,
          subTopicId: row.subTopicId,
        });
      }
    } else {
      if (input.mode === 'mini_tryout' || input.mode === 'full_cat') {
        const ruleQuery = input.examRuleId
          ? await db
              .select()
              .from(examRules)
              .where(and(eq(examRules.id, input.examRuleId), eq(examRules.mode, input.mode)))
              .limit(1)
          : input.editionCode
            ? await db
                .select()
                .from(examRules)
                .where(
                  and(
                    eq(examRules.mode, input.mode),
                    eq(examRules.editionCode, input.editionCode),
                    eq(examRules.isActive, true),
                  ),
                )
                .limit(1)
            : await db
                .select()
                .from(examRules)
                .where(and(eq(examRules.mode, input.mode), eq(examRules.isActive, true)))
                .orderBy(desc(examRules.editionCode))
                .limit(1);

        const rule = ruleQuery[0];
        if (!rule) {
          throw new AppError(
            404,
            ERROR_CODES.NOT_FOUND,
            `Aturan ujian aktif untuk mode "${input.mode}"${input.editionCode ? ` edisi "${input.editionCode}"` : ''} belum dikonfigurasi.`,
          );
        }

        examRuleId = rule.id;
        ruleName = rule.name;
        effectivePeriod = rule.effectivePeriod;
        resolvedEditionCode = rule.editionCode;
        resolvedEditionLabel = rule.editionLabel;
        durationMinutes = rule.durationMinutes;

        for (const cat of CATEGORIES) {
          const cfg = rule.blueprintConfig.categories[cat];
          targetByCat[cat] = { count: cfg.count, passingGrade: cfg.passingGrade };

          for (const [code, count] of Object.entries(cfg.subTopics)) {
            const st = subTopicByCode.get(code);
            if (st && count > 0) {
              quotas.push({
                category: cat,
                subTopicId: st.id,
                subTopicCode: st.code,
                count,
              });
            }
          }
        }
      } else {
        // Drill mode — answer keys & explanations remain strictly locked until submit
        instantFeedback = false;
        durationMinutes = input.durationMinutes ?? 20;
        const requestedTotal = input.questionCount ?? 10;
        if (input.editionCode && input.editionCode.toUpperCase() !== 'ALL') {
          resolvedEditionCode = input.editionCode.trim();
          resolvedEditionLabel = `CPNS ${resolvedEditionCode}`;
        }

        let chosenSubTopics = allSubTopics;
        if (input.subTopicIds && input.subTopicIds.length > 0) {
          chosenSubTopics = input.subTopicIds
            .map((id) => subTopicById.get(id))
            .filter((s): s is typeof subTopics.$inferSelect => Boolean(s));
        } else if (input.category) {
          chosenSubTopics = allSubTopics.filter((s) => s.category === input.category);
        }

        if (chosenSubTopics.length === 0) {
          throw new AppError(
            400,
            ERROR_CODES.VALIDATION_ERROR,
            'Pilih minimal satu kategori atau materi untuk memulai latihan.',
          );
        }

        const editionSuffix = resolvedEditionLabel ? ` (${resolvedEditionLabel})` : '';
        ruleName =
          chosenSubTopics.length === 1
            ? `Latihan ${chosenSubTopics[0]!.category} — ${chosenSubTopics[0]!.name}${editionSuffix}`
            : input.category
              ? `Latihan ${input.category}${editionSuffix}`
              : `Latihan Soal SKD${editionSuffix}`;

        // Distribute requestedTotal evenly across chosen sub-topics
        const baseQuota = Math.floor(requestedTotal / chosenSubTopics.length);
        let remainder = requestedTotal % chosenSubTopics.length;

        for (const st of chosenSubTopics) {
          const extra = remainder > 0 ? 1 : 0;
          if (remainder > 0) remainder--;
          const count = baseQuota + extra;
          if (count > 0) {
            quotas.push({
              category: st.category,
              subTopicId: st.id,
              subTopicCode: st.code,
              count,
            });
            targetByCat[st.category].count += count;
          }
        }
      }

      const neededSubTopicIds = [...new Set(quotas.map((q) => q.subTopicId))];
      if (neededSubTopicIds.length === 0) {
        throw new AppError(
          400,
          ERROR_CODES.INSUFFICIENT_QUESTIONS,
          'Konfigurasi sub-topik tidak memiliki kuota soal.',
        );
      }

      // Scalable indexed lookup using idx_questions_sampling + idx_questions_applicable_editions (GIN)
      const candidateConditions = [
        inArray(questions.subTopicId, neededSubTopicIds),
        eq(questions.status, 'published'),
        isNull(questions.deletedAt),
      ];
      if (resolvedEditionCode) {
        candidateConditions.push(
          sql`${questions.applicableEditions} @> ARRAY[${resolvedEditionCode}]::text[]`,
        );
      }

      const candidateRows = await db
        .select({
          id: questions.id,
          questionGroupId: questions.questionGroupId,
          category: questions.category,
          subTopicId: questions.subTopicId,
          shuffleOptions: questions.shuffleOptions,
        })
        .from(questions)
        .where(and(...candidateConditions));

      const candidatesBySubTopic = new Map<string, CandidateQuestion[]>();
      for (const row of candidateRows) {
        shuffleMap.set(row.id, row.shuffleOptions);
        const list = candidatesBySubTopic.get(row.subTopicId) ?? [];
        list.push({
          id: row.id,
          questionGroupId: row.questionGroupId,
          category: row.category,
          subTopicId: row.subTopicId,
        });
        candidatesBySubTopic.set(row.subTopicId, list);
      }

      const userHistory = actor.user ? await loadUserHistoryMap(actor.user.id) : undefined;

      const { selected } = sampleStratifiedQuestions({
        quotas,
        candidatesBySubTopic,
        userHistory,
        rng,
      });

      // For Drill mode with multiple sub-topics: if some sub-topics fell short, top up from remaining candidates in chosen sub-topics
      if (input.mode === 'drill') {
        const requestedTotal = input.questionCount ?? 10;
        if (selected.length < requestedTotal) {
          const usedGroups = new Set(selected.map((s) => s.questionGroupId));
          const extraQuota: SubTopicQuota[] = neededSubTopicIds.map((stId) => {
            const st = subTopicById.get(stId)!;
            return {
              category: st.category,
              subTopicId: st.id,
              subTopicCode: st.code,
              count: requestedTotal - selected.length,
            };
          });
          const remainingPool = new Map<string, CandidateQuestion[]>();
          for (const [stId, list] of candidatesBySubTopic.entries()) {
            remainingPool.set(
              stId,
              list.filter((c) => !usedGroups.has(c.questionGroupId)),
            );
          }
          const topUp = sampleStratifiedQuestions({
            quotas: extraQuota,
            candidatesBySubTopic: remainingPool,
            userHistory,
            rng,
          });
          for (const c of topUp.selected) {
            if (selected.length >= requestedTotal) break;
            if (!usedGroups.has(c.questionGroupId)) {
              usedGroups.add(c.questionGroupId);
              selected.push(c);
            }
          }
        }
      }

      if (selected.length === 0) {
        throw new AppError(
          400,
          ERROR_CODES.INSUFFICIENT_QUESTIONS,
          'Belum ada soal aktif yang cocok dengan pilihan kategori atau materi Anda.',
        );
      }

      // Enforce official CAT BKN category block order (TWK -> TIU -> TKP) with shuffled sub-topics inside each block
      orderedSelected = orderQuestionsByCategoryBlocks(selected, rng);
    }

    // Fetch options ONLY for selected question IDs
    const selectedIds = orderedSelected.map((s) => s.id);
    const optionRows = await db
      .select({
        id: questionOptions.id,
        questionId: questionOptions.questionId,
        displayOrder: questionOptions.displayOrder,
      })
      .from(questionOptions)
      .where(inArray(questionOptions.questionId, selectedIds))
      .orderBy(asc(questionOptions.displayOrder));

    const optionsByQuestion = new Map<string, Array<{ id: string; displayOrder: number }>>();
    for (const opt of optionRows) {
      const arr = optionsByQuestion.get(opt.questionId) ?? [];
      arr.push({ id: opt.id, displayOrder: opt.displayOrder });
      optionsByQuestion.set(opt.questionId, arr);
    }

    const actualByCat: Record<Category, number> = { TWK: 0, TIU: 0, TKP: 0 };
    for (const s of orderedSelected) {
      actualByCat[s.category]++;
    }

    const ruleSnapshot: RuleSnapshot = {
      ruleId: examRuleId,
      ruleName,
      mode: input.mode,
      editionCode: resolvedEditionCode,
      editionLabel: resolvedEditionLabel,
      tryoutPackageId,
      tryoutPackageCode,
      tryoutPackageTitle,
      effectivePeriod,
      durationMinutes,
      targetTotalQuestions:
        targetByCat.TWK.count + targetByCat.TIU.count + targetByCat.TKP.count,
      actualTotalQuestions: orderedSelected.length,
      categories: {
        TWK: {
          targetCount: targetByCat.TWK.count,
          actualCount: actualByCat.TWK,
          passingGrade: targetByCat.TWK.passingGrade,
          maxScore: actualByCat.TWK * 5,
        },
        TIU: {
          targetCount: targetByCat.TIU.count,
          actualCount: actualByCat.TIU,
          passingGrade: targetByCat.TIU.passingGrade,
          maxScore: actualByCat.TIU * 5,
        },
        TKP: {
          targetCount: targetByCat.TKP.count,
          actualCount: actualByCat.TKP,
          passingGrade: targetByCat.TKP.passingGrade,
          maxScore: actualByCat.TKP * 5,
        },
      },
    };

    const startedAt = getNow();
    const durationSeconds = durationMinutes * 60;
    const expiresAt = computeExpiresAt(startedAt, durationSeconds);

    const createdSession = await db.transaction(async (tx) => {
      const [sessionRow] = await tx
        .insert(examSessions)
        .values({
          userId: actor.user?.id ?? null,
          guestTokenHash: actor.user ? null : actor.guestTokenHash,
          examRuleId,
          tryoutPackageId,
          mode: input.mode,
          instantFeedback,
          status: 'in_progress',
          ruleSnapshot,
          totalQuestions: orderedSelected.length,
          durationSeconds,
          startedAt,
          expiresAt,
        })
        .returning();

      if (!sessionRow) {
        throw new AppError(500, ERROR_CODES.VALIDATION_ERROR, 'Gagal membuat sesi ujian.');
      }

      const itemValues = orderedSelected.map((q, idx) => {
        const qOpts = optionsByQuestion.get(q.id) ?? [];
        const shuffle = shuffleMap.get(q.id) ?? true;
        const optionOrder = buildOptionOrder(qOpts, shuffle, rng);

        return {
          sessionId: sessionRow.id,
          questionId: q.id,
          questionGroupId: q.questionGroupId,
          category: q.category,
          subTopicId: q.subTopicId,
          questionOrder: idx + 1,
          optionOrder,
        };
      });

      await tx.insert(examSessionItems).values(itemValues);

      return sessionRow;
    });

    return {
      sessionId: createdSession.id,
      mode: createdSession.mode,
      status: createdSession.status,
      startedAt: createdSession.startedAt.toISOString(),
      expiresAt: createdSession.expiresAt.toISOString(),
      totalQuestions: createdSession.totalQuestions,
    };
  }

  /**
   * Atomically finalizes an exam session using SELECT ... FOR UPDATE.
   * Idempotent: repeated calls return the existing finalized result without double-counting.
   */
  async function finalizeSession(
    sessionId: string,
    reason: 'submitted' | 'auto_submitted',
    now = getNow(),
  ) {
    return db.transaction(async (tx) => {
      const lockedRows = await tx
        .select()
        .from(examSessions)
        .where(eq(examSessions.id, sessionId))
        .for('update');

      const session = lockedRows[0];
      if (!session) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Sesi ujian tidak ditemukan.');
      }

      if (session.status !== 'in_progress') {
        return session;
      }

      const items = await tx
        .select()
        .from(examSessionItems)
        .where(eq(examSessionItems.sessionId, sessionId))
        .orderBy(asc(examSessionItems.questionOrder));

      const selectedOptIds = items
        .map((it) => it.selectedOptionId)
        .filter((id): id is string => Boolean(id));

      const weightByOptionId = new Map<string, number>();
      if (selectedOptIds.length > 0) {
        const optRows = await tx
          .select({
            id: questionOptions.id,
            scoreWeight: questionOptions.scoreWeight,
          })
          .from(questionOptions)
          .where(inArray(questionOptions.id, selectedOptIds));
        for (const o of optRows) {
          weightByOptionId.set(o.id, o.scoreWeight);
        }
      }

      const computed = calculateSessionScore(
        items.map((it) => ({
          id: it.id,
          category: it.category,
          selectedOptionId: it.selectedOptionId,
          selectedOptionWeight: it.selectedOptionId
            ? (weightByOptionId.get(it.selectedOptionId) ?? 0)
            : null,
          isDoubtful: it.isDoubtful,
          timeSpentSeconds: it.timeSpentSeconds,
        })),
        session.ruleSnapshot,
      );

      // Batch persist per-item awardedScore in a single SQL statement (replaces up to 110 round-trips)
      if (computed.itemScores.length > 0) {
        const valueTuples = computed.itemScores.map(
          (sc) => sql`(${sc.id}::uuid, ${sc.awardedScore}::smallint)`,
        );
        await tx.execute(sql`
          UPDATE exam_session_items AS esi
          SET awarded_score = v.awarded_score,
              updated_at = ${now}
          FROM (VALUES ${sql.join(valueTuples, sql`, `)}) AS v(id, awarded_score)
          WHERE esi.id = v.id
        `);
      }

      // Batch upsert user_question_history in a single SQL statement (deduplicated per questionGroupId)
      if (session.userId && items.length > 0) {
        const awardedById = new Map(computed.itemScores.map((s) => [s.id, s.awardedScore]));
        const historyByGroup = new Map<
          string,
          {
            userId: string;
            questionGroupId: string;
            subTopicId: string;
            timesSeen: number;
            lastScore: number;
            isWeak: boolean;
            lastSeenAt: Date;
          }
        >();

        for (const it of items) {
          const score = awardedById.get(it.id) ?? 0;
          const isWeak = isWeakItemScore(it.category, score);
          historyByGroup.set(it.questionGroupId, {
            userId: session.userId,
            questionGroupId: it.questionGroupId,
            subTopicId: it.subTopicId,
            timesSeen: 1,
            lastScore: score,
            isWeak,
            lastSeenAt: now,
          });
        }

        const historyRows = [...historyByGroup.values()];
        if (historyRows.length > 0) {
          await tx
            .insert(userQuestionHistory)
            .values(historyRows)
            .onConflictDoUpdate({
              target: [userQuestionHistory.userId, userQuestionHistory.questionGroupId],
              set: {
                timesSeen: sql`${userQuestionHistory.timesSeen} + 1`,
                lastScore: sql`excluded.last_score`,
                isWeak: sql`excluded.is_weak`,
                lastSeenAt: sql`excluded.last_seen_at`,
              },
            });
        }
      }

      const [updated] = await tx
        .update(examSessions)
        .set({
          status: reason,
          submittedAt: now,
          scoreTwk: computed.scoreTwk,
          scoreTiu: computed.scoreTiu,
          scoreTkp: computed.scoreTkp,
          scoreTotal: computed.scoreTotal,
          passedTwk: computed.passedTwk,
          passedTiu: computed.passedTiu,
          passedTkp: computed.passedTkp,
          passedOverall: computed.passedOverall,
          metricsSnapshot: computed.metricsSnapshot,
          updatedAt: now,
        })
        .where(eq(examSessions.id, sessionId))
        .returning();

      return updated ?? session;
    });
  }

  /**
   * Returns active CAT session state with STRICT Zero Answer Leakage.
   * Auto-finalizes if server time is past expiresAt + grace.
   */
  async function getSessionForCat(sessionId: string, actor: RequestActor) {
    const now = getNow();
    const [existing] = await db
      .select()
      .from(examSessions)
      .where(eq(examSessions.id, sessionId))
      .limit(1);

    if (!existing) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Sesi ujian tidak ditemukan.');
    }
    assertOwnership(existing, actor);

    let session = existing;
    if (
      session.status === 'in_progress' &&
      isExpiredPastGrace(now, session.expiresAt, graceSeconds)
    ) {
      session = await finalizeSession(session.id, 'auto_submitted', now);
    }

    const items = await db
      .select({
        item: examSessionItems,
        question: {
          id: questions.id,
          stem: questions.stem,
          imageUrl: questions.imageUrl,
          imageAlt: questions.imageAlt,
        },
        subTopicName: subTopics.name,
        subTopicCode: subTopics.code,
      })
      .from(examSessionItems)
      .innerJoin(questions, eq(examSessionItems.questionId, questions.id))
      .innerJoin(subTopics, eq(examSessionItems.subTopicId, subTopics.id))
      .where(eq(examSessionItems.sessionId, session.id))
      .orderBy(asc(examSessionItems.questionOrder));

    const qIds = items.map((r) => r.question.id);
    const optRows =
      qIds.length > 0
        ? await db
            .select({
              id: questionOptions.id,
              questionId: questionOptions.questionId,
              optionText: questionOptions.optionText,
              imageUrl: questionOptions.imageUrl,
            })
            .from(questionOptions)
            .where(inArray(questionOptions.questionId, qIds))
        : [];

    const optById = new Map(optRows.map((o) => [o.id, o]));

    // STRICT Zero Answer Leakage across ALL modes (full_cat, mini_tryout, drill):
    // Answer keys, scoreWeight, explanation, and rationale are NEVER exposed while in_progress.
    const safeItems = items.map(({ item, question, subTopicName, subTopicCode }) => {
      const orderedOptions = item.optionOrder.map((optId, idx) => {
        const opt = optById.get(optId);
        return {
          id: optId,
          displayLabel: CANONICAL_LABELS[idx] ?? 'A',
          optionText: opt?.optionText ?? '',
          imageUrl: opt?.imageUrl ?? null,
        };
      });

      return {
        id: item.id,
        questionOrder: item.questionOrder,
        category: item.category,
        subTopicId: item.subTopicId,
        subTopicCode,
        subTopicName,
        stem: question.stem,
        imageUrl: question.imageUrl,
        imageAlt: question.imageAlt,
        options: orderedOptions,
        selectedOptionId: item.selectedOptionId,
        isDoubtful: item.isDoubtful,
        timeSpentSeconds: item.timeSpentSeconds,
        clientSeq: item.clientSeq,
        isRevealed: false,
      };
    });

    return {
      id: session.id,
      mode: session.mode,
      instantFeedback: false,
      status: session.status,
      ruleSnapshot: {
        ...session.ruleSnapshot,
        ruleName: normalizeSessionRuleName(session.ruleSnapshot.ruleName),
      },
      totalQuestions: session.totalQuestions,
      durationSeconds: session.durationSeconds,
      startedAt: session.startedAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
      submittedAt: session.submittedAt?.toISOString() ?? null,
      serverNow: now.toISOString(),
      remainingSeconds:
        session.status === 'in_progress' ? computeRemainingSeconds(now, session.expiresAt) : 0,
      networkGraceSeconds: graceSeconds,
      items: safeItems,
    };
  }

  async function saveAnswersBatch(
    sessionId: string,
    actor: RequestActor,
    updates: Array<{
      itemId: string;
      selectedOptionId?: string | null;
      isDoubtful?: boolean;
      timeSpentSeconds?: number;
      clientSeq: number;
    }>,
  ) {
    const now = getNow();
    const [session] = await db
      .select()
      .from(examSessions)
      .where(eq(examSessions.id, sessionId))
      .limit(1);

    if (!session) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Sesi ujian tidak ditemukan.');
    }
    assertOwnership(session, actor);

    if (session.status !== 'in_progress') {
      throw new AppError(
        409,
        ERROR_CODES.SESSION_ALREADY_SUBMITTED,
        'Sesi ujian sudah ditutup dan tidak dapat diubah.',
      );
    }

    if (!isWithinSaveWindow(now, session.expiresAt, graceSeconds)) {
      const finalized = await finalizeSession(session.id, 'auto_submitted', now);
      throw new AppError(
        409,
        ERROR_CODES.SESSION_EXPIRED,
        'Waktu ujian telah habis. Sesi ditutup otomatis dan jawaban terakhir Anda telah dinilai.',
        {
          sessionId: finalized.id,
          status: finalized.status,
          scoreTotal: finalized.scoreTotal,
        },
      );
    }

    const itemIds = [...new Set(updates.map((u) => u.itemId))];
    const existingItems = await db
      .select()
      .from(examSessionItems)
      .where(
        and(eq(examSessionItems.sessionId, session.id), inArray(examSessionItems.id, itemIds)),
      );
    const existingById = new Map(existingItems.map((it) => [it.id, it]));

    const syncedItemIds: string[] = [];
    const skippedStaleItemIds: string[] = [];

    await db.transaction(async (tx) => {
      for (const upd of updates) {
        const current = existingById.get(upd.itemId);
        if (!current) {
          throw new AppError(
            400,
            ERROR_CODES.VALIDATION_ERROR,
            `Item soal ${upd.itemId} tidak termasuk dalam sesi ini.`,
          );
        }

        // Prevent stale out-of-order network payloads from overwriting newer state
        if (upd.clientSeq < current.clientSeq) {
          skippedStaleItemIds.push(upd.itemId);
          continue;
        }

        // If drill item already revealed/locked, do not change answer
        if (current.isRevealed) {
          skippedStaleItemIds.push(upd.itemId);
          continue;
        }

        let nextSelectedOptionId = current.selectedOptionId;
        if (upd.selectedOptionId !== undefined) {
          if (
            upd.selectedOptionId !== null &&
            !current.optionOrder.includes(upd.selectedOptionId)
          ) {
            throw new AppError(
              400,
              ERROR_CODES.VALIDATION_ERROR,
              'Pilihan jawaban tidak valid untuk soal ini.',
            );
          }
          nextSelectedOptionId = upd.selectedOptionId;
        }

        const nextDoubtful = upd.isDoubtful !== undefined ? upd.isDoubtful : current.isDoubtful;
        const nextTimeSpent =
          upd.timeSpentSeconds !== undefined
            ? Math.max(current.timeSpentSeconds, upd.timeSpentSeconds)
            : current.timeSpentSeconds;

        // Skip redundant DB writes when payload matches already-persisted state
        if (
          nextSelectedOptionId === current.selectedOptionId &&
          nextDoubtful === current.isDoubtful &&
          nextTimeSpent === current.timeSpentSeconds &&
          upd.clientSeq === current.clientSeq
        ) {
          syncedItemIds.push(current.id);
          continue;
        }

        await tx
          .update(examSessionItems)
          .set({
            selectedOptionId: nextSelectedOptionId,
            isDoubtful: nextDoubtful,
            timeSpentSeconds: nextTimeSpent,
            clientSeq: upd.clientSeq,
            answeredAt: nextSelectedOptionId ? now : current.answeredAt,
            updatedAt: now,
          })
          .where(eq(examSessionItems.id, current.id));

        syncedItemIds.push(current.id);
      }
    });

    return {
      serverNow: now.toISOString(),
      remainingSeconds: computeRemainingSeconds(now, session.expiresAt),
      syncedItemIds,
      skippedStaleItemIds,
    };
  }

  async function checkDrillItem(
    _sessionId: string,
    _itemId: string,
    _actor: RequestActor,
    _payload: { selectedOptionId: string; timeSpentSeconds?: number },
  ) {
    throw new AppError(
      403,
      ERROR_CODES.REVIEW_LOCKED,
      'Jawaban dan pembahasan hanya tersedia setelah ujian dikumpulkan.',
    );
  }

  async function submitSession(sessionId: string, actor: RequestActor) {
    const now = getNow();
    const [existing] = await db
      .select()
      .from(examSessions)
      .where(eq(examSessions.id, sessionId))
      .limit(1);

    if (!existing) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Sesi ujian tidak ditemukan.');
    }
    assertOwnership(existing, actor);

    if (existing.status !== 'in_progress') {
      return formatSessionResult(existing);
    }

    const pastHardExpiry = isPastHardExpiry(now, existing.expiresAt);
    if (!pastHardExpiry) {
      const [unansweredRow] = await db
        .select({ value: count() })
        .from(examSessionItems)
        .where(
          and(
            eq(examSessionItems.sessionId, existing.id),
            isNull(examSessionItems.selectedOptionId),
          ),
        );
      const unansweredCount = unansweredRow?.value ?? 0;

      if (unansweredCount > 0) {
        throw new AppError(
          409,
          ERROR_CODES.SUBMIT_NOT_READY,
          `Masih ada ${unansweredCount} soal kosong. Lengkapi semua soal untuk mengumpulkan ujian.`,
          {
            unansweredCount,
          },
        );
      }
    }

    const reason = pastHardExpiry ? 'auto_submitted' : 'submitted';

    const finalized = await finalizeSession(sessionId, reason, now);
    return formatSessionResult(finalized);
  }

  function formatSessionResult(session: typeof examSessions.$inferSelect) {
    const snap = {
      ...session.ruleSnapshot,
      ruleName: normalizeSessionRuleName(session.ruleSnapshot.ruleName),
    };
    const maxTotal =
      snap.categories.TWK.maxScore +
      snap.categories.TIU.maxScore +
      snap.categories.TKP.maxScore;

    return {
      id: session.id,
      mode: session.mode,
      status: session.status,
      startedAt: session.startedAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
      submittedAt: session.submittedAt?.toISOString() ?? null,
      ruleSnapshot: snap,
      scores: {
        total: session.scoreTotal ?? 0,
        maxTotal,
        twk: {
          score: session.scoreTwk ?? 0,
          maxScore: snap.categories.TWK.maxScore,
          passingGrade: snap.categories.TWK.passingGrade,
          passed: session.passedTwk,
          questionCount: snap.categories.TWK.actualCount,
        },
        tiu: {
          score: session.scoreTiu ?? 0,
          maxScore: snap.categories.TIU.maxScore,
          passingGrade: snap.categories.TIU.passingGrade,
          passed: session.passedTiu,
          questionCount: snap.categories.TIU.actualCount,
        },
        tkp: {
          score: session.scoreTkp ?? 0,
          maxScore: snap.categories.TKP.maxScore,
          passingGrade: snap.categories.TKP.passingGrade,
          passed: session.passedTkp,
          questionCount: snap.categories.TKP.actualCount,
        },
        passedOverall: session.passedOverall,
      },
      metrics: session.metricsSnapshot,
    };
  }

  async function getSessionResult(sessionId: string, actor: RequestActor) {
    const now = getNow();
    const [existing] = await db
      .select()
      .from(examSessions)
      .where(eq(examSessions.id, sessionId))
      .limit(1);

    if (!existing) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Sesi ujian tidak ditemukan.');
    }
    assertOwnership(existing, actor);

    let session = existing;
    if (session.status === 'in_progress') {
      if (isExpiredPastGrace(now, session.expiresAt, graceSeconds)) {
        session = await finalizeSession(session.id, 'auto_submitted', now);
      } else {
        throw new AppError(
          403,
          ERROR_CODES.REVIEW_LOCKED,
          'Hasil ujian baru dapat dilihat setelah ujian dikumpulkan.',
        );
      }
    }

    return formatSessionResult(session);
  }

  async function getSessionReview(
    sessionId: string,
    actor: RequestActor,
    filters: { filter?: string; category?: Category } = {},
  ) {
    const now = getNow();
    const [existing] = await db
      .select()
      .from(examSessions)
      .where(eq(examSessions.id, sessionId))
      .limit(1);

    if (!existing) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Sesi ujian tidak ditemukan.');
    }
    assertOwnership(existing, actor);

    let session = existing;
    if (session.status === 'in_progress') {
      if (isExpiredPastGrace(now, session.expiresAt, graceSeconds)) {
        session = await finalizeSession(session.id, 'auto_submitted', now);
      } else {
        throw new AppError(
          403,
          ERROR_CODES.REVIEW_LOCKED,
          'Jawaban dan pembahasan terkunci sampai ujian selesai dikumpulkan.',
        );
      }
    }

    const rows = await db
      .select({
        item: examSessionItems,
        question: questions,
        subTopicName: subTopics.name,
        subTopicCode: subTopics.code,
      })
      .from(examSessionItems)
      .innerJoin(questions, eq(examSessionItems.questionId, questions.id))
      .innerJoin(subTopics, eq(examSessionItems.subTopicId, subTopics.id))
      .where(eq(examSessionItems.sessionId, session.id))
      .orderBy(asc(examSessionItems.questionOrder));

    const qIds = rows.map((r) => r.question.id);
    const optRows =
      qIds.length > 0
        ? await db
            .select()
            .from(questionOptions)
            .where(inArray(questionOptions.questionId, qIds))
        : [];
    const optById = new Map(optRows.map((o) => [o.id, o]));

    const allReviewItems = rows.map(({ item, question, subTopicName, subTopicCode }) => {
      const orderedOptions = item.optionOrder.map((optId, idx) => {
        const opt = optById.get(optId);
        return {
          id: optId,
          displayLabel: CANONICAL_LABELS[idx] ?? 'A',
          canonicalLabel: opt?.canonicalLabel ?? 'A',
          optionText: opt?.optionText ?? '',
          imageUrl: opt?.imageUrl ?? null,
          scoreWeight: opt?.scoreWeight ?? 0,
          rationale: opt?.rationale ?? null,
        };
      });

      const bestOption = orderedOptions.find((o) => o.scoreWeight === 5) ?? null;
      const selectedOption = item.selectedOptionId
        ? orderedOptions.find((o) => o.id === item.selectedOptionId) ?? null
        : null;

      const awardedScore = item.awardedScore ?? 0;
      const isEmpty = !item.selectedOptionId;
      const isWrong =
        !isEmpty &&
        (item.category === 'TKP' ? awardedScore < 5 : awardedScore === 0);

      return {
        id: item.id,
        questionId: question.id,
        questionVersion: question.version,
        questionOrder: item.questionOrder,
        category: item.category,
        subTopicId: item.subTopicId,
        subTopicCode,
        subTopicName,
        stem: question.stem,
        imageUrl: question.imageUrl,
        imageAlt: question.imageAlt,
        explanation: question.explanation,
        selectedOptionId: item.selectedOptionId,
        selectedDisplayLabel: selectedOption?.displayLabel ?? null,
        bestOptionId: bestOption?.id ?? null,
        bestDisplayLabel: bestOption?.displayLabel ?? null,
        awardedScore,
        isDoubtful: item.isDoubtful,
        isEmpty,
        isWrong,
        timeSpentSeconds: item.timeSpentSeconds,
        options: orderedOptions,
      };
    });

    const filtered = allReviewItems.filter((it) => {
      if (filters.category && it.category !== filters.category) return false;
      if (filters.filter === 'wrong') return it.isWrong;
      if (filters.filter === 'empty') return it.isEmpty;
      if (filters.filter === 'doubtful') return it.isDoubtful;
      return true;
    });

    return {
      session: formatSessionResult(session),
      counts: {
        all: allReviewItems.length,
        wrong: allReviewItems.filter((i) => i.isWrong).length,
        empty: allReviewItems.filter((i) => i.isEmpty).length,
        doubtful: allReviewItems.filter((i) => i.isDoubtful).length,
      },
      items: filtered,
    };
  }

  return {
    createSession,
    finalizeSession,
    getSessionForCat,
    saveAnswersBatch,
    checkDrillItem,
    submitSession,
    getSessionResult,
    getSessionReview,
  };
}
