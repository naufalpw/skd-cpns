import fs from 'node:fs/promises';
import path from 'node:path';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import {
  CATEGORIES,
  ERROR_CODES,
  examRuleUpsertSchema,
  QUESTION_STATUSES,
  questionStatusPatchSchema,
  questionUpsertSchema,
  REPORT_STATUSES,
  updateReportSchema,
} from '@skd/shared';
import { REPO_ROOT } from '../config/env';
import { requireAdminUser } from '../middleware/auth';
import type { createAnalyticsService } from '../services/analytics.service';
import type { createQuestionService } from '../services/question.service';
import type { createReportService } from '../services/report.service';
import type { createRuleService } from '../services/rule.service';
import type { StorageProvider } from '../services/storage.service';
import { AppError } from '../utils/errors';

const uuidParamSchema = z.object({ id: z.string().uuid() });

const listQuestionsQuerySchema = z.object({
  category: z.enum(CATEGORIES).optional(),
  subTopicId: z.string().uuid().optional(),
  status: z.enum(QUESTION_STATUSES).optional(),
  edition: z.string().trim().min(2).max(32).optional(),
  search: z.string().optional(),
  includeArchived: z
    .string()
    .optional()
    .transform((v) => v === 'true' || v === '1'),
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
});

const listReportsQuerySchema = z.object({
  status: z.enum(REPORT_STATUSES).optional(),
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
});

const importQuerySchema = z.object({
  dryRun: z
    .string()
    .optional()
    .transform((v) => v === 'true' || v === '1'),
});

const templateQuerySchema = z.object({
  format: z.enum(['csv', 'json']).default('csv'),
});

export function registerAdminRoutes(
  app: FastifyInstance,
  deps: {
    questionService: ReturnType<typeof createQuestionService>;
    ruleService: ReturnType<typeof createRuleService>;
    reportService: ReturnType<typeof createReportService>;
    analyticsService: ReturnType<typeof createAnalyticsService>;
    storage: StorageProvider;
  },
) {
  app.register(async (adminApp) => {
    adminApp.addHook('preHandler', requireAdminUser);
    adminApp.addHook('onSend', async (_request, reply, payload) => {
      reply.header('Cache-Control', 'no-store');
      return payload;
    });

    // Dashboard overview (always bypass public TTL cache for real-time admin stats)
    adminApp.get('/api/v1/admin/dashboard', async () => {
      const [summary, taxonomy, rules] = await Promise.all([
        deps.analyticsService.getAdminDashboardSummary(),
        deps.ruleService.getTaxonomyWithCounts(undefined, { bypassCache: true }),
        deps.ruleService.getActiveRules({ bypassCache: true }),
      ]);
      return {
        ...summary,
        categoryTotals: taxonomy.categoryTotals,
        totalPublished: taxonomy.totalPublished,
        activeRules: {
          fullCat: rules.fullCat,
          miniTryout: rules.miniTryout,
        },
      };
    });

    // --- Questions CRUD & Versioning ---
    adminApp.get('/api/v1/admin/questions', async (request) => {
      const query = listQuestionsQuerySchema.parse(request.query);
      return deps.questionService.listQuestions(query);
    });

    adminApp.get('/api/v1/admin/questions/import/template', async (request, reply) => {
      const { format } = templateQuerySchema.parse(request.query);
      const filename =
        format === 'json' ? 'questions-import-template.json' : 'questions-import-template.csv';
      const filePath = path.join(REPO_ROOT, 'templates', filename);
      const content = await fs.readFile(filePath);
      reply.header(
        'Content-Type',
        format === 'json' ? 'application/json; charset=utf-8' : 'text/csv; charset=utf-8',
      );
      reply.header('Content-Disposition', `attachment; filename="${filename}"`);
      return reply.send(content);
    });

    adminApp.post('/api/v1/admin/questions/import', async (request, reply) => {
      const { dryRun } = importQuerySchema.parse(request.query);
      const file = await request.file();
      if (!file) {
        throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'File import wajib diunggah.');
      }
      const buffer = await file.toBuffer();
      const result = await deps.questionService.bulkImport({
        buffer,
        filename: file.filename,
        mimeType: file.mimetype,
        dryRun: Boolean(dryRun),
        adminUserId: request.actor.user!.id,
      });

      const statusCode = !dryRun && result.errorCount > 0 ? 422 : 200;
      return reply.status(statusCode).send(result);
    });

    adminApp.get('/api/v1/admin/questions/:id', async (request) => {
      const { id } = uuidParamSchema.parse(request.params);
      return deps.questionService.getQuestionDetail(id);
    });

    adminApp.post('/api/v1/admin/questions', async (request, reply) => {
      const body = questionUpsertSchema.parse(request.body);
      const created = await deps.questionService.createQuestion(body, request.actor.user!.id);
      return reply.status(201).send(created);
    });

    adminApp.put('/api/v1/admin/questions/:id', async (request) => {
      const { id } = uuidParamSchema.parse(request.params);
      const body = questionUpsertSchema.parse(request.body);
      return deps.questionService.updateQuestion(id, body, request.actor.user!.id);
    });

    adminApp.patch('/api/v1/admin/questions/:id/status', async (request) => {
      const { id } = uuidParamSchema.parse(request.params);
      const body = questionStatusPatchSchema.parse(request.body);
      return deps.questionService.patchStatus(id, body.status);
    });

    adminApp.delete('/api/v1/admin/questions/:id', async (request) => {
      const { id } = uuidParamSchema.parse(request.params);
      return deps.questionService.softDeleteQuestion(id);
    });

    // --- Figural Media Upload & Listing ---
    adminApp.get('/api/v1/admin/media/figural', async () => {
      const items = await deps.storage.listFiguralAssets();
      return { items };
    });

    adminApp.post('/api/v1/admin/media/figural', async (request, reply) => {
      const file = await request.file();
      if (!file) {
        throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'File gambar figural wajib diunggah.');
      }
      const buffer = await file.toBuffer();
      const saved = await deps.storage.saveFiguralUpload(file.filename, buffer);
      return reply.status(201).send(saved);
    });

    // --- Exam Rules Management ---
    adminApp.get('/api/v1/admin/rules', async () => {
      const items = await deps.ruleService.listRules();
      return { items };
    });

    adminApp.post('/api/v1/admin/rules', async (request, reply) => {
      const body = examRuleUpsertSchema.parse(request.body);
      const created = await deps.ruleService.createRule(body, request.actor.user!.id);
      return reply.status(201).send(created);
    });

    adminApp.put('/api/v1/admin/rules/:id', async (request) => {
      const { id } = uuidParamSchema.parse(request.params);
      const body = examRuleUpsertSchema.parse(request.body);
      return deps.ruleService.updateRule(id, body);
    });

    adminApp.patch('/api/v1/admin/rules/:id/activate', async (request) => {
      const { id } = uuidParamSchema.parse(request.params);
      return deps.ruleService.activateRule(id);
    });

    // --- Question Reports Queue ---
    adminApp.get('/api/v1/admin/reports', async (request) => {
      const query = listReportsQuerySchema.parse(request.query);
      return deps.reportService.listReports(query);
    });

    adminApp.patch('/api/v1/admin/reports/:id', async (request) => {
      const { id } = uuidParamSchema.parse(request.params);
      const body = updateReportSchema.parse(request.body);
      return deps.reportService.updateReport(id, body, request.actor.user!.id);
    });
  });
}
