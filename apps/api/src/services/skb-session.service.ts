import { and, asc, count, desc, eq, inArray } from 'drizzle-orm';
import {
  ERROR_CODES,
  prepareSkbQuizQuestion,
  SKB_DURATION_SETTING_NOTE,
  type SkbAgencyId,
  type SkbSnapshotQuestion,
  type SkbTryoutCatalog,
  type SkbTryoutPackageDefinition,
} from '@skd/shared';
import { env } from '../config/env';
import type { AppDatabase } from '../db/index';
import { skbExamSessionAnswers, skbExamSessions } from '../db/schema';
import {
  computeExpiresAt,
  computeRemainingSeconds,
  isExpiredPastGrace,
  isWithinSaveWindow,
} from '../domain/timer';
import { AppError } from '../utils/errors';
import type { RequestActor } from './auth.service';

export interface SkbSessionServiceOptions {
  clock?: () => Date;
  networkGraceSeconds?: number;
  seedGenerator?: () => number;
  catalog: SkbTryoutCatalog;
}

export interface SkbCreateSessionInput {
  agencyId: SkbAgencyId;
  positionId: string;
  packageCode?: string;
}

export interface SkbSaveAnswerItemInput {
  questionId: string;
  selectedOriginalIndex?: number | null;
  isDoubtful?: boolean;
  clientSeq: number;
}

export interface SkbImportLegacyInput {
  agencyId: SkbAgencyId;
  positionId: string;
  packageCode?: string;
  answers: Record<string, number>;
  doubtful: string[];
  index: number;
  deadline?: number;
  submitted: boolean;
}

