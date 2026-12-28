import { and, asc, count, desc, eq, ilike, inArray, isNull, or, sql } from 'drizzle-orm';
import {
  CANONICAL_LABELS,
  ERROR_CODES,
  type BulkImportResult,
  type CanonicalLabel,
  type Category,
  type Difficulty,
  type QuestionStatus,
} from '@skd/shared';
import type { AppDatabase } from '../db/index';
import {
  examSessionItems,
  questionOptions,
  questions,
  subTopics,
} from '../db/schema';
import {
  parseImportFile,
  validateImportRows,
  type SubTopicLookup,
} from '../domain/import-validator';
import { AppError } from '../utils/errors';
import type { StorageProvider } from './storage.service';

export interface QuestionUpsertPayload {
  category: Category;
  subTopicId: string;
  stem: string;
  imageUrl?: string | null;
  imageAlt?: string | null;
  shuffleOptions: boolean;
  difficulty: Difficulty;
  status: QuestionStatus;
  applicableEditions?: string[];
  explanation: string;
  options: Array<{
    canonicalLabel: CanonicalLabel;
    optionText: string;
    imageUrl?: string | null;
    scoreWeight: number;
    rationale?: string | null;
  }>;
}

export interface QuestionServiceOptions {
  onCatalogMutated?: () => void;
}

