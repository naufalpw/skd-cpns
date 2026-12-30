import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import {
  practiceScopeKeySchema,
  updatePracticeProgressSchema,
  updateStudyProgressSchema,
} from '@skd/shared';
import { requireAuthenticatedUser } from '../middleware/auth';
import type { createPracticeProgressService } from '../services/practice-progress.service';
import type { createStudyProgressService } from '../services/study-progress.service';

const scopeKeyParamSchema = z.object({
  scopeKey: practiceScopeKeySchema,
});

export function registerStudyRoutes(
  app: FastifyInstance,
  deps: {
    studyProgressService: ReturnType<typeof createStudyProgressService>;
    practiceProgressService: ReturnType<typeof createPracticeProgressService>;
  },
) {
  app.get(
    '/api/v1/me/study-progress',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      const completedKeys = await deps.studyProgressService.getCompletedKeys(
        request.actor.user!.id,
      );
      return { completedKeys };
    },
  );

  app.put(
    '/api/v1/me/study-progress',
    { preHandler: [requireAuthenticatedUser] },
    async (request) => {
      const body = updateStudyProgressSchema.parse(request.body);
      const userId = request.actor.user!.id;

      const completedKeys =
        'completedKeys' in body
          ? await deps.studyProgressService.mergeCompletedKeys(userId, body.completedKeys)
          : await deps.studyProgressService.setItemCompleted(userId, body.itemKey, body.completed);

      return { completedKeys };
    },
  );

  // Synced practice & submaterial quiz progress (separate scopes for SKB primary, SKB supporting, SKD submaterial quiz)
  app.get(
    '/api/v1/me/practice-progress',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      const scopes = await deps.practiceProgressService.getAllScopes(request.actor.user!.id);
      return { scopes };
    },
  );

  app.put(
    '/api/v1/me/practice-progress/:scopeKey',
    { preHandler: [requireAuthenticatedUser] },
    async (request) => {
      const { scopeKey } = scopeKeyParamSchema.parse(request.params);
      const body = updatePracticeProgressSchema.parse(request.body);
      const snapshot = await deps.practiceProgressService.mergeScopeAnswers(
        request.actor.user!.id,
        scopeKey,
        body.answers,
      );
      return { scopeKey, ...snapshot };
    },
  );

  app.delete(
    '/api/v1/me/practice-progress/:scopeKey',
    { preHandler: [requireAuthenticatedUser] },
    async (request) => {
      const { scopeKey } = scopeKeyParamSchema.parse(request.params);
      return deps.practiceProgressService.resetScope(request.actor.user!.id, scopeKey);
    },
  );
}
