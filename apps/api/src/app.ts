import Fastify, { type FastifyInstance } from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import { ZodError } from 'zod';
import { ERROR_CODES, getDefaultSkbTryoutCatalog, type SkbTryoutCatalog } from '@skd/shared';
import { env } from './config/env';
import type { AppDatabase } from './db/index';
import { registerAdminRoutes } from './routes/admin.routes';
import { registerAuthRoutes } from './routes/auth.routes';
import { registerMetaRoutes } from './routes/meta.routes';
import { registerSessionRoutes } from './routes/session.routes';
import { registerSkbSessionRoutes } from './routes/skb-session.routes';
import { registerStudyRoutes } from './routes/study.routes';
import { createAnalyticsService } from './services/analytics.service';
import {
  createAuthService,
  GUEST_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from './services/auth.service';
import { createPracticeProgressService } from './services/practice-progress.service';
import { createQuestionService } from './services/question.service';
import { createReportService } from './services/report.service';
import { createRuleService } from './services/rule.service';
import { createSessionService, type SessionServiceOptions } from './services/session.service';
import { createSkbSessionService } from './services/skb-session.service';
import { createStorageProvider, type StorageProvider } from './services/storage.service';
import { createStudyProgressService } from './services/study-progress.service';
import { createTryoutPackageService } from './services/tryout-package.service';
import { sha256Hex } from './utils/crypto';
import { AppError } from './utils/errors';

export interface BuildAppOptions {
  db: AppDatabase;
  storage?: StorageProvider;
  sessionOptions?: SessionServiceOptions;
  skbCatalog?: SkbTryoutCatalog;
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
      errorResponseBuilder: (_req, context) => ({
        statusCode: 429,
        error: {
          code: ERROR_CODES.RATE_LIMITED,
          message: `Terlalu banyak permintaan. Coba lagi dalam ${Math.max(1, Math.ceil(context.ttl / 1000))} detik.`,
        },
      }),
    });
  }

  // Expose request ID for observability & support tracing
  app.addHook('onSend', async (request, reply, payload) => {
    reply.header('x-request-id', request.id);
    return payload;
  });

  // Instantiate services
  const authService = createAuthService(options.db);
  const ruleService = createRuleService(options.db);
  const sessionService = createSessionService(options.db, options.sessionOptions);
  const tryoutPackageService = createTryoutPackageService(options.db, {
    clock: options.sessionOptions?.clock,
    networkGraceSeconds: options.sessionOptions?.networkGraceSeconds,
    finalizeExpiredSession: (sessionId) =>
      sessionService.finalizeSession(sessionId, 'auto_submitted'),
  });
  const skbSessionService = createSkbSessionService(options.db, {
    clock: options.sessionOptions?.clock,
    networkGraceSeconds: options.sessionOptions?.networkGraceSeconds,
    catalog: options.skbCatalog ?? getDefaultSkbTryoutCatalog(),
  });
  const questionService = createQuestionService(options.db, storage, {
    onCatalogMutated: () => ruleService.invalidateCache(),
  });
  const reportService = createReportService(options.db);
  const analyticsService = createAnalyticsService(options.db);
  const studyProgressService = createStudyProgressService(options.db);
  const practiceProgressService = createPracticeProgressService(options.db);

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
    tryoutPackageService,
    clock: options.sessionOptions?.clock,
  });
  registerAuthRoutes(app, { authService });
  registerSessionRoutes(app, { sessionService, reportService, analyticsService });
  registerSkbSessionRoutes(app, { skbSessionService });
  registerStudyRoutes(app, { studyProgressService, practiceProgressService });
  registerAdminRoutes(app, {
    questionService,
    ruleService,
    reportService,
    analyticsService,
    storage,
  });

  // Unified 404 Not Found Handler
  app.setNotFoundHandler((request, reply) => {
    return reply.status(404).send({
      error: {
        code: ERROR_CODES.NOT_FOUND,
        message: 'Endpoint tidak ditemukan.',
        requestId: request.id,
      },
    });
  });

  // Helper to extract underlying PostgreSQL / Node network error code (including Drizzle cause)
  const extractDriverErrorCode = (err: unknown): string | undefined => {
    if (!err || typeof err !== 'object') return undefined;
    const rec = err as { code?: unknown; cause?: unknown };
    if (typeof rec.code === 'string') return rec.code;
    if (rec.cause && typeof rec.cause === 'object') {
      const causeCode = (rec.cause as { code?: unknown }).code;
      if (typeof causeCode === 'string') return causeCode;
    }
    return undefined;
  };

  // Unified Error Handler
  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
          requestId: request.id,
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
          requestId: request.id,
        },
      });
    }

    // Fastify & plugin specific error codes
    const fastifyErr = error as { statusCode?: unknown; code?: unknown; message?: unknown };
    const fastifyCode = typeof fastifyErr.code === 'string' ? fastifyErr.code : '';
    const fastifyStatus =
      typeof fastifyErr.statusCode === 'number' ? fastifyErr.statusCode : 500;

    if (fastifyStatus === 429) {
      return reply.status(429).send({
        error: {
          code: ERROR_CODES.RATE_LIMITED,
          message: 'Terlalu banyak permintaan. Coba lagi dalam beberapa detik.',
          requestId: request.id,
        },
      });
    }

    if (
      fastifyStatus === 413 ||
      fastifyCode === 'FST_REQ_FILE_TOO_LARGE' ||
      fastifyCode === 'FST_ERR_CTP_BODY_TOO_LARGE'
    ) {
      return reply.status(413).send({
        error: {
          code: ERROR_CODES.PAYLOAD_TOO_LARGE,
          message: 'Ukuran data atau file melebihi batas maksimum.',
          requestId: request.id,
        },
      });
    }

    if (
      fastifyCode === 'FST_ERR_CTP_INVALID_JSON_BODY' ||
      fastifyCode === 'FST_ERR_CTP_EMPTY_JSON_BODY'
    ) {
      return reply.status(400).send({
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Format JSON permintaan tidak valid.',
          requestId: request.id,
        },
      });
    }

    // PostgreSQL & transient connection errors
    const driverCode = extractDriverErrorCode(error);
    if (driverCode === '23505') {
      return reply.status(409).send({
        error: {
          code: ERROR_CODES.CONFLICT,
          message: 'Data sudah ada dan tidak boleh duplikat.',
          requestId: request.id,
        },
      });
    }
    if (driverCode === '22P02') {
      return reply.status(400).send({
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: 'Format parameter tidak valid.',
          requestId: request.id,
        },
      });
    }
    if (driverCode === '23503') {
      return reply.status(409).send({
        error: {
          code: ERROR_CODES.CONFLICT,
          message: 'Data sedang digunakan oleh entitas lain.',
          requestId: request.id,
        },
      });
    }
    if (
      driverCode === '57014' ||
      driverCode === '53300' ||
      driverCode === '08006' ||
      driverCode === '08001' ||
      driverCode === 'ECONNREFUSED' ||
      driverCode === 'ETIMEDOUT' ||
      driverCode === 'ENOTFOUND'
    ) {
      app.log.error(error);
      reply.header('Retry-After', '3');
      return reply.status(503).send({
        error: {
          code: ERROR_CODES.SERVICE_UNAVAILABLE,
          message: 'Layanan database sedang sibuk. Silakan coba beberapa saat lagi.',
          requestId: request.id,
        },
      });
    }

    if (fastifyStatus < 500) {
      return reply.status(fastifyStatus).send({
        error: {
          code: ERROR_CODES.VALIDATION_ERROR,
          message: error instanceof Error ? error.message : 'Permintaan tidak valid.',
          requestId: request.id,
        },
      });
    }

    app.log.error(error);
    return reply.status(500).send({
      error: {
        code: ERROR_CODES.INTERNAL_ERROR,
        message: 'Terjadi kesalahan internal pada server.',
        requestId: request.id,
      },
    });
  });

  return app;
}
