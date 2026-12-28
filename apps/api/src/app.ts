import Fastify, { type FastifyInstance } from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import { ZodError } from 'zod';
import { ERROR_CODES } from '@skd/shared';
import { env } from './config/env';
import type { AppDatabase } from './db/index';
import { registerAdminRoutes } from './routes/admin.routes';
import { registerAuthRoutes } from './routes/auth.routes';
import { registerMetaRoutes } from './routes/meta.routes';
import { registerSessionRoutes } from './routes/session.routes';
import { registerStudyRoutes } from './routes/study.routes';
import { createAnalyticsService } from './services/analytics.service';
import {
  createAuthService,
  GUEST_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from './services/auth.service';
import { createQuestionService } from './services/question.service';
import { createReportService } from './services/report.service';
import { createRuleService } from './services/rule.service';
import { createSessionService, type SessionServiceOptions } from './services/session.service';
import { createStorageProvider, type StorageProvider } from './services/storage.service';
import { createStudyProgressService } from './services/study-progress.service';
import { sha256Hex } from './utils/crypto';
import { AppError } from './utils/errors';

export interface BuildAppOptions {
  db: AppDatabase;
  storage?: StorageProvider;
  sessionOptions?: SessionServiceOptions;
  enableRateLimit?: boolean;
  logger?: boolean;
}

export async function buildApp(options: BuildAppOptions): Promise<FastifyInstance> {
  const app = Fastify({
    logger: options.logger ?? false,
    trustProxy: true,
  });

  const storage = options.storage ?? createStorageProvider();

  await app.register(helmet, {
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  });

  const allowedOrigins = new Set(
    env.APP_ORIGIN.split(',')
      .map((o) => o.trim())
      .filter(Boolean),
  );
  const vercelHosts = new Set(
    [process.env.VERCEL_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
      .filter((h): h is string => Boolean(h))
      .map((h) => h.replace(/^https?:\/\//, '').trim()),
  );

  await app.register(cors, {
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.has(origin) || env.NODE_ENV !== 'production') {
        cb(null, true);
        return;
      }
      try {
        const parsedHost = new URL(origin).host;
        if (vercelHosts.has(parsedHost)) {
          cb(null, true);
          return;
        }
      } catch {
        // Invalid origin string falls through to reject
      }
      cb(new Error('Origin tidak diizinkan oleh CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  await app.register(cookie, {
    secret: env.COOKIE_SECRET,
  });

  await app.register(multipart, {
    limits: {
      fileSize: Math.max(env.MAX_UPLOAD_SIZE_BYTES, 10 * 1024 * 1024),
      files: 1,
    },
  });

  if (options.enableRateLimit ?? env.NODE_ENV !== 'test') {
    await app.register(rateLimit, {
      max: 300,
      timeWindow: '1 minute',
    });
  }

  // Instantiate services
  const authService = createAuthService(options.db);
  const ruleService = createRuleService(options.db);
  const sessionService = createSessionService(options.db, options.sessionOptions);
  const questionService = createQuestionService(options.db, storage);
  const reportService = createReportService(options.db);
  const analyticsService = createAnalyticsService(options.db);
  const studyProgressService = createStudyProgressService(options.db);

  // Resolve actor (authenticated user and/or guest token) on every request
  app.addHook('preHandler', async (request) => {
    const rawSessionToken = request.cookies[SESSION_COOKIE_NAME];
    const rawGuestToken = request.cookies[GUEST_COOKIE_NAME] ?? null;
    const user = await authService.resolveUserByToken(rawSessionToken);

    request.actor = {
      user,
      rawGuestToken,
      guestTokenHash: rawGuestToken ? sha256Hex(rawGuestToken) : null,
    };
  });

  // Register route modules
  registerMetaRoutes(app, {
    db: options.db,
    storage,
    ruleService,
    clock: options.sessionOptions?.clock,
  });
  registerAuthRoutes(app, { authService });
  registerSessionRoutes(app, { sessionService, reportService, analyticsService });
  registerStudyRoutes(app, { studyProgressService });
  registerAdminRoutes(app, {
    questionService,
    ruleService,
    reportService,
    analyticsService,
    storage,
  });

  // Unified Error Handler
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      });
    }

    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: error.issues[0]?.message ?? 'Input tidak valid.',
          details: error.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        },
      });
    }

    const fastifyStatus =
      typeof (error as { statusCode?: unknown }).statusCode === 'number'
        ? (error as { statusCode: number }).statusCode
        : 500;

    if (fastifyStatus < 500) {
      return reply.status(fastifyStatus).send({
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: error instanceof Error ? error.message : 'Permintaan tidak valid.',
        },
      });
    }

    app.log.error(error);
    return reply.status(500).send({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Terjadi kesalahan internal pada server.',
      },
    });
  });

  return app;
}
