import type { FastifyInstance } from 'fastify';
import { updateStudyProgressSchema } from '@skd/shared';
import { requireAuthenticatedUser } from '../middleware/auth';
import type { createStudyProgressService } from '../services/study-progress.service';

export function registerStudyRoutes(
  app: FastifyInstance,
  deps: {
    studyProgressService: ReturnType<typeof createStudyProgressService>;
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
}
