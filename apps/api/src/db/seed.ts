import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { and, count, eq, sql } from 'drizzle-orm';
import { env } from '../config/env';
import { hashPassword } from '../utils/crypto';
import { createDbConnection, type AppDatabase } from './index';
import {
  examRules,
  examSessionItems,
  questionOptions,
  questions,
  subTopics,
  users,
} from './schema';
import { SEED_EXAM_RULES, SEED_QUESTIONS, SEED_SUB_TOPICS, type SeedQuestion } from './seed-data';

export interface SeedSummary {
  subTopicsCount: number;
  rulesUpserted: number;
  questionsInserted: number;
  questionsUpdatedEditions: number;
  rationalesBackfilled: number;
  adminEmail: string;
  userEmail: string;
}

function normalizeStemForMatch(stem: string): string {
  return stem.replace(/^\[[^\]]+\]\s*/, '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function buildOptionsSignature(
  opts: ReadonlyArray<{ canonicalLabel: string; optionText: string }>,
): string {
  return [...opts]
    .sort((a, b) => a.canonicalLabel.localeCompare(b.canonicalLabel))
    .map((o) => `${o.canonicalLabel}:${o.optionText.trim().toLowerCase().replace(/\s+/g, ' ')}`)
    .join('|');
}

function arraysEqual(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export async function runSeed(db: AppDatabase): Promise<SeedSummary> {
  // 1. Seed initial Admin & Sample Participant (idempotent by email)
  const adminHash = await hashPassword(env.SEED_ADMIN_PASSWORD);
  const [adminUser] = await db
    .insert(users)
    .values({
      email: env.SEED_ADMIN_EMAIL.toLowerCase(),
      name: env.SEED_ADMIN_NAME,
      passwordHash: adminHash,
      role: 'admin',
    })
    .onConflictDoUpdate({
      target: users.email,
      set: {
        name: env.SEED_ADMIN_NAME,
        role: 'admin',
        updatedAt: new Date(),
      },
    })
    .returning();

  const userHash = await hashPassword(env.SEED_USER_PASSWORD);
  await db
    .insert(users)
    .values({
      email: env.SEED_USER_EMAIL.toLowerCase(),
      name: env.SEED_USER_NAME,
      passwordHash: userHash,
      role: 'user',
    })
    .onConflictDoNothing({ target: users.email });

  // 2. Seed Sub-Topics (idempotent by code)
  for (const st of SEED_SUB_TOPICS) {
    await db
      .insert(subTopics)
      .values({
        category: st.category,
        code: st.code,
        name: st.name,
        description: st.description,
        isActive: true,
      })
      .onConflictDoUpdate({
        target: subTopics.code,
        set: {
          name: st.name,
          description: st.description,
          category: st.category,
          isActive: true,
        },
      });
  }

  const allSubTopics = await db.select().from(subTopics);
  const subTopicByCode = new Map(allSubTopics.map((s) => [s.code, s]));

  // 3. Seed Multi-Year Exam Rules (2026, 2024, 2019 — both full_cat & mini_tryout)
  let rulesUpserted = 0;
  for (const rule of SEED_EXAM_RULES) {
    const existing = await db
      .select()
      .from(examRules)
      .where(
        and(eq(examRules.mode, rule.mode), eq(examRules.editionCode, rule.editionCode)),
      );

    const totalQuestions =
      rule.blueprintConfig.categories.TWK.count +
      rule.blueprintConfig.categories.TIU.count +
      rule.blueprintConfig.categories.TKP.count;

    if (existing.length === 0) {
      await db.insert(examRules).values({
        name: rule.name,
        description: rule.description,
        mode: rule.mode,
        editionCode: rule.editionCode,
        editionLabel: rule.editionLabel,
        editionHighlights: rule.editionHighlights,
        durationMinutes: rule.durationMinutes,
        totalQuestions,
        blueprintConfig: rule.blueprintConfig,
        isActive: rule.isActive,
        effectivePeriod: rule.effectivePeriod,
        createdBy: adminUser?.id ?? null,
      });
      rulesUpserted++;
    } else {
      // Refresh default 2026/2024/2019 seed rule metadata if empty or still using legacy verbose seed titles
      for (const row of existing) {
        const isLegacyVerboseSeed =
          row.name.startsWith('Simulasi SKD CPNS ') ||
          row.name.startsWith('Mini-Tryout Gratis SKD CPNS ') ||
          (row.description ?? '').includes('PG TKP 126');
        if (!row.editionHighlights || row.editionHighlights.length === 0 || isLegacyVerboseSeed) {
          await db
            .update(examRules)
            .set({
              name: rule.name,
              description: rule.description,
              editionLabel: rule.editionLabel,
              editionHighlights: rule.editionHighlights,
              effectivePeriod: rule.effectivePeriod,
              updatedAt: new Date(),
            })
            .where(eq(examRules.id, row.id));
          rulesUpserted++;
        }
      }
    }
  }

  // 4. Seed Multi-Year Questions + Revision-Safe Content Sync (Batch-Optimized)
  const existingQuestions = await db
    .select({
      id: questions.id,
      questionGroupId: questions.questionGroupId,
      version: questions.version,
      subTopicId: questions.subTopicId,
      stem: questions.stem,
      explanation: questions.explanation,
      imageUrl: questions.imageUrl,
      imageAlt: questions.imageAlt,
      shuffleOptions: questions.shuffleOptions,
      difficulty: questions.difficulty,
      applicableEditions: questions.applicableEditions,
      status: questions.status,
      deletedAt: questions.deletedAt,
    })
    .from(questions);

  const allExistingOpts = await db.select().from(questionOptions);
  const existingOptsByQuestionId = new Map<string, typeof allExistingOpts>();
  for (const opt of allExistingOpts) {
    const arr = existingOptsByQuestionId.get(opt.questionId) ?? [];
    arr.push(opt);
    existingOptsByQuestionId.set(opt.questionId, arr);
  }

  const usageRows = await db
    .select({
      questionId: examSessionItems.questionId,
      usage: count(),
    })
    .from(examSessionItems)
    .groupBy(examSessionItems.questionId);
  const usageByQuestionId = new Map(usageRows.map((u) => [u.questionId, u.usage]));

  type ExistingQuestionRow = (typeof existingQuestions)[number];
  const existingByComposite = new Map<string, ExistingQuestionRow>();
  const stemCounts = new Map<string, number>();
  const existingByStem = new Map<string, ExistingQuestionRow>();
  const publishedGroupIds = new Set<string>();

  const shouldPreferRow = (candidate: ExistingQuestionRow, prev: ExistingQuestionRow | undefined) =>
    !prev ||
    (candidate.status === 'published' && prev.status !== 'published') ||
    candidate.version > prev.version;

  for (const row of existingQuestions) {
    if (row.status === 'published' && row.deletedAt === null) {
      publishedGroupIds.add(row.questionGroupId);
    }
    const normStem = normalizeStemForMatch(row.stem);
    const opts = existingOptsByQuestionId.get(row.id) ?? [];
    const compKey = `${normStem}||${buildOptionsSignature(opts)}`;
    if (shouldPreferRow(row, existingByComposite.get(compKey))) {
      existingByComposite.set(compKey, row);
    }
    stemCounts.set(normStem, (stemCounts.get(normStem) ?? 0) + 1);
    if (shouldPreferRow(row, existingByStem.get(normStem))) {
      existingByStem.set(normStem, row);
    }
  }

  // Count how many times each normStem appears in SEED_QUESTIONS to avoid colliding generic stems
  const seedStemCounts = new Map<string, number>();
  for (const q of SEED_QUESTIONS) {
    const ns = normalizeStemForMatch(q.stem);
    seedStemCounts.set(ns, (seedStemCounts.get(ns) ?? 0) + 1);
  }

  let questionsInserted = 0;
  let questionsUpdatedEditions = 0;
  let rationalesBackfilled = 0;

  const toBatchInsert: Array<{
    q: SeedQuestion;
    subTopicId: string;
    editions: string[];
  }> = [];

  for (const q of SEED_QUESTIONS) {
    const editions = q.applicableEditions ?? ['2026'];
    const normStem = normalizeStemForMatch(q.stem);
    const compKey = `${normStem}||${buildOptionsSignature(q.options)}`;

    let matched = existingByComposite.get(compKey);
    let matchedViaLegacyStem = false;

    // Fallback to stem-only match ONLY when the stem is unique in both seed & DB
    if (!matched && (seedStemCounts.get(normStem) ?? 0) === 1 && (stemCounts.get(normStem) ?? 0) <= 1) {
      matched = existingByStem.get(normStem);
    }

    if (!matched && q.legacyStems) {
      for (const leg of q.legacyStems) {
        const found = existingByStem.get(normalizeStemForMatch(leg));
        if (found) {
          matched = found;
          matchedViaLegacyStem = true;
          break;
        }
      }
    }

    const subTopic = subTopicByCode.get(q.subTopicCode);
    if (!subTopic) {
      throw new Error(`Missing sub-topic for code: ${q.subTopicCode}`);
    }

    if (matched) {
      // Respect manual admin revisions: if this archived version was superseded by a newer published version
      // in the same questionGroupId, leave both untouched instead of resurrecting or duplicating v1.
      if (matched.status === 'archived' && publishedGroupIds.has(matched.questionGroupId)) {
        continue;
      }

      const usageCount = usageByQuestionId.get(matched.id) ?? 0;
      const existingOpts = existingOptsByQuestionId.get(matched.id) ?? [];
      const existingOptByLabel = new Map(existingOpts.map((o) => [o.canonicalLabel, o]));

      const needsContentUpgrade =
        matchedViaLegacyStem ||
        matched.stem !== q.stem ||
        matched.explanation !== q.explanation ||
        (matched.imageUrl ?? null) !== (q.imageUrl ?? null) ||
        q.options.some((opt) => {
          const cur = existingOptByLabel.get(opt.canonicalLabel);
          return (
            !cur ||
            cur.optionText !== opt.optionText ||
            (cur.imageUrl ?? null) !== (opt.imageUrl ?? null)
          );
        });

      const needsMetaOrRationaleSync =
        matched.subTopicId !== subTopic.id ||
        matched.shuffleOptions !== q.shuffleOptions ||
        matched.status !== 'published' ||
        matched.deletedAt !== null ||
        !arraysEqual(matched.applicableEditions ?? [], editions) ||
        q.options.some((opt) => {
          const cur = existingOptByLabel.get(opt.canonicalLabel);
          return !cur || (cur.rationale ?? null) !== (opt.rationale ?? null);
        });

      // Fast path: already 100% up to date
      if (!needsContentUpgrade && !needsMetaOrRationaleSync) {
        continue;
      }

      if (needsContentUpgrade && usageCount > 0) {
        // Immutability guard: archive used version and create v+1 under the same questionGroupId
        const [maxVerRow] = await db
          .select({ maxVer: sql<number>`coalesce(max(${questions.version}), 0)` })
          .from(questions)
          .where(eq(questions.questionGroupId, matched.questionGroupId));
        const nextVersion = Number(maxVerRow?.maxVer ?? matched.version) + 1;

        await db
          .update(questions)
          .set({ status: 'archived', updatedAt: new Date() })
          .where(eq(questions.id, matched.id));

        const [revised] = await db
          .insert(questions)
          .values({
            questionGroupId: matched.questionGroupId,
            version: nextVersion,
            category: q.category,
            subTopicId: subTopic.id,
            stem: q.stem,
            imageUrl: q.imageUrl ?? null,
            imageAlt: q.imageAlt ?? null,
            shuffleOptions: q.shuffleOptions,
            difficulty: q.difficulty,
            applicableEditions: editions,
            status: 'published',
            explanation: q.explanation,
            createdBy: adminUser?.id ?? null,
          })
          .returning();

        if (revised) {
          await db.insert(questionOptions).values(
            q.options.map((opt, index) => ({
              questionId: revised.id,
              canonicalLabel: opt.canonicalLabel,
              displayOrder: index,
              optionText: opt.optionText,
              imageUrl: opt.imageUrl ?? null,
              scoreWeight: opt.scoreWeight,
              rationale: opt.rationale ?? null,
            })),
          );
          questionsInserted++;
        }
        continue;
      }

      // Unused question (or metadata/rationale-only refresh): safe to sync in place
      await db
        .update(questions)
        .set({
          subTopicId: subTopic.id,
          stem: q.stem,
          imageUrl: q.imageUrl ?? null,
          imageAlt: q.imageAlt ?? null,
          shuffleOptions: q.shuffleOptions,
          explanation: q.explanation,
          applicableEditions: editions,
          status: 'published',
          deletedAt: null,
          updatedAt: new Date(),
        })
        .where(eq(questions.id, matched.id));
      questionsUpdatedEditions++;

      for (const opt of q.options) {
        const cur = existingOptByLabel.get(opt.canonicalLabel);
        if (
          !cur ||
          cur.optionText !== opt.optionText ||
          (cur.imageUrl ?? null) !== (opt.imageUrl ?? null) ||
          (cur.rationale ?? null) !== (opt.rationale ?? null)
        ) {
          const updatedOpts = await db
            .update(questionOptions)
            .set({
              optionText: opt.optionText,
              imageUrl: opt.imageUrl ?? null,
              rationale: opt.rationale ?? null,
            })
            .where(
              and(
                eq(questionOptions.questionId, matched.id),
                eq(questionOptions.canonicalLabel, opt.canonicalLabel),
              ),
            )
            .returning({ id: questionOptions.id });
          rationalesBackfilled += updatedOpts.length;
        }
      }
      continue;
    }

    toBatchInsert.push({ q, subTopicId: subTopic.id, editions });
  }

  // Batch insert all brand-new questions (100 questions + 500 options per chunk)
  const BATCH_SIZE = 100;
  for (let i = 0; i < toBatchInsert.length; i += BATCH_SIZE) {
    const chunk = toBatchInsert.slice(i, i + BATCH_SIZE);
    const createdRows = await db
      .insert(questions)
      .values(
        chunk.map(({ q, subTopicId, editions }) => ({
          category: q.category,
          subTopicId,
          stem: q.stem,
          imageUrl: q.imageUrl ?? null,
          imageAlt: q.imageAlt ?? null,
          shuffleOptions: q.shuffleOptions,
          difficulty: q.difficulty,
          applicableEditions: editions,
          status: 'published' as const,
          version: 1,
          explanation: q.explanation,
          createdBy: adminUser?.id ?? null,
        })),
      )
      .returning({ id: questions.id });

    const optionValues: Array<typeof questionOptions.$inferInsert> = [];
    for (let idx = 0; idx < chunk.length; idx++) {
      const created = createdRows[idx];
      const item = chunk[idx];
      if (!created || !item) continue;
      item.q.options.forEach((opt, optIdx) => {
        optionValues.push({
          questionId: created.id,
          canonicalLabel: opt.canonicalLabel,
          displayOrder: optIdx,
          optionText: opt.optionText,
          imageUrl: opt.imageUrl ?? null,
          scoreWeight: opt.scoreWeight,
          rationale: opt.rationale ?? null,
        });
      });
    }

    if (optionValues.length > 0) {
      await db.insert(questionOptions).values(optionValues);
    }
    questionsInserted += createdRows.length;
  }

  return {
    subTopicsCount: allSubTopics.length,
    rulesUpserted,
    questionsInserted,
    questionsUpdatedEditions,
    rationalesBackfilled,
    adminEmail: env.SEED_ADMIN_EMAIL,
    userEmail: env.SEED_USER_EMAIL,
  };
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const conn = createDbConnection();
  runSeed(conn.db)
    .then((summary) => {
      console.log('Seed completed successfully:', summary);
      return conn.close();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      conn.close().finally(() => process.exit(1));
    });
}
