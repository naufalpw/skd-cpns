import type { FastifyReply, FastifyRequest } from 'fastify';
import { ERROR_CODES } from '@skd/shared';
import { env } from '../config/env';
import { generateOpaqueToken, sha256Hex } from '../utils/crypto';
import { AppError } from '../utils/errors';
import {
  GUEST_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  type RequestActor,
} from '../services/auth.service';

declare module 'fastify' {
  interface FastifyRequest {
    actor: RequestActor;
  }
}

export function setAuthCookie(reply: FastifyReply, token: string, expiresAt: Date): void {
  reply.setCookie(SESSION_COOKIE_NAME, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    expires: expiresAt,
  });
}

export function clearAuthCookie(reply: FastifyReply): void {
  reply.clearCookie(SESSION_COOKIE_NAME, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
  });
}

export function ensureGuestTokenOnRequest(
  request: FastifyRequest,
  reply: FastifyReply,
): RequestActor {
  if (request.actor.user) {
    return request.actor;
  }
  if (request.actor.guestTokenHash) {
    return request.actor;
  }

  const rawGuestToken = generateOpaqueToken(24);
  const guestTokenHash = sha256Hex(rawGuestToken);
  const expiresAt = new Date(Date.now() + env.GUEST_COOKIE_TTL_DAYS * 24 * 60 * 60 * 1000);

  reply.setCookie(GUEST_COOKIE_NAME, rawGuestToken, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    expires: expiresAt,
  });

  request.actor = {
    user: null,
    guestTokenHash,
    rawGuestToken,
  };
  return request.actor;
}

export async function requireAuthenticatedUser(request: FastifyRequest): Promise<void> {
  if (!request.actor.user) {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Silakan login terlebih dahulu.');
  }
}

export async function requireAdminUser(request: FastifyRequest): Promise<void> {
  if (!request.actor.user) {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Silakan login sebagai admin terlebih dahulu.');
  }
  if (request.actor.user.role !== 'admin') {
    throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Akses khusus Administrator.');
  }
}
