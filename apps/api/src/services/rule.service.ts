import { and, asc, count, desc, eq, isNull, sql } from 'drizzle-orm';
import {
  CATEGORIES,
  ERROR_CODES,
  type BlueprintConfig,
  type Category,
  type ExamRuleMode,
} from '@skd/shared';
import { env } from '../config/env';
import type { AppDatabase } from '../db/index';
import { examRules, questions, subTopics } from '../db/schema';
import { AppError } from '../utils/errors';

export interface RuleServiceOptions {
  cacheTtlMs?: number;
}

export interface ExamRuleUpsertPayload {
  name: string;
  description?: string | null;
  mode: ExamRuleMode;
  editionCode: string;
  editionLabel: string;
  editionHighlights: string[];
  durationMinutes: number;
  effectivePeriod?: string | null;
  isActive?: boolean;
  blueprintConfig: BlueprintConfig;
}

export function createRuleService(db: AppDatabase, opts: RuleServiceOptions = {}) {
  const cacheTtlMs = opts.cacheTtlMs ?? (env.NODE_ENV === 'test' ? 0 : 30_000);
  let activeRulesCache: { expiresAt: number; value: Awaited<ReturnType<typeof loadActiveRules>> } | null =
    null;
  const taxonomyCache = new Map<
    string,
    { expiresAt: number; value: Awaited<ReturnType<typeof loadTaxonomyWithCounts>> }
  >();

  function invalidateCache(): void {
    activeRulesCache = null;
    taxonomyCache.clear();
  }

  async function getAvailableEditionSummaries() {
    const activeRuleRows = await db
      .select({
        editionCode: examRules.editionCode,
        editionLabel: examRules.editionLabel,
        effectivePeriod: examRules.effectivePeriod,
      })
      .from(examRules)
      .where(eq(examRules.isActive, true))
      .orderBy(desc(examRules.editionCode));

    const map = new Map<
      string,
      { editionCode: string; editionLabel: string; effectivePeriod: string | null }
    >();
    for (const r of activeRuleRows) {
      if (!map.has(r.editionCode)) {
        map.set(r.editionCode, r);
      }
    }
    return [...map.values()].sort((a, b) => b.editionCode.localeCompare(a.editionCode));
  }

  async function loadTaxonomyWithCounts(editionCode?: string) {
    const [sts, publishedCounts, editions] = await Promise.all([
      db
        .select()
        .from(subTopics)
        .where(eq(subTopics.isActive, true))
        .orderBy(asc(subTopics.category), asc(subTopics.name)),
      (async () => {
        const questionConditions = [eq(questions.status, 'published'), isNull(questions.deletedAt)];
        if (editionCode && editionCode.trim() && editionCode.toUpperCase() !== 'ALL') {
          const ed = editionCode.trim();
          questionConditions.push(sql`${questions.applicableEditions} @> ARRAY[${ed}]::text[]`);
        }
        return db
          .select({
            subTopicId: questions.subTopicId,
            publishedCount: count(),
          })
          .from(questions)
          .where(and(...questionConditions))
          .groupBy(questions.subTopicId);
      })(),
      getAvailableEditionSummaries(),
    ]);

    const countBySubTopic = new Map(publishedCounts.map((c) => [c.subTopicId, c.publishedCount]));

    const items = sts.map((s) => ({
      id: s.id,
      category: s.category,
      code: s.code,
      name: s.name,
      description: s.description,
      publishedCount: countBySubTopic.get(s.id) ?? 0,
    }));

    const categoryTotals: Record<Category, number> = { TWK: 0, TIU: 0, TKP: 0 };
    for (const item of items) {
      categoryTotals[item.category] += item.publishedCount;
    }

    return {
      editionCode: editionCode && editionCode.toUpperCase() !== 'ALL' ? editionCode : null,
      editions,
      subTopics: items,
      categoryTotals,
      totalPublished: categoryTotals.TWK + categoryTotals.TIU + categoryTotals.TKP,
    };
  }

  async function getTaxonomyWithCounts(
    editionCode?: string,
    options?: { bypassCache?: boolean },
  ) {
    const cacheKey =
      editionCode && editionCode.trim() && editionCode.toUpperCase() !== 'ALL'
        ? editionCode.trim()
        : '__ALL__';
    const nowMs = Date.now();
    if (!options?.bypassCache && cacheTtlMs > 0) {
      const hit = taxonomyCache.get(cacheKey);
      if (hit && hit.expiresAt > nowMs) {
        return hit.value;
      }
    }

    const value = await loadTaxonomyWithCounts(editionCode);
    if (cacheTtlMs > 0) {
      taxonomyCache.set(cacheKey, { expiresAt: Date.now() + cacheTtlMs, value });
    }
    return value;
  }

  async function validateBlueprintSubTopics(blueprint: BlueprintConfig) {
    const activeSubTopics = await db
      .select()
      .from(subTopics)
      .where(eq(subTopics.isActive, true));
    const byCode = new Map(activeSubTopics.map((s) => [s.code, s]));

    for (const cat of CATEGORIES) {
      const catCfg = blueprint.categories[cat];
      for (const code of Object.keys(catCfg.subTopics)) {
        const st = byCode.get(code);
        if (!st) {
          throw new AppError(
            400,
            ERROR_CODES.VALIDATION_ERROR,
            `Kode sub-topik "${code}" pada blueprint ${cat} tidak ditemukan.`,
          );
        }
        if (st.category !== cat) {
          throw new AppError(
            400,
            ERROR_CODES.VALIDATION_ERROR,
            `Sub-topik "${code}" bukan milik kategori ${cat}.`,
          );
        }
      }
    }
  }

  function formatRule(r: typeof examRules.$inferSelect | undefined) {
    if (!r) return null;
    return {
      id: r.id,
      name: r.name,
      description: r.description,
      mode: r.mode,
      editionCode: r.editionCode,
      editionLabel: r.editionLabel,
      editionHighlights: r.editionHighlights ?? [],
      durationMinutes: r.durationMinutes,
      totalQuestions: r.totalQuestions,
      blueprintConfig: r.blueprintConfig,
      isActive: r.isActive,
      effectivePeriod: r.effectivePeriod,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    };
  }

  async function loadActiveRules() {
    // Consolidated from 10 queries into 2 parallel queries (rules + per-edition/category counts)
    const [rows, editionCountResult] = await Promise.all([
      db
        .select()
        .from(examRules)
        .where(eq(examRules.isActive, true))
        .orderBy(desc(examRules.editionCode), asc(examRules.mode)),
      db.execute<{ edition_code: string; category: Category; total: number }>(sql`
        SELECT ed AS edition_code, q.category AS category, count(*)::int AS total
        FROM questions q
        INNER JOIN sub_topics st ON st.id = q.sub_topic_id AND st.is_active = true
        CROSS JOIN LATERAL unnest(q.applicable_editions) AS ed
        WHERE q.status = 'published' AND q.deleted_at IS NULL
        GROUP BY ed, q.category
      `),
    ]);

    const countsByEdition = new Map<string, Record<Category, number>>();
    for (const row of editionCountResult.rows) {
      const totals = countsByEdition.get(row.edition_code) ?? { TWK: 0, TIU: 0, TKP: 0 };
      if (row.category === 'TWK' || row.category === 'TIU' || row.category === 'TKP') {
        totals[row.category] = Number(row.total) || 0;
      }
      countsByEdition.set(row.edition_code, totals);
    }

    const editionCodes = [...new Set(rows.map((r) => r.editionCode))].sort((a, b) =>
      b.localeCompare(a),
    );

    const editions = editionCodes.map((code) => {
      const matching = rows.filter((r) => r.editionCode === code);
      const fullCatRow = matching.find((r) => r.mode === 'full_cat');
      const miniRow = matching.find((r) => r.mode === 'mini_tryout');
      const primary = fullCatRow ?? miniRow;
      const availableQuestions = countsByEdition.get(code) ?? { TWK: 0, TIU: 0, TKP: 0 };
      const totalAvailableQuestions =
        availableQuestions.TWK + availableQuestions.TIU + availableQuestions.TKP;

      return {
        editionCode: code,
        editionLabel: primary?.editionLabel ?? `CPNS ${code}`,
        effectivePeriod: primary?.effectivePeriod ?? null,
        editionHighlights: primary?.editionHighlights ?? [],
        fullCat: formatRule(fullCatRow),
        miniTryout: formatRule(miniRow),
        availableQuestions,
        totalAvailableQuestions,
      };
    });

    const defaultEdition = editions.find((e) => e.editionCode === '2026') ?? editions[0] ?? null;

    return {
      defaultEditionCode: defaultEdition?.editionCode ?? '2026',
      editions,
      // Backward-compatible top-level defaults pointing to newest active edition
      fullCat: defaultEdition?.fullCat ?? null,
      miniTryout: defaultEdition?.miniTryout ?? null,
      availableQuestions: defaultEdition?.availableQuestions ?? { TWK: 0, TIU: 0, TKP: 0 },
      totalAvailableQuestions: defaultEdition?.totalAvailableQuestions ?? 0,
    };
  }

  async function getActiveRules(options?: { bypassCache?: boolean }) {
    const nowMs = Date.now();
    if (!options?.bypassCache && cacheTtlMs > 0 && activeRulesCache && activeRulesCache.expiresAt > nowMs) {
      return activeRulesCache.value;
    }

    const value = await loadActiveRules();
    if (cacheTtlMs > 0) {
      activeRulesCache = { expiresAt: Date.now() + cacheTtlMs, value };
    }
    return value;
  }

  async function listRules() {
    const rows = await db
      .select()
      .from(examRules)
      .orderBy(
        desc(examRules.editionCode),
        desc(examRules.isActive),
        asc(examRules.mode),
        desc(examRules.updatedAt),
      );

    return rows.map((r) => formatRule(r)!);
  }

  async function createRule(payload: ExamRuleUpsertPayload, adminUserId: string) {
    await validateBlueprintSubTopics(payload.blueprintConfig);
    const totalQuestions =
      payload.blueprintConfig.categories.TWK.count +
      payload.blueprintConfig.categories.TIU.count +
      payload.blueprintConfig.categories.TKP.count;

    const created = await db.transaction(async (tx) => {
      if (payload.isActive) {
        await tx
          .update(examRules)
          .set({ isActive: false, updatedAt: new Date() })
          .where(
            and(
              eq(examRules.mode, payload.mode),
              eq(examRules.editionCode, payload.editionCode),
              eq(examRules.isActive, true),
            ),
          );
      }

      const [row] = await tx
        .insert(examRules)
        .values({
          name: payload.name,
          description: payload.description ?? null,
          mode: payload.mode,
          editionCode: payload.editionCode,
          editionLabel: payload.editionLabel,
          editionHighlights: payload.editionHighlights ?? [],
          durationMinutes: payload.durationMinutes,
          totalQuestions,
          blueprintConfig: payload.blueprintConfig,
          isActive: payload.isActive ?? false,
          effectivePeriod: payload.effectivePeriod ?? null,
          createdBy: adminUserId,
        })
        .returning();

      return row;
    });

    if (!created) {
      throw new AppError(500, ERROR_CODES.VALIDATION_ERROR, 'Gagal menyimpan aturan ujian.');
    }

    invalidateCache();
    return formatRule(created)!;
  }

  async function updateRule(ruleId: string, payload: ExamRuleUpsertPayload) {
    await validateBlueprintSubTopics(payload.blueprintConfig);

    const [existing] = await db
      .select()
      .from(examRules)
      .where(eq(examRules.id, ruleId))
      .limit(1);
    if (!existing) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Aturan ujian tidak ditemukan.');
    }

    const totalQuestions =
      payload.blueprintConfig.categories.TWK.count +
      payload.blueprintConfig.categories.TIU.count +
      payload.blueprintConfig.categories.TKP.count;

    const updated = await db.transaction(async (tx) => {
      if (payload.isActive) {
        await tx
          .update(examRules)
          .set({ isActive: false, updatedAt: new Date() })
          .where(
            and(
              eq(examRules.mode, payload.mode),
              eq(examRules.editionCode, payload.editionCode),
              eq(examRules.isActive, true),
            ),
          );
      }

      const [row] = await tx
        .update(examRules)
        .set({
          name: payload.name,
          description: payload.description ?? null,
          mode: payload.mode,
          editionCode: payload.editionCode,
          editionLabel: payload.editionLabel,
          editionHighlights: payload.editionHighlights ?? [],
          durationMinutes: payload.durationMinutes,
          totalQuestions,
          blueprintConfig: payload.blueprintConfig,
          isActive: payload.isActive ?? existing.isActive,
          effectivePeriod: payload.effectivePeriod ?? null,
          updatedAt: new Date(),
        })
        .where(eq(examRules.id, ruleId))
        .returning();

      return row;
    });

    if (!updated) {
      throw new AppError(500, ERROR_CODES.VALIDATION_ERROR, 'Gagal memperbarui aturan ujian.');
    }

    invalidateCache();
    return formatRule(updated)!;
  }

  async function activateRule(ruleId: string) {
    const [existing] = await db
      .select()
      .from(examRules)
      .where(eq(examRules.id, ruleId))
      .limit(1);
    if (!existing) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Aturan ujian tidak ditemukan.');
    }

    const updated = await db.transaction(async (tx) => {
      await tx
        .update(examRules)
        .set({ isActive: false, updatedAt: new Date() })
        .where(
          and(
            eq(examRules.mode, existing.mode),
            eq(examRules.editionCode, existing.editionCode),
            eq(examRules.isActive, true),
          ),
        );

      const [row] = await tx
        .update(examRules)
        .set({ isActive: true, updatedAt: new Date() })
        .where(eq(examRules.id, ruleId))
        .returning();
      return row;
    });

    if (!updated) {
      throw new AppError(500, ERROR_CODES.VALIDATION_ERROR, 'Gagal mengaktifkan aturan.');
    }

    invalidateCache();
    return formatRule(updated)!;
  }

  return {
    getTaxonomyWithCounts,
    getActiveRules,
    listRules,
    createRule,
    updateRule,
    activateRule,
    invalidateCache,
  };
}
