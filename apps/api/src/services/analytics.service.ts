import { and, asc, count, desc, eq, inArray, sql } from 'drizzle-orm';
import { normalizeSessionRuleName, type Category } from '@skd/shared';
import type { AppDatabase } from '../db/index';
import {
  examSessionItems,
  examSessions,
  questionReports,
  questions,
  subTopics,
} from '../db/schema';

export function createAnalyticsService(db: AppDatabase) {
  async function getUserSessions(userId: string, page = 1, pageSize = 15) {
    const safePage = Math.max(1, page);
    const safeSize = Math.min(50, Math.max(1, pageSize));
    const offset = (safePage - 1) * safeSize;

    const [totalRow] = await db
      .select({ value: count() })
      .from(examSessions)
      .where(eq(examSessions.userId, userId));

    const rows = await db
      .select()
      .from(examSessions)
      .where(eq(examSessions.userId, userId))
      .orderBy(desc(examSessions.createdAt))
      .limit(safeSize)
      .offset(offset);

    return {
      page: safePage,
      pageSize: safeSize,
      total: totalRow?.value ?? 0,
      items: rows.map((s) => ({
        id: s.id,
        mode: s.mode,
        status: s.status,
        ruleName: normalizeSessionRuleName(s.ruleSnapshot.ruleName),
        editionCode: s.ruleSnapshot.editionCode ?? null,
        editionLabel: s.ruleSnapshot.editionLabel ?? null,
        tryoutPackageId: s.tryoutPackageId ?? s.ruleSnapshot.tryoutPackageId ?? null,
        tryoutPackageCode: s.ruleSnapshot.tryoutPackageCode ?? null,
        tryoutPackageTitle: s.ruleSnapshot.tryoutPackageTitle ?? null,
        totalQuestions: s.totalQuestions,
        scoreTwk: s.scoreTwk,
        scoreTiu: s.scoreTiu,
        scoreTkp: s.scoreTkp,
        scoreTotal: s.scoreTotal,
        maxTotal:
          s.ruleSnapshot.categories.TWK.maxScore +
          s.ruleSnapshot.categories.TIU.maxScore +
          s.ruleSnapshot.categories.TKP.maxScore,
        passedTwk: s.passedTwk,
        passedTiu: s.passedTiu,
        passedTkp: s.passedTkp,
        passedOverall: s.passedOverall,
        startedAt: s.startedAt.toISOString(),
        submittedAt: s.submittedAt?.toISOString() ?? null,
      })),
    };
  }

  async function getUserAnalytics(userId: string) {
    const completedSessions = await db
      .select()
      .from(examSessions)
      .where(
        and(
          eq(examSessions.userId, userId),
          inArray(examSessions.status, ['submitted', 'auto_submitted']),
        ),
      )
      .orderBy(asc(examSessions.submittedAt));

    const scoreTrend = completedSessions.slice(-20).map((s, idx) => ({
      index: idx + 1,
      sessionId: s.id,
      mode: s.mode,
      ruleName: normalizeSessionRuleName(s.ruleSnapshot.ruleName),
      date: (s.submittedAt ?? s.createdAt).toISOString(),
      scoreTwk: s.scoreTwk ?? 0,
      scoreTiu: s.scoreTiu ?? 0,
      scoreTkp: s.scoreTkp ?? 0,
      scoreTotal: s.scoreTotal ?? 0,
      maxTotal:
        s.ruleSnapshot.categories.TWK.maxScore +
        s.ruleSnapshot.categories.TIU.maxScore +
        s.ruleSnapshot.categories.TKP.maxScore,
      passedOverall: s.passedOverall,
    }));

    // Aggregate per-sub-topic accuracy across all completed sessions
    const subTopicStats = await db
      .select({
        subTopicId: examSessionItems.subTopicId,
        subTopicCode: subTopics.code,
        subTopicName: subTopics.name,
        category: examSessionItems.category,
        attempts: count(),
        totalAwarded: sql<number>`coalesce(sum(${examSessionItems.awardedScore}), 0)`,
        perfectCount: sql<number>`sum(case when ${examSessionItems.awardedScore} = 5 then 1 else 0 end)`,
      })
      .from(examSessionItems)
      .innerJoin(examSessions, eq(examSessionItems.sessionId, examSessions.id))
      .innerJoin(subTopics, eq(examSessionItems.subTopicId, subTopics.id))
      .where(
        and(
          eq(examSessions.userId, userId),
          inArray(examSessions.status, ['submitted', 'auto_submitted']),
        ),
      )
      .groupBy(
        examSessionItems.subTopicId,
        subTopics.code,
        subTopics.name,
        examSessionItems.category,
      );

    const subTopicPerformance = subTopicStats.map((row) => {
      const attempts = Number(row.attempts);
      const totalAwarded = Number(row.totalAwarded);
      const maxPossible = attempts * 5;
      const accuracyPct = maxPossible > 0 ? Math.round((totalAwarded / maxPossible) * 1000) / 10 : 0;
      const perfectRatePct =
        attempts > 0 ? Math.round((Number(row.perfectCount) / attempts) * 1000) / 10 : 0;

      return {
        subTopicId: row.subTopicId,
        subTopicCode: row.subTopicCode,
        subTopicName: row.subTopicName,
        category: row.category as Category,
        attempts,
        totalAwarded,
        maxPossible,
        accuracyPct,
        perfectRatePct,
      };
    });

    const weakestSubTopics = [...subTopicPerformance]
      .sort((a, b) => a.accuracyPct - b.accuracyPct || b.attempts - a.attempts)
      .slice(0, 3);

    const totalSessions = completedSessions.length;
    const passedCount = completedSessions.filter((s) => s.passedOverall === true).length;
    const bestScore = completedSessions.reduce(
      (max, s) => Math.max(max, s.scoreTotal ?? 0),
      0,
    );
    const avgScore =
      totalSessions > 0
        ? Math.round(
            completedSessions.reduce((acc, s) => acc + (s.scoreTotal ?? 0), 0) / totalSessions,
          )
        : 0;

    return {
      summary: {
        totalCompletedSessions: totalSessions,
        passedSessions: passedCount,
        bestScore,
        averageScore: avgScore,
      },
      scoreTrend,
      subTopicPerformance,
      weakestSubTopics,
    };
  }

  async function getAdminDashboardSummary() {
    const statusRows = await db
      .select({
        status: questions.status,
        total: count(),
      })
      .from(questions)
      .groupBy(questions.status);

    const openReportsRow = await db
      .select({ value: count() })
      .from(questionReports)
      .where(inArray(questionReports.status, ['open', 'in_review']));

    const sessionsRow = await db.select({ value: count() }).from(examSessions);

    const byStatus: Record<string, number> = {
      draft: 0,
      review: 0,
      published: 0,
      archived: 0,
    };
    for (const r of statusRows) {
      byStatus[r.status] = r.total;
    }

    return {
      questionsByStatus: byStatus,
      openReportsCount: openReportsRow[0]?.value ?? 0,
      totalSessionsCount: sessionsRow[0]?.value ?? 0,
    };
  }

  return {
    getUserSessions,
    getUserAnalytics,
    getAdminDashboardSummary,
  };
}