export function createSkbSessionService(db: AppDatabase, opts: SkbSessionServiceOptions) {
  const getNow = opts.clock ?? (() => new Date());
  const graceSeconds = opts.networkGraceSeconds ?? env.NETWORK_GRACE_SECONDS;
  const nextSeed = opts.seedGenerator ?? (() => Math.floor(Math.random() * 1_000_000) + 1);
  const catalog = opts.catalog;

  function requireUser(actor: RequestActor): NonNullable<RequestActor['user']> {
    if (!actor.user) {
      throw new AppError(
        401,
        ERROR_CODES.UNAUTHORIZED,
        'Simulasi SKB memerlukan login agar sesi, timer server, dan riwayat tersimpan di akun Anda.',
      );
    }
    return actor.user;
  }

  function assertOwner(
    session: typeof skbExamSessions.$inferSelect,
    actor: RequestActor,
  ): NonNullable<RequestActor['user']> {
    const user = requireUser(actor);
    if (session.userId !== user.id) {
      throw new AppError(
        403,
        ERROR_CODES.FORBIDDEN,
        'Anda tidak memiliki akses ke sesi simulasi SKB ini.',
      );
    }
    return user;
  }

  function buildSnapshotFromPackage(
    pkg: SkbTryoutPackageDefinition,
    shuffleSeed: number,
    shuffleOptions = true,
  ): SkbSnapshotQuestion[] {
    return pkg.questions.map((q, idx) => {
      const prepared = prepareSkbQuizQuestion(q, {
        shuffle: shuffleOptions,
        seed: shuffleSeed + idx * 31,
      });

      return {
        id: q.id,
        questionOrder: idx + 1,
        moduleId: q.moduleId,
        moduleTitle: q.moduleTitle,
        syllabusGroup: q.syllabusGroup,
        stem: q.stem,
        options: prepared.displayOptions.map((opt) => ({
          originalIndex: opt.originalIndex,
          displayLabel: opt.displayLabel,
          text: opt.text,
        })),
        correctOriginalIndex: q.correctOriginalIndex,
        correctDisplayLabel: prepared.correctDisplayLabel,
        explanation: q.explanation,
        origin: 'original_practice',
      };
    });
  }

  function formatSessionSummary(session: typeof skbExamSessions.$inferSelect) {
    return {
      sessionId: session.id,
      agencyId: session.agencyId,
      agencyName: session.agencyName,
      positionId: session.positionId,
      positionLabel: session.positionLabel,
      packageCode: session.packageCode,
      packageNumber: session.packageNumber,
      packageTitle: session.packageTitle,
      status: session.status,
      totalQuestions: session.totalQuestions,
      durationSeconds: session.durationSeconds,
      durationNote: session.durationNote,
      sourceBanner: session.sourceBanner,
      catalogVersion: session.catalogVersion,
      startedAt: session.startedAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
      submittedAt: session.submittedAt?.toISOString() ?? null,
      correctCount: session.correctCount,
      wrongCount: session.wrongCount,
      emptyCount: session.emptyCount,
      scorePercent: session.scorePercent,
      scoreLabel: 'Skor Latihan',
    };
  }

  /**
   * Atomically finalizes an SKB simulation session using SELECT ... FOR UPDATE.
   * Idempotent: repeated calls or concurrent submits return the exact finalized result.
   */
  async function finalizeSession(
    sessionId: string,
    reason: 'submitted' | 'auto_submitted',
    now = getNow(),
  ) {
    return db.transaction(async (tx) => {
      const lockedRows = await tx
        .select()
        .from(skbExamSessions)
        .where(eq(skbExamSessions.id, sessionId))
        .for('update');

      const session = lockedRows[0];
      if (!session) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Sesi simulasi SKB tidak ditemukan.');
      }

      if (session.status !== 'in_progress') {
        return session;
      }

      const answerRows = await tx
        .select()
        .from(skbExamSessionAnswers)
        .where(eq(skbExamSessionAnswers.sessionId, session.id));

      const answerByQId = new Map(answerRows.map((a) => [a.questionId, a]));

      let correctCount = 0;
      let wrongCount = 0;
      let emptyCount = 0;

      for (const q of session.questionsSnapshot) {
        const ans = answerByQId.get(q.id);
        if (ans === undefined || ans.selectedOriginalIndex === null) {
          emptyCount++;
        } else if (ans.selectedOriginalIndex === q.correctOriginalIndex) {
          correctCount++;
        } else {
          wrongCount++;
        }
      }

      const total = session.questionsSnapshot.length;
      const scorePercent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

      const [updated] = await tx
        .update(skbExamSessions)
        .set({
          status: reason,
          submittedAt: now,
          correctCount,
          wrongCount,
          emptyCount,
          scorePercent,
          updatedAt: now,
        })
        .where(eq(skbExamSessions.id, session.id))
        .returning();

      return updated ?? session;
    });
  }

  async function closeExpiredSessionsForUser(userId: string, now = getNow()): Promise<void> {
    const activeRows = await db
      .select({ id: skbExamSessions.id, expiresAt: skbExamSessions.expiresAt })
      .from(skbExamSessions)
      .where(
        and(eq(skbExamSessions.userId, userId), eq(skbExamSessions.status, 'in_progress')),
      );

    for (const row of activeRows) {
      if (isExpiredPastGrace(now, row.expiresAt, graceSeconds)) {
        try {
          await finalizeSession(row.id, 'auto_submitted', now);
        } catch {
          // Ignore concurrent finalization race
        }
      }
    }
  }

  async function listSkbPackages(actor?: RequestActor) {
    const now = getNow();
    const progressByPkgCode = new Map<
      string,
      {
        activeSessionId: string | null;
        activeExpiresAt: string | null;
        attemptCount: number;
        bestCorrect: number | null;
        bestPercent: number | null;
        lastSessionId: string | null;
        lastStatus: 'in_progress' | 'submitted' | 'auto_submitted' | null;
        lastSubmittedAt: string | null;
      }
    >();

    let activeSessions: Array<{
      sessionId: string;
      agencyId: string;
      agencyName: string;
      positionId: string;
      positionLabel: string;
      packageCode: string;
      packageTitle: string;
      totalQuestions: number;
      expiresAt: string;
      remainingSeconds: number;
    }> = [];

    if (actor?.user) {
      await closeExpiredSessionsForUser(actor.user.id, now);
      const userRows = await db
        .select()
        .from(skbExamSessions)
        .where(eq(skbExamSessions.userId, actor.user.id))
        .orderBy(desc(skbExamSessions.createdAt));

      activeSessions = userRows
        .filter((s) => s.status === 'in_progress')
        .map((s) => ({
          sessionId: s.id,
          agencyId: s.agencyId,
          agencyName: s.agencyName,
          positionId: s.positionId,
          positionLabel: s.positionLabel,
          packageCode: s.packageCode,
          packageTitle: s.packageTitle,
          totalQuestions: s.totalQuestions,
          expiresAt: s.expiresAt.toISOString(),
          remainingSeconds: computeRemainingSeconds(now, s.expiresAt),
        }));

      const byCode = new Map<string, Array<typeof skbExamSessions.$inferSelect>>();
      for (const row of userRows) {
        const list = byCode.get(row.packageCode) ?? [];
        list.push(row);
        byCode.set(row.packageCode, list);
      }

      for (const [code, rows] of byCode.entries()) {
        const active = rows.find((r) => r.status === 'in_progress') ?? null;
        const completed = rows.filter(
          (r) => r.status === 'submitted' || r.status === 'auto_submitted',
        );
        const latestCompleted = completed[0] ?? null;
        const best = completed.reduce<(typeof completed)[number] | null>((acc, cur) => {
          if (!acc) return cur;
          return (cur.correctCount ?? 0) > (acc.correctCount ?? 0) ? cur : acc;
        }, null);

        progressByPkgCode.set(code, {
          activeSessionId: active?.id ?? null,
          activeExpiresAt: active?.expiresAt.toISOString() ?? null,
          attemptCount: completed.length,
          bestCorrect: best?.correctCount ?? null,
          bestPercent: best?.scorePercent ?? null,
          lastSessionId: latestCompleted?.id ?? null,
          lastStatus: rows[0]?.status ?? null,
          lastSubmittedAt: latestCompleted?.submittedAt?.toISOString() ?? null,
        });
      }
    }

    return {
      serverNow: now.toISOString(),
      catalogVersion: catalog.version,
      asOf: catalog.asOf,
      durationNote: SKB_DURATION_SETTING_NOTE,
      activeSessions,
      agencies: catalog.agencies.map((agency) => ({
        id: agency.id,
        shortName: agency.shortName,
        fullName: agency.fullName,
        positions: agency.positions.map((pos) => ({
          id: pos.id,
          positionLabel: pos.positionLabel,
          overview: pos.overview,
          mandatoryStatusBanner: pos.mandatoryStatusBanner,
          asOf: pos.asOf,
          sources: pos.sources,
          packages: pos.packages.map((pkg) => ({
            code: pkg.code,
            packageNumber: pkg.packageNumber,
            title: pkg.title,
            themeLabel: pkg.themeLabel,
            description: pkg.description,
            totalQuestions: pkg.totalQuestions,
            durationMinutes: pkg.durationMinutes,
            durationNote: pkg.durationNote,
            userProgress: actor?.user ? (progressByPkgCode.get(pkg.code) ?? null) : null,
          })),
        })),
      })),
    };
  }

  async function createSession(actor: RequestActor, input: SkbCreateSessionInput) {
    const user = requireUser(actor);
    const pkg = catalog.findPackage(input.agencyId, input.positionId, input.packageCode);
    if (!pkg) {
      throw new AppError(
        404,
        ERROR_CODES.NOT_FOUND,
        'Paket simulasi SKB untuk instansi dan formasi yang dipilih tidak ditemukan.',
      );
    }

    if (pkg.questions.length === 0) {
      throw new AppError(
        400,
        ERROR_CODES.INSUFFICIENT_QUESTIONS,
        'Formasi ini belum memiliki soal simulasi yang tersedia.',
      );
    }

    const startedAt = getNow();
    const durationSeconds = pkg.questions.length * 60;
    const expiresAt = computeExpiresAt(startedAt, durationSeconds);
    const snapshot = buildSnapshotFromPackage(pkg, nextSeed(), true);

    const created = await db.transaction(async (tx) => {
      const [sessionRow] = await tx
        .insert(skbExamSessions)
        .values({
          userId: user.id,
          agencyId: pkg.agencyId,
          agencyName: pkg.agencyFullName,
          positionId: pkg.positionId,
          positionLabel: pkg.positionLabel,
          packageCode: pkg.code,
          packageNumber: pkg.packageNumber,
          packageTitle: pkg.title,
          status: 'in_progress',
          totalQuestions: snapshot.length,
          durationSeconds,
          durationNote: pkg.durationNote,
          sourceBanner: pkg.sourceBanner,
          catalogVersion: pkg.catalogVersion,
          currentIndex: 0,
          startedAt,
          expiresAt,
          questionsSnapshot: snapshot,
        })
        .returning();

      if (!sessionRow) {
        throw new AppError(500, ERROR_CODES.VALIDATION_ERROR, 'Gagal membuat sesi simulasi SKB.');
      }

      await tx.insert(skbExamSessionAnswers).values(
        snapshot.map((q) => ({
          sessionId: sessionRow.id,
          questionId: q.id,
          questionOrder: q.questionOrder,
          selectedOriginalIndex: null,
          isDoubtful: false,
          clientSeq: 0,
        })),
      );

      return sessionRow;
    });

    return {
      sessionId: created.id,
      packageCode: created.packageCode,
      packageTitle: created.packageTitle,
      status: created.status,
      startedAt: created.startedAt.toISOString(),
      expiresAt: created.expiresAt.toISOString(),
      totalQuestions: created.totalQuestions,
      durationSeconds: created.durationSeconds,
    };
  }

  /**
   * Safely imports a legacy browser sessionStorage attempt ('skb-simulation-v1') into
   * the user's server account so prior work is never silently discarded.
   */
  async function importLegacySession(actor: RequestActor, input: SkbImportLegacyInput) {
    const user = requireUser(actor);
    const pkg = catalog.findPackage(input.agencyId, input.positionId, input.packageCode);
    if (!pkg || pkg.questions.length === 0) {
      throw new AppError(
        404,
        ERROR_CODES.NOT_FOUND,
        'Paket formasi untuk pemulihan sesi lama tidak ditemukan.',
      );
    }

    const now = getNow();
    const maxDurationSeconds = pkg.questions.length * 60;
    const snapshot = buildSnapshotFromPackage(pkg, 1, false);
    const validIds = new Set(snapshot.map((q) => q.id));
    const doubtfulSet = new Set(input.doubtful.filter((id) => validIds.has(id)));
    const safeIndex = Math.min(Math.max(0, input.index), Math.max(0, snapshot.length - 1));

    const remainingFromLegacyMs = input.deadline ? input.deadline - now.getTime() : maxDurationSeconds * 1000;
    const legacyExpired = !input.submitted && remainingFromLegacyMs <= 0;
    const shouldFinalizeImmediately = input.submitted || legacyExpired;

    const clampedRemainingSec = shouldFinalizeImmediately
      ? 0
      : Math.min(maxDurationSeconds, Math.max(30, Math.ceil(remainingFromLegacyMs / 1000)));

    const startedAt = new Date(now.getTime() - (maxDurationSeconds - clampedRemainingSec) * 1000);
    const expiresAt = shouldFinalizeImmediately
      ? now
      : computeExpiresAt(now, clampedRemainingSec);

    const created = await db.transaction(async (tx) => {
      const [sessionRow] = await tx
        .insert(skbExamSessions)
        .values({
          userId: user.id,
          agencyId: pkg.agencyId,
          agencyName: pkg.agencyFullName,
          positionId: pkg.positionId,
          positionLabel: pkg.positionLabel,
          packageCode: pkg.code,
          packageNumber: pkg.packageNumber,
          packageTitle: pkg.title,
          status: 'in_progress',
          totalQuestions: snapshot.length,
          durationSeconds: maxDurationSeconds,
          durationNote: pkg.durationNote,
          sourceBanner: pkg.sourceBanner,
          catalogVersion: pkg.catalogVersion,
          currentIndex: safeIndex,
          startedAt,
          expiresAt,
          questionsSnapshot: snapshot,
        })
        .returning();

      if (!sessionRow) {
        throw new AppError(500, ERROR_CODES.VALIDATION_ERROR, 'Gagal mengimpor sesi SKB lama.');
      }

      await tx.insert(skbExamSessionAnswers).values(
        snapshot.map((q) => {
          const rawSelected = input.answers[q.id];
          const selectedOriginalIndex =
            typeof rawSelected === 'number' &&
            Number.isInteger(rawSelected) &&
            rawSelected >= 0 &&
            rawSelected <= 4
              ? rawSelected
              : null;
          return {
            sessionId: sessionRow.id,
            questionId: q.id,
            questionOrder: q.questionOrder,
            selectedOriginalIndex,
            isDoubtful: doubtfulSet.has(q.id),
            clientSeq: selectedOriginalIndex !== null || doubtfulSet.has(q.id) ? 1 : 0,
            answeredAt: selectedOriginalIndex !== null ? now : null,
            updatedAt: now,
          };
        }),
      );

      return sessionRow;
    });

    if (shouldFinalizeImmediately) {
      const finalized = await finalizeSession(
        created.id,
        input.submitted ? 'submitted' : 'auto_submitted',
        now,
      );
      return {
        sessionId: finalized.id,
        status: finalized.status,
        redirectTo: `/simulasi/skb/${finalized.id}/result`,
      };
    }

    return {
      sessionId: created.id,
      status: created.status,
      redirectTo: `/simulasi/skb/${created.id}`,
    };
  }

  /**
   * Returns active SKB exam session payload.
   * ZERO ANSWER LEAKAGE: never exposes correctOriginalIndex, correctDisplayLabel, or explanation.
   */
  async function getSessionForExam(sessionId: string, actor: RequestActor) {
    const [rawSession] = await db
      .select()
      .from(skbExamSessions)
      .where(eq(skbExamSessions.id, sessionId))
      .limit(1);

    if (!rawSession) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Sesi simulasi SKB tidak ditemukan.');
    }

    assertOwner(rawSession, actor);

    const now = getNow();
    let session = rawSession;
    if (session.status === 'in_progress' && isExpiredPastGrace(now, session.expiresAt, graceSeconds)) {
      session = await finalizeSession(session.id, 'auto_submitted', now);
    }

    const answerRows = await db
      .select()
      .from(skbExamSessionAnswers)
      .where(eq(skbExamSessionAnswers.sessionId, session.id))
      .orderBy(asc(skbExamSessionAnswers.questionOrder));

    const answerByQId = new Map(answerRows.map((a) => [a.questionId, a]));

    return {
      sessionId: session.id,
      agencyId: session.agencyId,
      agencyName: session.agencyName,
      positionId: session.positionId,
      positionLabel: session.positionLabel,
      packageCode: session.packageCode,
      packageNumber: session.packageNumber,
      packageTitle: session.packageTitle,
      status: session.status,
      totalQuestions: session.totalQuestions,
      durationSeconds: session.durationSeconds,
      durationNote: session.durationNote,
      sourceBanner: session.sourceBanner,
      currentIndex: session.currentIndex,
      startedAt: session.startedAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
      submittedAt: session.submittedAt?.toISOString() ?? null,
      serverNow: now.toISOString(),
      remainingSeconds:
        session.status === 'in_progress' ? computeRemainingSeconds(now, session.expiresAt) : 0,
      items: session.questionsSnapshot.map((q) => {
        const ans = answerByQId.get(q.id);
        return {
          questionId: q.id,
          questionOrder: q.questionOrder,
          moduleId: q.moduleId,
          moduleTitle: q.moduleTitle,
          syllabusGroup: q.syllabusGroup,
          stem: q.stem,
          options: q.options.map((opt) => ({
            originalIndex: opt.originalIndex,
            displayLabel: opt.displayLabel,
            text: opt.text,
          })),
          selectedOriginalIndex: ans?.selectedOriginalIndex ?? null,
          isDoubtful: ans?.isDoubtful ?? false,
          clientSeq: ans?.clientSeq ?? 0,
        };
      }),
    };
  }

  async function saveAnswersBatch(
    sessionId: string,
    actor: RequestActor,
    items: SkbSaveAnswerItemInput[],
    currentIndex?: number,
  ) {
    const [session] = await db
      .select()
      .from(skbExamSessions)
      .where(eq(skbExamSessions.id, sessionId))
      .limit(1);

    if (!session) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Sesi simulasi SKB tidak ditemukan.');
    }

    assertOwner(session, actor);

    const now = getNow();
    if (session.status !== 'in_progress') {
      throw new AppError(
        409,
        ERROR_CODES.SESSION_ALREADY_SUBMITTED,
        'Sesi simulasi SKB ini sudah dikumpulkan sehingga jawaban tidak dapat diubah lagi.',
      );
    }

    if (!isWithinSaveWindow(now, session.expiresAt, graceSeconds)) {
      await finalizeSession(session.id, 'auto_submitted', now);
      throw new AppError(
        409,
        ERROR_CODES.SESSION_EXPIRED,
        'Waktu simulasi SKB telah habis. Sesi otomatis dikumpulkan dengan jawaban terakhir yang tersimpan.',
      );
    }

    const validQuestionIds = new Set(session.questionsSnapshot.map((q) => q.id));
    const requestedIds = [...new Set(items.map((i) => i.questionId))];
    for (const qId of requestedIds) {
      if (!validQuestionIds.has(qId)) {
        throw new AppError(
          400,
          ERROR_CODES.VALIDATION_ERROR,
          `Soal "${qId}" tidak termasuk dalam sesi simulasi SKB ini.`,
        );
      }
    }

    const outcome = await db.transaction(async (tx) => {
      // Lock session row briefly to guarantee concurrent submit cannot interleave with late save
      const [lockedSession] = await tx
        .select({
          id: skbExamSessions.id,
          status: skbExamSessions.status,
          expiresAt: skbExamSessions.expiresAt,
          totalQuestions: skbExamSessions.totalQuestions,
        })
        .from(skbExamSessions)
        .where(eq(skbExamSessions.id, session.id))
        .for('update');

      if (!lockedSession || lockedSession.status !== 'in_progress') {
        throw new AppError(
          409,
          ERROR_CODES.SESSION_ALREADY_SUBMITTED,
          'Sesi simulasi SKB ini sudah dikumpulkan sehingga jawaban tidak dapat diubah lagi.',
        );
      }

      if (!isWithinSaveWindow(now, lockedSession.expiresAt, graceSeconds)) {
        throw new AppError(
          409,
          ERROR_CODES.SESSION_EXPIRED,
          'Waktu simulasi SKB telah habis. Sesi otomatis dikumpulkan dengan jawaban terakhir yang tersimpan.',
        );
      }

      const existingRows = await tx
        .select()
        .from(skbExamSessionAnswers)
        .where(
          and(
            eq(skbExamSessionAnswers.sessionId, session.id),
            inArray(skbExamSessionAnswers.questionId, requestedIds),
          ),
        )
        .for('update');

      const existingByQId = new Map(existingRows.map((r) => [r.questionId, r]));

      let savedCount = 0;
      let skippedStaleCount = 0;

      for (const item of items) {
        const current = existingByQId.get(item.questionId);
        if (!current) continue;

        // Monotonic clientSeq check prevents out-of-order stale requests from overwriting newer answers
        if (item.clientSeq < current.clientSeq) {
          skippedStaleCount++;
          continue;
        }

        const nextSelected =
          item.selectedOriginalIndex !== undefined
            ? item.selectedOriginalIndex
            : current.selectedOriginalIndex;
        const nextDoubtful =
          item.isDoubtful !== undefined ? item.isDoubtful : current.isDoubtful;

        await tx
          .update(skbExamSessionAnswers)
          .set({
            selectedOriginalIndex: nextSelected,
            isDoubtful: nextDoubtful,
            clientSeq: item.clientSeq,
            answeredAt: nextSelected !== null ? now : null,
            updatedAt: now,
          })
          .where(eq(skbExamSessionAnswers.id, current.id));

        // Update in-memory copy in case same questionId appears twice in one batch
        existingByQId.set(item.questionId, {
          ...current,
          selectedOriginalIndex: nextSelected,
          isDoubtful: nextDoubtful,
          clientSeq: item.clientSeq,
        });
        savedCount++;
      }

      if (typeof currentIndex === 'number' && Number.isInteger(currentIndex)) {
        const safeIdx = Math.min(Math.max(0, currentIndex), Math.max(0, lockedSession.totalQuestions - 1));
        await tx
          .update(skbExamSessions)
          .set({ currentIndex: safeIdx, updatedAt: now })
          .where(eq(skbExamSessions.id, session.id));
      }

      return { savedCount, skippedStaleCount };
    });

    return {
      savedCount: outcome.savedCount,
      skippedStaleCount: outcome.skippedStaleCount,
      serverNow: now.toISOString(),
      remainingSeconds: computeRemainingSeconds(now, session.expiresAt),
    };
  }

  async function submitSession(sessionId: string, actor: RequestActor) {
    const [session] = await db
      .select()
      .from(skbExamSessions)
      .where(eq(skbExamSessions.id, sessionId))
      .limit(1);

    if (!session) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Sesi simulasi SKB tidak ditemukan.');
    }

    assertOwner(session, actor);

    const now = getNow();
    const reason = isExpiredPastGrace(now, session.expiresAt, graceSeconds)
      ? 'auto_submitted'
      : 'submitted';

    const finalized = await finalizeSession(session.id, reason, now);
    return formatSessionSummary(finalized);
  }

  async function getSessionResult(sessionId: string, actor: RequestActor) {
    const [rawSession] = await db
      .select()
      .from(skbExamSessions)
      .where(eq(skbExamSessions.id, sessionId))
      .limit(1);

    if (!rawSession) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Sesi simulasi SKB tidak ditemukan.');
    }

    assertOwner(rawSession, actor);

    const now = getNow();
    let session = rawSession;
    if (session.status === 'in_progress' && isExpiredPastGrace(now, session.expiresAt, graceSeconds)) {
      session = await finalizeSession(session.id, 'auto_submitted', now);
    }

    if (session.status === 'in_progress') {
      throw new AppError(
        403,
        ERROR_CODES.REVIEW_LOCKED,
        'Hasil dan pembahasan simulasi SKB hanya terbuka setelah sesi dikumpulkan.',
      );
    }

    const answerRows = await db
      .select()
      .from(skbExamSessionAnswers)
      .where(eq(skbExamSessionAnswers.sessionId, session.id));
    const answerByQId = new Map(answerRows.map((a) => [a.questionId, a]));

    // Build per-module breakdown directly from immutable snapshot
    const moduleStatsMap = new Map<
      string,
      {
        moduleId: string;
        moduleTitle: string;
        syllabusGroup: string;
        total: number;
        correct: number;
        wrong: number;
        empty: number;
      }
    >();

    let doubtfulCount = 0;
    for (const q of session.questionsSnapshot) {
      const ans = answerByQId.get(q.id);
      if (ans?.isDoubtful) doubtfulCount++;

      let mod = moduleStatsMap.get(q.moduleId);
      if (!mod) {
        mod = {
          moduleId: q.moduleId,
          moduleTitle: q.moduleTitle,
          syllabusGroup: q.syllabusGroup,
          total: 0,
          correct: 0,
          wrong: 0,
          empty: 0,
        };
        moduleStatsMap.set(q.moduleId, mod);
      }
      mod.total++;
      if (!ans || ans.selectedOriginalIndex === null) {
        mod.empty++;
      } else if (ans.selectedOriginalIndex === q.correctOriginalIndex) {
        mod.correct++;
      } else {
        mod.wrong++;
      }
    }

    return {
      ...formatSessionSummary(session),
      doubtfulCount,
      moduleBreakdown: Array.from(moduleStatsMap.values()).map((m) => ({
        ...m,
        accuracyPercent: m.total > 0 ? Math.round((m.correct / m.total) * 100) : 0,
      })),
    };
  }

  async function getSessionReview(
    sessionId: string,
    actor: RequestActor,
    filters: { filter?: 'all' | 'wrong' | 'empty' | 'doubtful'; moduleId?: string } = {},
  ) {
    const result = await getSessionResult(sessionId, actor);

    const [session] = await db
      .select()
      .from(skbExamSessions)
      .where(eq(skbExamSessions.id, sessionId))
      .limit(1);

    if (!session) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Sesi simulasi SKB tidak ditemukan.');
    }

    const answerRows = await db
      .select()
      .from(skbExamSessionAnswers)
      .where(eq(skbExamSessionAnswers.sessionId, session.id));
    const answerByQId = new Map(answerRows.map((a) => [a.questionId, a]));

    const allReviewItems = session.questionsSnapshot.map((q) => {
      const ans = answerByQId.get(q.id);
      const selectedOriginalIndex = ans?.selectedOriginalIndex ?? null;
      const selectedOpt =
        selectedOriginalIndex !== null
          ? q.options.find((o) => o.originalIndex === selectedOriginalIndex) ?? null
          : null;
      const isEmpty = selectedOriginalIndex === null;
      const isCorrect = !isEmpty && selectedOriginalIndex === q.correctOriginalIndex;
      const isWrong = !isEmpty && !isCorrect;

      return {
        questionId: q.id,
        questionOrder: q.questionOrder,
        moduleId: q.moduleId,
        moduleTitle: q.moduleTitle,
        syllabusGroup: q.syllabusGroup,
        stem: q.stem,
        options: q.options,
        selectedOriginalIndex,
        selectedDisplayLabel: selectedOpt?.displayLabel ?? null,
        correctOriginalIndex: q.correctOriginalIndex,
        correctDisplayLabel: q.correctDisplayLabel,
        explanation: q.explanation,
        isDoubtful: ans?.isDoubtful ?? false,
        isEmpty,
        isCorrect,
        isWrong,
      };
    });

    const filtered = allReviewItems.filter((item) => {
      if (filters.moduleId && item.moduleId !== filters.moduleId) return false;
      if (filters.filter === 'wrong') return item.isWrong;
      if (filters.filter === 'empty') return item.isEmpty;
      if (filters.filter === 'doubtful') return item.isDoubtful;
      return true;
    });

    return {
      session: result,
      counts: {
        all: allReviewItems.length,
        correct: allReviewItems.filter((i) => i.isCorrect).length,
        wrong: allReviewItems.filter((i) => i.isWrong).length,
        empty: allReviewItems.filter((i) => i.isEmpty).length,
        doubtful: allReviewItems.filter((i) => i.isDoubtful).length,
      },
      items: filtered,
    };
  }

  async function getUserSessions(userId: string, page = 1, pageSize = 15) {
    const safePage = Math.max(1, page);
    const safeSize = Math.min(50, Math.max(1, pageSize));
    const offset = (safePage - 1) * safeSize;
    const now = getNow();

    await closeExpiredSessionsForUser(userId, now);

    const [totalRow] = await db
      .select({ value: count() })
      .from(skbExamSessions)
      .where(eq(skbExamSessions.userId, userId));

    const rows = await db
      .select()
      .from(skbExamSessions)
      .where(eq(skbExamSessions.userId, userId))
      .orderBy(desc(skbExamSessions.createdAt))
      .limit(safeSize)
      .offset(offset);

    return {
      page: safePage,
      pageSize: safeSize,
      total: totalRow?.value ?? 0,
      items: rows.map((s) => ({
        ...formatSessionSummary(s),
        remainingSeconds:
          s.status === 'in_progress' ? computeRemainingSeconds(now, s.expiresAt) : 0,
      })),
    };
  }

  return {
    listSkbPackages,
    createSession,
    importLegacySession,
    getSessionForExam,
    saveAnswersBatch,
    submitSession,
    finalizeSession,
    getSessionResult,
    getSessionReview,
    getUserSessions,
  };
}
