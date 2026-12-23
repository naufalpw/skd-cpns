import { and, count, desc, eq } from 'drizzle-orm';
import {
  ERROR_CODES,
  type ReportReason,
  type ReportStatus,
} from '@skd/shared';
import type { AppDatabase } from '../db/index';
import {
  examSessionItems,
  examSessions,
  questionReports,
  questions,
  subTopics,
  users,
} from '../db/schema';
import { AppError } from '../utils/errors';
import type { RequestActor } from './auth.service';

export function createReportService(db: AppDatabase) {
  async function createSessionItemReport(params: {
    sessionId: string;
    itemId: string;
    actor: RequestActor;
    reason: ReportReason;
    description: string;
  }) {
    const [session] = await db
      .select()
      .from(examSessions)
      .where(eq(examSessions.id, params.sessionId))
      .limit(1);

    if (!session) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Sesi ujian tidak ditemukan.');
    }

    // Ownership verification
    if (session.userId) {
      if (!params.actor.user || params.actor.user.id !== session.userId) {
        throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Akses sesi ditolak.');
      }
    } else if (
      !session.guestTokenHash ||
      session.guestTokenHash !== params.actor.guestTokenHash
    ) {
      throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Akses sesi guest ditolak.');
    }

    const [item] = await db
      .select()
      .from(examSessionItems)
      .where(
        and(
          eq(examSessionItems.id, params.itemId),
          eq(examSessionItems.sessionId, session.id),
        ),
      )
      .limit(1);

    if (!item) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Butir soal tidak ditemukan di sesi ini.');
    }

    if (session.status === 'in_progress' && !item.isRevealed) {
      throw new AppError(
        403,
        ERROR_CODES.FORBIDDEN,
        'Laporan soal hanya dapat dikirim setelah pembahasan terbuka.',
      );
    }

    const [created] = await db
      .insert(questionReports)
      .values({
        questionId: item.questionId,
        sessionId: session.id,
        reporterUserId: params.actor.user?.id ?? null,
        reason: params.reason,
        description: params.description,
        status: 'open',
      })
      .returning();

    if (!created) {
      throw new AppError(500, ERROR_CODES.VALIDATION_ERROR, 'Gagal mengirim laporan soal.');
    }

    return {
      id: created.id,
      questionId: created.questionId,
      reason: created.reason,
      description: created.description,
      status: created.status,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async function listReports(params: { status?: ReportStatus; page?: number; pageSize?: number }) {
    const page = Math.max(1, params.page ?? 1);
    const pageSize = Math.min(100, Math.max(1, params.pageSize ?? 20));
    const offset = (page - 1) * pageSize;

    const whereClause = params.status ? eq(questionReports.status, params.status) : undefined;

    const [totalRow] = await db
      .select({ value: count() })
      .from(questionReports)
      .where(whereClause);

    const rows = await db
      .select({
        report: questionReports,
        question: {
          id: questions.id,
          category: questions.category,
          stem: questions.stem,
          version: questions.version,
          status: questions.status,
        },
        subTopicName: subTopics.name,
        reporterName: users.name,
        reporterEmail: users.email,
      })
      .from(questionReports)
      .innerJoin(questions, eq(questionReports.questionId, questions.id))
      .innerJoin(subTopics, eq(questions.subTopicId, subTopics.id))
      .leftJoin(users, eq(questionReports.reporterUserId, users.id))
      .where(whereClause)
      .orderBy(desc(questionReports.createdAt))
      .limit(pageSize)
      .offset(offset);

    return {
      page,
      pageSize,
      total: totalRow?.value ?? 0,
      items: rows.map(({ report, question, subTopicName, reporterName, reporterEmail }) => ({
        id: report.id,
        questionId: report.questionId,
        sessionId: report.sessionId,
        reason: report.reason,
        description: report.description,
        status: report.status,
        adminNote: report.adminNote,
        resolvedAt: report.resolvedAt?.toISOString() ?? null,
        createdAt: report.createdAt.toISOString(),
        reporter: reporterEmail ? { name: reporterName, email: reporterEmail } : null,
        question: {
          ...question,
          subTopicName,
        },
      })),
    };
  }

  async function updateReport(
    reportId: string,
    payload: { status: ReportStatus; adminNote?: string | null },
    adminUserId: string,
  ) {
    const [existing] = await db
      .select()
      .from(questionReports)
      .where(eq(questionReports.id, reportId))
      .limit(1);

    if (!existing) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Laporan soal tidak ditemukan.');
    }

    const isClosing = payload.status === 'resolved' || payload.status === 'dismissed';
    const now = new Date();

    const [updated] = await db
      .update(questionReports)
      .set({
        status: payload.status,
        adminNote: payload.adminNote !== undefined ? payload.adminNote : existing.adminNote,
        resolvedBy: isClosing ? adminUserId : existing.resolvedBy,
        resolvedAt: isClosing ? now : existing.resolvedAt,
        updatedAt: now,
      })
      .where(eq(questionReports.id, reportId))
      .returning();

    if (!updated) {
      throw new AppError(500, ERROR_CODES.VALIDATION_ERROR, 'Gagal memperbarui laporan.');
    }

    return {
      ...updated,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
      resolvedAt: updated.resolvedAt?.toISOString() ?? null,
    };
  }

  return {
    createSessionItemReport,
    listReports,
    updateReport,
  };
}
