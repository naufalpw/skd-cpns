import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import type { Category } from '@skd/shared';
import type { AppDatabase } from '../db/index';
import { examRules, examSessions, tryoutPackageQuestions, tryoutPackages } from '../db/schema';
import { isExpiredPastGrace } from '../domain/timer';
import { env } from '../config/env';
import type { RequestActor } from './auth.service';

export interface TryoutPackageUserProgress {
  activeSessionId: string | null;
  activeExpiresAt: string | null;
  attemptCount: number;
  bestScore: number | null;
  passedBest: boolean | null;
  lastSessionId: string | null;
  lastStatus: 'in_progress' | 'submitted' | 'auto_submitted' | null;
  lastSubmittedAt: string | null;
  lastScoreTotal: number | null;
  lastPassedOverall: boolean | null;
}

export interface TryoutPackageListItem {
  id: string;
  code: string;
  packageNumber: number;
  title: string;
  description: string | null;
  editionCode: string;
  editionLabel: string;
  examRuleId: string | null;
  totalQuestions: number;
  durationMinutes: number;
  composition: Record<Category, { count: number; passingGrade: number }>;
  userProgress: TryoutPackageUserProgress | null;
}

export function createTryoutPackageService(
  db: AppDatabase,
  opts: {
    clock?: () => Date;
    networkGraceSeconds?: number;
    finalizeExpiredSession?: (sessionId: string) => Promise<unknown>;
  } = {},
) {
  const getNow = opts.clock ?? (() => new Date());
  const graceSeconds = opts.networkGraceSeconds ?? env.NETWORK_GRACE_SECONDS;

  async function listTryoutPackages(actor?: RequestActor): Promise<{
    packages: TryoutPackageListItem[];
    editionCode: string;
    editionLabel: string;
  }> {
    const pkgRows = await db
      .select()
      .from(tryoutPackages)
      .where(and(eq(tryoutPackages.isActive, true), eq(tryoutPackages.editionCode, '2026')))
      .orderBy(asc(tryoutPackages.packageNumber));

    if (pkgRows.length === 0) {
      return {
        packages: [],
        editionCode: '2026',
        editionLabel: 'CPNS 2026',
      };
    }

    const ruleIds = [...new Set(pkgRows.map((p) => p.examRuleId).filter((id): id is string => Boolean(id)))];
    const rules =
      ruleIds.length > 0
        ? await db.select().from(examRules).where(inArray(examRules.id, ruleIds))
        : [];
    const ruleById = new Map(rules.map((r) => [r.id, r]));

    // Verify actual question counts per package so UI is always truthful
    const pkgIds = pkgRows.map((p) => p.id);
    const questionCountRows = await db
      .select({ packageId: tryoutPackageQuestions.packageId })
      .from(tryoutPackageQuestions)
      .where(inArray(tryoutPackageQuestions.packageId, pkgIds));
    const countByPkgId = new Map<string, number>();
    for (const row of questionCountRows) {
      countByPkgId.set(row.packageId, (countByPkgId.get(row.packageId) ?? 0) + 1);
    }

    // Load user session history for these packages when authenticated
    const progressByPkgId = new Map<string, TryoutPackageUserProgress>();
    if (actor?.user) {
      const now = getNow();
      let userSessions = await db
        .select()
        .from(examSessions)
        .where(
          and(
            eq(examSessions.userId, actor.user.id),
            inArray(examSessions.tryoutPackageId, pkgIds),
          ),
        )
        .orderBy(desc(examSessions.createdAt));

      // Auto-close any expired in_progress session so activeSessionId is never stale
      if (opts.finalizeExpiredSession) {
        const expiredActive = userSessions.filter(
          (s) => s.status === 'in_progress' && isExpiredPastGrace(now, s.expiresAt, graceSeconds),
        );
        if (expiredActive.length > 0) {
          for (const exp of expiredActive) {
            try {
              await opts.finalizeExpiredSession(exp.id);
            } catch {
              // Ignore race if finalized concurrently
            }
          }
          userSessions = await db
            .select()
            .from(examSessions)
            .where(
              and(
                eq(examSessions.userId, actor.user.id),
                inArray(examSessions.tryoutPackageId, pkgIds),
              ),
            )
            .orderBy(desc(examSessions.createdAt));
        }
      }

      for (const pkgId of pkgIds) {
        const sessions = userSessions.filter((s) => s.tryoutPackageId === pkgId);
        const active = sessions.find((s) => s.status === 'in_progress') ?? null;
        const completed = sessions.filter(
          (s) => s.status === 'submitted' || s.status === 'auto_submitted',
        );
        const latestCompleted = completed[0] ?? null;
        const bestSession = completed.reduce<(typeof completed)[number] | null>((best, cur) => {
          if (!best) return cur;
          return (cur.scoreTotal ?? 0) > (best.scoreTotal ?? 0) ? cur : best;
        }, null);

        progressByPkgId.set(pkgId, {
          activeSessionId: active?.id ?? null,
          activeExpiresAt: active?.expiresAt.toISOString() ?? null,
          attemptCount: completed.length,
          bestScore: bestSession?.scoreTotal ?? null,
          passedBest: completed.some((s) => s.passedOverall === true)
            ? true
            : completed.length > 0
              ? false
              : null,
          lastSessionId: latestCompleted?.id ?? null,
          lastStatus: sessions[0]?.status ?? null,
          lastSubmittedAt: latestCompleted?.submittedAt?.toISOString() ?? null,
          lastScoreTotal: latestCompleted?.scoreTotal ?? null,
          lastPassedOverall: latestCompleted?.passedOverall ?? null,
        });
      }
    }

    const firstRule = pkgRows[0]?.examRuleId ? ruleById.get(pkgRows[0].examRuleId) : null;
    const editionLabel = firstRule?.editionLabel ?? 'CPNS 2026';

    return {
      editionCode: '2026',
      editionLabel,
      packages: pkgRows.map((pkg) => {
        const rule = pkg.examRuleId ? ruleById.get(pkg.examRuleId) : null;
        const actualCount = countByPkgId.get(pkg.id) ?? pkg.totalQuestions;
        return {
          id: pkg.id,
          code: pkg.code,
          packageNumber: pkg.packageNumber,
          title: pkg.title,
          description: pkg.description,
          editionCode: pkg.editionCode,
          editionLabel: rule?.editionLabel ?? 'CPNS 2026',
          examRuleId: pkg.examRuleId,
          totalQuestions: actualCount,
          durationMinutes: pkg.durationMinutes,
          composition: {
            TWK: {
              count: rule?.blueprintConfig.categories.TWK.count ?? 30,
              passingGrade: rule?.blueprintConfig.categories.TWK.passingGrade ?? 65,
            },
            TIU: {
              count: rule?.blueprintConfig.categories.TIU.count ?? 35,
              passingGrade: rule?.blueprintConfig.categories.TIU.passingGrade ?? 80,
            },
            TKP: {
              count: rule?.blueprintConfig.categories.TKP.count ?? 45,
              passingGrade: rule?.blueprintConfig.categories.TKP.passingGrade ?? 166,
            },
          },
          userProgress: actor?.user ? (progressByPkgId.get(pkg.id) ?? null) : null,
        };
      }),
    };
  }

  return {
    listTryoutPackages,
  };
}