export function createQuestionService(
  db: AppDatabase,
  storage: StorageProvider,
  opts: QuestionServiceOptions = {},
) {
  const notifyCatalogMutated = () => {
    opts.onCatalogMutated?.();
  };
  async function assertSubTopicMatchesCategory(subTopicId: string, category: Category) {
    const [st] = await db
      .select()
      .from(subTopics)
      .where(eq(subTopics.id, subTopicId))
      .limit(1);
    if (!st) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Sub-topik tidak ditemukan.');
    }
    if (st.category !== category) {
      throw new AppError(
        400,
        ERROR_CODES.VALIDATION_ERROR,
        `Sub-topik "${st.name}" termasuk kategori ${st.category}, bukan ${category}.`,
      );
    }
    return st;
  }

  async function listQuestions(params: {
    category?: Category;
    subTopicId?: string;
    status?: QuestionStatus;
    edition?: string;
    search?: string;
    includeArchived?: boolean;
    page?: number;
    pageSize?: number;
  }) {
    const page = Math.max(1, params.page ?? 1);
    const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 20));
    const offset = (page - 1) * pageSize;

    const conditions = [];
    if (!params.includeArchived) {
      conditions.push(isNull(questions.deletedAt));
      if (!params.status) {
        conditions.push(sql`${questions.status} != 'archived'`);
      }
    }
    if (params.category) conditions.push(eq(questions.category, params.category));
    if (params.subTopicId) conditions.push(eq(questions.subTopicId, params.subTopicId));
    if (params.status) conditions.push(eq(questions.status, params.status));
    if (params.edition && params.edition.trim() && params.edition.toUpperCase() !== 'ALL') {
      const ed = params.edition.trim();
      conditions.push(sql`${questions.applicableEditions} @> ARRAY[${ed}]::text[]`);
    }
    if (params.search && params.search.trim()) {
      const pattern = `%${params.search.trim()}%`;
      conditions.push(or(ilike(questions.stem, pattern), ilike(questions.explanation, pattern)));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalRow] = await db
      .select({ value: count() })
      .from(questions)
      .where(whereClause);

    const rows = await db
      .select({
        question: questions,
        subTopicName: subTopics.name,
        subTopicCode: subTopics.code,
      })
      .from(questions)
      .innerJoin(subTopics, eq(questions.subTopicId, subTopics.id))
      .where(whereClause)
      .orderBy(desc(questions.updatedAt))
      .limit(pageSize)
      .offset(offset);

    const ids = rows.map((r) => r.question.id);
    const usageCounts = new Map<string, number>();
    if (ids.length > 0) {
      const usageRows = await db
        .select({
          questionId: examSessionItems.questionId,
          usage: count(),
        })
        .from(examSessionItems)
        .where(inArray(examSessionItems.questionId, ids))
        .groupBy(examSessionItems.questionId);
      for (const u of usageRows) {
        usageCounts.set(u.questionId, u.usage);
      }
    }

    return {
      page,
      pageSize,
      total: totalRow?.value ?? 0,
      items: rows.map(({ question, subTopicName, subTopicCode }) => ({
        id: question.id,
        questionGroupId: question.questionGroupId,
        version: question.version,
        status: question.status,
        category: question.category,
        subTopicId: question.subTopicId,
        subTopicCode,
        subTopicName,
        stem: question.stem,
        imageUrl: question.imageUrl,
        imageAlt: question.imageAlt,
        shuffleOptions: question.shuffleOptions,
        difficulty: question.difficulty,
        applicableEditions: question.applicableEditions,
        usageCount: usageCounts.get(question.id) ?? 0,
        createdAt: question.createdAt.toISOString(),
        updatedAt: question.updatedAt.toISOString(),
        deletedAt: question.deletedAt?.toISOString() ?? null,
      })),
    };
  }

  async function getQuestionDetail(questionId: string) {
    const [row] = await db
      .select({
        question: questions,
        subTopicName: subTopics.name,
        subTopicCode: subTopics.code,
      })
      .from(questions)
      .innerJoin(subTopics, eq(questions.subTopicId, subTopics.id))
      .where(eq(questions.id, questionId))
      .limit(1);

    if (!row) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Soal tidak ditemukan.');
    }

    const opts = await db
      .select()
      .from(questionOptions)
      .where(eq(questionOptions.questionId, questionId))
      .orderBy(asc(questionOptions.displayOrder));

    const [usage] = await db
      .select({ value: count() })
      .from(examSessionItems)
      .where(eq(examSessionItems.questionId, questionId));

    const versions = await db
      .select({
        id: questions.id,
        version: questions.version,
        status: questions.status,
        updatedAt: questions.updatedAt,
        deletedAt: questions.deletedAt,
      })
      .from(questions)
      .where(eq(questions.questionGroupId, row.question.questionGroupId))
      .orderBy(desc(questions.version));

    return {
      ...row.question,
      subTopicName: row.subTopicName,
      subTopicCode: row.subTopicCode,
      usageCount: usage?.value ?? 0,
      createdAt: row.question.createdAt.toISOString(),
      updatedAt: row.question.updatedAt.toISOString(),
      deletedAt: row.question.deletedAt?.toISOString() ?? null,
      options: opts,
      versions: versions.map((v) => ({
        ...v,
        updatedAt: v.updatedAt.toISOString(),
        deletedAt: v.deletedAt?.toISOString() ?? null,
      })),
    };
  }

  async function createQuestion(payload: QuestionUpsertPayload, adminUserId: string) {
    await assertSubTopicMatchesCategory(payload.subTopicId, payload.category);

    const orderedOptions = [...payload.options].sort(
      (a, b) => CANONICAL_LABELS.indexOf(a.canonicalLabel) - CANONICAL_LABELS.indexOf(b.canonicalLabel),
    );

    const editions =
      payload.applicableEditions && payload.applicableEditions.length > 0
        ? [...new Set(payload.applicableEditions.map((e) => e.trim()).filter(Boolean))]
        : ['2026'];

    const createdId = await db.transaction(async (tx) => {
      const [q] = await tx
        .insert(questions)
        .values({
          category: payload.category,
          subTopicId: payload.subTopicId,
          stem: payload.stem,
          imageUrl: payload.imageUrl || null,
          imageAlt: payload.imageAlt || null,
          shuffleOptions: payload.shuffleOptions,
          difficulty: payload.difficulty,
          status: payload.status,
          applicableEditions: editions,
          version: 1,
          explanation: payload.explanation,
          createdBy: adminUserId,
        })
        .returning();

      if (!q) {
        throw new AppError(500, ERROR_CODES.VALIDATION_ERROR, 'Gagal menyimpan soal.');
      }

      await tx.insert(questionOptions).values(
        orderedOptions.map((opt, idx) => ({
          questionId: q.id,
          canonicalLabel: opt.canonicalLabel,
          displayOrder: idx,
          optionText: opt.optionText,
          imageUrl: opt.imageUrl || null,
          scoreWeight: opt.scoreWeight,
          rationale: opt.rationale || null,
        })),
      );

      return q.id;
    });

    notifyCatalogMutated();
    return getQuestionDetail(createdId);
  }

  /**
   * Versioning & Immutability Guard:
   * - If the question has ever appeared in any exam session OR is already published,
   *   we NEVER overwrite it in place: we create a new version (version + 1) under the
   *   same questionGroupId and archive the previous version so past session snapshots stay intact.
   * - Otherwise (unused draft/review), we update in place.
   */
  async function updateQuestion(
    questionId: string,
    payload: QuestionUpsertPayload,
    adminUserId: string,
  ) {
    await assertSubTopicMatchesCategory(payload.subTopicId, payload.category);

    const [existing] = await db
      .select()
      .from(questions)
      .where(eq(questions.id, questionId))
      .limit(1);

    if (!existing) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Soal tidak ditemukan.');
    }

    const [usageRow] = await db
      .select({ value: count() })
      .from(examSessionItems)
      .where(eq(examSessionItems.questionId, questionId));
    const usageCount = usageRow?.value ?? 0;

    const orderedOptions = [...payload.options].sort(
      (a, b) => CANONICAL_LABELS.indexOf(a.canonicalLabel) - CANONICAL_LABELS.indexOf(b.canonicalLabel),
    );

    const editions =
      payload.applicableEditions && payload.applicableEditions.length > 0
        ? [...new Set(payload.applicableEditions.map((e) => e.trim()).filter(Boolean))]
        : existing.applicableEditions;

    const mustCreateNewRevision = usageCount > 0 || existing.status === 'published';

    if (mustCreateNewRevision) {
      const newId = await db.transaction(async (tx) => {
        const [maxVerRow] = await tx
          .select({ maxVer: sql<number>`coalesce(max(${questions.version}), 0)` })
          .from(questions)
          .where(eq(questions.questionGroupId, existing.questionGroupId));

        const nextVersion = Number(maxVerRow?.maxVer ?? existing.version) + 1;

        // Archive previous version (do NOT delete or mutate its content/options!)
        await tx
          .update(questions)
          .set({ status: 'archived', updatedAt: new Date() })
          .where(eq(questions.id, existing.id));

        const [created] = await tx
          .insert(questions)
          .values({
            questionGroupId: existing.questionGroupId,
            version: nextVersion,
            status: payload.status === 'archived' ? 'draft' : payload.status,
            category: payload.category,
            subTopicId: payload.subTopicId,
            stem: payload.stem,
            imageUrl: payload.imageUrl || null,
            imageAlt: payload.imageAlt || null,
            shuffleOptions: payload.shuffleOptions,
            difficulty: payload.difficulty,
            applicableEditions: editions,
            explanation: payload.explanation,
            createdBy: adminUserId,
          })
          .returning();

        if (!created) {
          throw new AppError(500, ERROR_CODES.VALIDATION_ERROR, 'Gagal membuat revisi soal baru.');
        }

        await tx.insert(questionOptions).values(
          orderedOptions.map((opt, idx) => ({
            questionId: created.id,
            canonicalLabel: opt.canonicalLabel,
            displayOrder: idx,
            optionText: opt.optionText,
            imageUrl: opt.imageUrl || null,
            scoreWeight: opt.scoreWeight,
            rationale: opt.rationale || null,
          })),
        );

        return created.id;
      });

      notifyCatalogMutated();
      const detail = await getQuestionDetail(newId);
      return {
        revisionCreated: true,
        archivedPreviousId: existing.id,
        question: detail,
      };
    }

    // Safe in-place update for unused draft/review question
    await db.transaction(async (tx) => {
      await tx
        .update(questions)
        .set({
          category: payload.category,
          subTopicId: payload.subTopicId,
          stem: payload.stem,
          imageUrl: payload.imageUrl || null,
          imageAlt: payload.imageAlt || null,
          shuffleOptions: payload.shuffleOptions,
          difficulty: payload.difficulty,
          status: payload.status,
          applicableEditions: editions,
          explanation: payload.explanation,
          updatedAt: new Date(),
        })
        .where(eq(questions.id, existing.id));

      await tx.delete(questionOptions).where(eq(questionOptions.questionId, existing.id));
      await tx.insert(questionOptions).values(
        orderedOptions.map((opt, idx) => ({
          questionId: existing.id,
          canonicalLabel: opt.canonicalLabel,
          displayOrder: idx,
          optionText: opt.optionText,
          imageUrl: opt.imageUrl || null,
          scoreWeight: opt.scoreWeight,
          rationale: opt.rationale || null,
        })),
      );
    });

    notifyCatalogMutated();
    const detail = await getQuestionDetail(existing.id);
    return {
      revisionCreated: false,
      archivedPreviousId: null,
      question: detail,
    };
  }

  async function patchStatus(questionId: string, nextStatus: QuestionStatus) {
    const [existing] = await db
      .select()
      .from(questions)
      .where(eq(questions.id, questionId))
      .limit(1);
    if (!existing) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Soal tidak ditemukan.');
    }

    await db
      .update(questions)
      .set({
        status: nextStatus,
        deletedAt: nextStatus === 'archived' ? existing.deletedAt : null,
        updatedAt: new Date(),
      })
      .where(eq(questions.id, questionId));

    notifyCatalogMutated();
    return getQuestionDetail(questionId);
  }

  /**
   * Soft delete ONLY: preserves historical exam_session_items referential integrity.
   */
  async function softDeleteQuestion(questionId: string) {
    const [existing] = await db
      .select()
      .from(questions)
      .where(eq(questions.id, questionId))
      .limit(1);
    if (!existing) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Soal tidak ditemukan.');
    }

    const now = new Date();
    await db
      .update(questions)
      .set({
        status: 'archived',
        deletedAt: now,
        updatedAt: now,
      })
      .where(eq(questions.id, questionId));

    notifyCatalogMutated();
    return { id: questionId, status: 'archived', deletedAt: now.toISOString() };
  }

  async function bulkImport(params: {
    buffer: Buffer;
    filename: string;
    mimeType?: string;
    dryRun: boolean;
    adminUserId: string;
  }): Promise<BulkImportResult> {
    let rawRows;
    try {
      rawRows = await parseImportFile(params.buffer, params.filename, params.mimeType);
    } catch (err) {
      throw new AppError(
        400,
        ERROR_CODES.INVALID_IMPORT,
        err instanceof Error ? err.message : 'File import tidak dapat dibaca.',
      );
    }

    if (rawRows.length === 0) {
      throw new AppError(400, ERROR_CODES.INVALID_IMPORT, 'File import tidak berisi baris soal.');
    }

    const allSubTopics = await db.select().from(subTopics).where(eq(subTopics.isActive, true));
    const subTopicsByCode = new Map<string, SubTopicLookup>(
      allSubTopics.map((s) => [
        s.code.toUpperCase(),
        { id: s.id, code: s.code, category: s.category, name: s.name },
      ]),
    );

    const validation = await validateImportRows({
      rows: rawRows,
      subTopicsByCode,
      storage,
    });

    const preview = validation.validRows.slice(0, 20).map((r) => ({
      row: r.row,
      category: r.category,
      subTopicCode: r.subTopicCode,
      stemPreview: r.stem.length > 90 ? `${r.stem.slice(0, 90)}...` : r.stem,
      shuffleOptions: r.shuffleOptions,
      applicableEditions: r.applicableEditions,
      status: r.status,
    }));

    // Strict all-or-nothing integrity: do NOT insert anything if there are validation errors or dryRun=true
    if (params.dryRun || validation.errors.length > 0) {
      return {
        dryRun: params.dryRun,
        totalRows: validation.totalRows,
        validCount: validation.validRows.length,
        errorCount: validation.errors.length,
        errors: validation.errors,
        importedCount: 0,
        importedIds: [],
        preview,
      };
    }

    const importedIds = await db.transaction(async (tx) => {
      const ids: string[] = [];
      for (const item of validation.validRows) {
        const [created] = await tx
          .insert(questions)
          .values({
            category: item.category,
            subTopicId: item.subTopicId,
            stem: item.stem,
            imageUrl: item.imageUrl,
            imageAlt: item.imageAlt,
            shuffleOptions: item.shuffleOptions,
            difficulty: item.difficulty,
            status: item.status,
            applicableEditions: item.applicableEditions,
            version: 1,
            explanation: item.explanation,
            createdBy: params.adminUserId,
          })
          .returning({ id: questions.id });

        if (!created) continue;

        await tx.insert(questionOptions).values(
          item.options.map((opt) => ({
            questionId: created.id,
            canonicalLabel: opt.canonicalLabel,
            displayOrder: opt.displayOrder,
            optionText: opt.optionText,
            imageUrl: opt.imageUrl,
            scoreWeight: opt.scoreWeight,
            rationale: opt.rationale,
          })),
        );

        ids.push(created.id);
      }
      return ids;
    });

    if (importedIds.length > 0) {
      notifyCatalogMutated();
    }

    return {
      dryRun: false,
      totalRows: validation.totalRows,
      validCount: validation.validRows.length,
      errorCount: 0,
      errors: [],
      importedCount: importedIds.length,
      importedIds,
      preview,
    };
  }

  return {
    listQuestions,
    getQuestionDetail,
    createQuestion,
    updateQuestion,
    patchStatus,
    softDeleteQuestion,
    bulkImport,
  };
}
