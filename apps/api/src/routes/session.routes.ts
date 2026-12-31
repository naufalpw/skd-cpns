import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import {
  batchSaveAnswersSchema,
  CATEGORIES,
  createReportSchema,
  createSessionSchema,
  drillCheckItemSchema,
  type Category,
} from '@skd/shared';
import { requireAuthenticatedUser } from '../middleware/auth';
import type { createAnalyticsService } from '../services/analytics.service';
import type { createReportService } from '../services/report.service';
import type { createSessionService } from '../services/session.service';

const uuidParamSchema = z.object({ id: z.string().uuid() });
const sessionItemParamSchema = z.object({
  id: z.string().uuid(),
  itemId: z.string().uuid(),
});
const reviewQuerySchema = z.object({
  filter: z.enum(['all', 'wrong', 'empty', 'doubtful']).optional(),
  category: z.enum(CATEGORIES).optional(),
});
const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(50).optional(),
});

export function registerSessionRoutes(
  app: FastifyInstance,
  deps: {
    sessionService: ReturnType<typeof createSessionService>;
    reportService: ReturnType<typeof createReportService>;
    analyticsService: ReturnType<typeof createAnalyticsService>;
  },
) {
  app.post(
    '/api/v1/sessions',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      const body = createSessionSchema.parse(request.body);
      const created = await deps.sessionService.createSession(request.actor, body);
      return reply.status(201).send(created);
    },
  );

  app.get(
    '/api/v1/sessions/:id',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      const { id } = uuidParamSchema.parse(request.params);
      return deps.sessionService.getSessionForCat(id, request.actor);
    },
  );

  app.put(
    '/api/v1/sessions/:id/answers',
    { preHandler: [requireAuthenticatedUser] },
    async (request) => {
      const { id } = uuidParamSchema.parse(request.params);
      const body = batchSaveAnswersSchema.parse(request.body);
      return deps.sessionService.saveAnswersBatch(id, request.actor, body.items);
    },
  );

  app.post(
    '/api/v1/sessions/:id/items/:itemId/check',
    { preHandler: [requireAuthenticatedUser] },
    async (request) => {
      const { id, itemId } = sessionItemParamSchema.parse(request.params);
      const body = drillCheckItemSchema.parse(request.body);
      return deps.sessionService.checkDrillItem(id, itemId, request.actor, body);
    },
  );

  app.post(
    '/api/v1/sessions/:id/submit',
    { preHandler: [requireAuthenticatedUser] },
    async (request) => {
      const { id } = uuidParamSchema.parse(request.params);
      return deps.sessionService.submitSession(id, request.actor);
    },
  );

  app.get(
    '/api/v1/sessions/:id/result',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      const { id } = uuidParamSchema.parse(request.params);
      return deps.sessionService.getSessionResult(id, request.actor);
    },
  );

  app.get(
    '/api/v1/sessions/:id/review',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      const { id } = uuidParamSchema.parse(request.params);
      const query = reviewQuerySchema.parse(request.query);
      return deps.sessionService.getSessionReview(id, request.actor, {
        filter: query.filter,
        category: query.category as Category | undefined,
      });
    },
  );

  app.post(
    '/api/v1/sessions/:id/items/:itemId/report',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      const { id, itemId } = sessionItemParamSchema.parse(request.params);
      const body = createReportSchema.parse(request.body);
      const created = await deps.reportService.createSessionItemReport({
        sessionId: id,
        itemId,
        actor: request.actor,
        reason: body.reason,
        description: body.description,
      });
      return reply.status(201).send(created);
    },
  );

  // Authenticated participant history & analytics
  app.get(
    '/api/v1/me/sessions',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      const query = paginationQuerySchema.parse(request.query);
      return deps.analyticsService.getUserSessions(
        request.actor.user!.id,
        query.page,
        query.pageSize,
      );
    },
  );

  app.get(
    '/api/v1/me/analytics',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      return deps.analyticsService.getUserAnalytics(request.actor.user!.id);
    },
  );
}
