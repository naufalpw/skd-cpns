import type { FastifyInstance } from 'fastify';
import { loginSchema, registerSchema } from '@skd/shared';
import { clearAuthCookie, setAuthCookie } from '../middleware/auth';
import { SESSION_COOKIE_NAME, type createAuthService } from '../services/auth.service';

export function registerAuthRoutes(
  app: FastifyInstance,
  deps: { authService: ReturnType<typeof createAuthService> },
) {
  app.post('/api/v1/auth/register', async (request, reply) => {
    const body = registerSchema.parse(request.body);
    const { user, session } = await deps.authService.register(body);
    setAuthCookie(reply, session.token, session.expiresAt);
    return reply.status(201).send({ user });
  });

  app.post('/api/v1/auth/login', async (request, reply) => {
    const body = loginSchema.parse(request.body);
    const { user, session } = await deps.authService.login(body);
    setAuthCookie(reply, session.token, session.expiresAt);
    return reply.status(200).send({ user });
  });

  app.post('/api/v1/auth/logout', async (request, reply) => {
    const rawToken = request.cookies[SESSION_COOKIE_NAME];
    await deps.authService.logout(rawToken);
    clearAuthCookie(reply);
    return reply.status(200).send({ ok: true });
  });

  app.get('/api/v1/auth/me', async (request) => {
    return { user: request.actor.user };
  });
}
