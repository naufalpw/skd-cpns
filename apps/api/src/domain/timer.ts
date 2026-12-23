export function computeExpiresAt(startedAt: Date, durationSeconds: number): Date {
  return new Date(startedAt.getTime() + durationSeconds * 1000);
}

/**
 * Checks whether an incoming answer save is still accepted under server-authoritative timing.
 * Includes a documented thin network latency grace window (`graceSeconds`).
 */
export function isWithinSaveWindow(now: Date, expiresAt: Date, graceSeconds: number): boolean {
  return now.getTime() <= expiresAt.getTime() + graceSeconds * 1000;
}

export function isExpiredPastGrace(now: Date, expiresAt: Date, graceSeconds: number): boolean {
  return !isWithinSaveWindow(now, expiresAt, graceSeconds);
}

export function isPastHardExpiry(now: Date, expiresAt: Date): boolean {
  return now.getTime() >= expiresAt.getTime();
}

export function computeRemainingSeconds(now: Date, expiresAt: Date): number {
  const diffMs = expiresAt.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / 1000));
}
