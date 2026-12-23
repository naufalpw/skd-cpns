import { and, eq, gt } from 'drizzle-orm';
import { ERROR_CODES, type UserRole } from '@skd/shared';
import { env } from '../config/env';
import type { AppDatabase } from '../db/index';
import { authSessions, users } from '../db/schema';
import { generateOpaqueToken, hashPassword, sha256Hex, verifyPassword } from '../utils/crypto';
import { AppError } from '../utils/errors';

export const SESSION_COOKIE_NAME = 'skd_session';
export const GUEST_COOKIE_NAME = 'skd_guest';

export interface AuthUserDto {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface RequestActor {
  user: AuthUserDto | null;
  guestTokenHash: string | null;
  rawGuestToken: string | null;
}

export function createAuthService(db: AppDatabase) {
  async function createSessionForUser(userId: string): Promise<{ token: string; expiresAt: Date }> {
    const token = generateOpaqueToken(32);
    const tokenHash = sha256Hex(token);
    const expiresAt = new Date(Date.now() + env.SESSION_COOKIE_TTL_DAYS * 24 * 60 * 60 * 1000);

    await db.insert(authSessions).values({
      userId,
      tokenHash,
      expiresAt,
    });

    return { token, expiresAt };
  }

  async function register(input: { name: string; email: string; password: string }) {
    const email = input.email.trim().toLowerCase();
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
    if (existing.length > 0) {
      throw new AppError(409, ERROR_CODES.CONFLICT, 'Email sudah terdaftar. Silakan login.');
    }

    const passwordHash = await hashPassword(input.password);
    const [created] = await db
      .insert(users)
      .values({
        name: input.name.trim(),
        email,
        passwordHash,
        role: 'user',
      })
      .returning();

    if (!created) {
      throw new AppError(500, ERROR_CODES.VALIDATION_ERROR, 'Gagal membuat akun pengguna.');
    }

    const session = await createSessionForUser(created.id);
    const user: AuthUserDto = {
      id: created.id,
      email: created.email,
      name: created.name,
      role: created.role,
      createdAt: created.createdAt.toISOString(),
    };
    return { user, session };
  }

  async function login(input: { email: string; password: string }) {
    const email = input.email.trim().toLowerCase();
    const [found] = await db.select().from(users).where(eq(users.email, email));
    if (!found) {
      throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Email atau password salah.');
    }

    const valid = await verifyPassword(input.password, found.passwordHash);
    if (!valid) {
      throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Email atau password salah.');
    }

    const session = await createSessionForUser(found.id);
    const user: AuthUserDto = {
      id: found.id,
      email: found.email,
      name: found.name,
      role: found.role,
      createdAt: found.createdAt.toISOString(),
    };
    return { user, session };
  }

  async function logout(rawToken: string | undefined): Promise<void> {
    if (!rawToken) return;
    const tokenHash = sha256Hex(rawToken);
    await db.delete(authSessions).where(eq(authSessions.tokenHash, tokenHash));
  }

  async function resolveUserByToken(rawToken: string | undefined): Promise<AuthUserDto | null> {
    if (!rawToken) return null;
    const tokenHash = sha256Hex(rawToken);
    const now = new Date();

    const rows = await db
      .select({
        user: users,
        sessionExpiresAt: authSessions.expiresAt,
      })
      .from(authSessions)
      .innerJoin(users, eq(authSessions.userId, users.id))
      .where(and(eq(authSessions.tokenHash, tokenHash), gt(authSessions.expiresAt, now)))
      .limit(1);

    const match = rows[0];
    if (!match) return null;

    return {
      id: match.user.id,
      email: match.user.email,
      name: match.user.name,
      role: match.user.role,
      createdAt: match.user.createdAt.toISOString(),
    };
  }

  return {
    register,
    login,
    logout,
    resolveUserByToken,
  };
}
