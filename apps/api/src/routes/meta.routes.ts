import type { FastifyInstance } from 'fastify';
import { sql } from 'drizzle-orm';
import type { AppDatabase } from '../db/index';
import { requireAuthenticatedUser } from '../middleware/auth';
import type { StorageProvider } from '../services/storage.service';
import type { createRuleService } from '../services/rule.service';
import type { createTryoutPackageService } from '../services/tryout-package.service';

export function registerMetaRoutes(
  app: FastifyInstance,
  deps: {
    db: AppDatabase;
    storage: StorageProvider;
    ruleService: ReturnType<typeof createRuleService>;
    tryoutPackageService: ReturnType<typeof createTryoutPackageService>;
    clock?: () => Date;
  },
) {
  const getNow = deps.clock ?? (() => new Date());

  app.get('/api/v1/health', async (_request, reply) => {
    reply.header('Cache-Control', 'no-store');
    await deps.db.execute(sql`SELECT 1`);
    return {
      status: 'ok',
      serverNow: getNow().toISOString(),
    };
  });

  app.get(
    '/api/v1/taxonomy',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'private, max-age=30');
      reply.header('Vary', 'Origin');
      const query = request.query as { edition?: string };
      const edition =
        typeof query?.edition === 'string' && query.edition.trim() ? query.edition.trim() : undefined;
      return deps.ruleService.getTaxonomyWithCounts(edition);
    },
  );

  app.get('/api/v1/rules/active', async (_request, reply) => {
    reply.header('Cache-Control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=300');
    reply.header('Vary', 'Origin');
    return deps.ruleService.getActiveRules();
  });

  app.get(
    '/api/v1/tryout-packages',
    { preHandler: [requireAuthenticatedUser] },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      return deps.tryoutPackageService.listTryoutPackages(request.actor);
    },
  );

  // Safe static media handler for figural SVG/images
  app.get('/media/*', async (request, reply) => {
    const rawWildcard = (request.params as { '*': string })['*'];
    if (!rawWildcard) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Media tidak ditemukan.' } });
    }
    const found = await deps.storage.readByMediaPath(rawWildcard);
    if (!found) {
      return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Media tidak ditemukan.' } });
    }

    reply.header('Content-Type', found.mimeType);
    reply.header('Cache-Control', 'public, max-age=86400');
    reply.header('Cross-Origin-Resource-Policy', 'cross-origin');
    reply.header('X-Content-Type-Options', 'nosniff');
    return reply.send(found.buffer);
  });
}
