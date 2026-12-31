import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import {
  skbBatchSaveAnswersSchema,
  skbCreateSessionSchema,
  skbImportLegacySchema,
} from '@skd/shared';
import { requireAuthenticatedUser } from '../middleware/auth';
import type { createSkbSessionService } from '../services/skb-session.service';

const uuidParamSchema = z.object({ id: z.string().uuid() });
const reviewQuerySchema = z.object({
  filter: z.enum(['all', 'wrong', 'empty', 'doubtful']).optional(),
  moduleId: z.string().trim().min(1).max(80).optional(),
});
const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(50).optional(),
});

export function registerSkbSessionRoutes(
  app: FastifyInstance,
  deps: {
    skbSessionService: ReturnType<typeof createSkbSessionService>;
  },
) {
  app.get(
    '/api/v1/skb/packages',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      return deps.skbSessionService.listSkbPackages(request.actor);
    },
  );

  app.post(
    '/api/v1/skb/sessions',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      const body = skbCreateSessionSchema.parse(request.body);
      const created = await deps.skbSessionService.createSession(request.actor, body);
      return reply.status(201).send(created);
    },
  );

  app.post(
    '/api/v1/skb/sessions/import-legacy',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      const body = skbImportLegacySchema.parse(request.body);
      const imported = await deps.skbSessionService.importLegacySession(request.actor, body);
      return reply.status(201).send(imported);
    },
  );

  app.get(
    '/api/v1/skb/sessions/:id',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      const { id } = uuidParamSchema.parse(request.params);
      return deps.skbSessionService.getSessionForExam(id, request.actor);
    },
  );

  app.put(
    '/api/v1/skb/sessions/:id/answers',
    { preHandler: [requireAuthenticatedUser] },
    async (request) => {
      const { id } = uuidParamSchema.parse(request.params);
      const body = skbBatchSaveAnswersSchema.parse(request.body);
      return deps.skbSessionService.saveAnswersBatch(
        id,
        request.actor,
        body.items,
        body.currentIndex,
      );
    },
  );

  app.post(
    '/api/v1/skb/sessions/:id/submit',
    { preHandler: [requireAuthenticatedUser] },
    async (request) => {
      const { id } = uuidParamSchema.parse(request.params);
      return deps.skbSessionService.submitSession(id, request.actor);
    },
  );

  app.get(
    '/api/v1/skb/sessions/:id/result',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      const { id } = uuidParamSchema.parse(request.params);
      return deps.skbSessionService.getSessionResult(id, request.actor);
    },
  );

  app.get(
    '/api/v1/skb/sessions/:id/review',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      const { id } = uuidParamSchema.parse(request.params);
      const query = reviewQuerySchema.parse(request.query);
      return deps.skbSessionService.getSessionReview(id, request.actor, query);
    },
  );

  app.get(
    '/api/v1/me/skb-sessions',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      const query = paginationQuerySchema.parse(request.query);
      return deps.skbSessionService.getUserSessions(
        request.actor.user!.id,
        query.page,
        query.pageSize,
      );
    },
  );
}
