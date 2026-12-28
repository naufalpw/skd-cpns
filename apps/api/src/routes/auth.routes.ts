import type { FastifyInstance } from 'fastify';
import { loginSchema, registerSchema } from '@skd/shared';
import { clearAuthCookie, setAuthCookie } from '../middleware/auth';
import { SESSION_COOKIE_NAME, type createAuthService } from '../services/auth.service';

export function registerAuthRoutes(
  app: FastifyInstance,
  deps: { authService: ReturnType<typeof createAuthService> },
) {
  app.post(
    '/api/v1/auth/register',
    { config: { rateLimit: { max: 25, timeWindow: '1 minute' } } },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      const body = registerSchema.parse(request.body);
      const { user, session } = await deps.authService.register(body);
      setAuthCookie(reply, session.token, session.expiresAt);
      return reply.status(201).send({ user });
    },
  );

  app.post(
    '/api/v1/auth/login',
    { config: { rateLimit: { max: 25, timeWindow: '1 minute' } } },
    async (request, reply) => {
      reply.header('Cache-Control', 'no-store');
      const body = loginSchema.parse(request.body);
      const { user, session } = await deps.authService.login(body);
      setAuthCookie(reply, session.token, session.expiresAt);
      return reply.status(200).send({ user });
    },
  );

  app.post('/api/v1/auth/logout', async (request, reply) => {
    reply.header('Cache-Control', 'no-store');
    const rawToken = request.cookies[SESSION_COOKIE_NAME];
    await deps.authService.logout(rawToken);
    clearAuthCookie(reply);
    return reply.status(200).send({ ok: true });
  });

  app.get('/api/v1/auth/me', async (request, reply) => {
    reply.header('Cache-Control', 'no-store');
    return { user: request.actor.user };
  });
}
