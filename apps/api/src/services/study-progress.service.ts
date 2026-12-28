import { and, eq } from 'drizzle-orm';
import type { AppDatabase } from '../db/index';
import { userStudyProgress } from '../db/schema';

export function createStudyProgressService(db: AppDatabase) {
  async function getCompletedKeys(userId: string): Promise<string[]> {
    const rows = await db
      .select({ itemKey: userStudyProgress.itemKey })
      .from(userStudyProgress)
      .where(and(eq(userStudyProgress.userId, userId), eq(userStudyProgress.completed, true)));
    return rows.map((r) => r.itemKey).sort();
  }

  async function setItemCompleted(
    userId: string,
    itemKey: string,
    completed: boolean,
  ): Promise<string[]> {
    const now = new Date();
    if (completed) {
      await db
        .insert(userStudyProgress)
        .values({
          userId,
          itemKey,
          completed: true,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [userStudyProgress.userId, userStudyProgress.itemKey],
          set: { completed: true, updatedAt: now },
        });
    } else {
      await db
        .delete(userStudyProgress)
        .where(and(eq(userStudyProgress.userId, userId), eq(userStudyProgress.itemKey, itemKey)));
    }
    return getCompletedKeys(userId);
  }

  async function mergeCompletedKeys(userId: string, keys: string[]): Promise<string[]> {
    const uniqueKeys = Array.from(new Set(keys));
    if (uniqueKeys.length > 0) {
      const now = new Date();
      await db
        .insert(userStudyProgress)
        .values(
          uniqueKeys.map((itemKey) => ({
            userId,
            itemKey,
            completed: true,
            updatedAt: now,
          })),
        )
        .onConflictDoUpdate({
          target: [userStudyProgress.userId, userStudyProgress.itemKey],
          set: { completed: true, updatedAt: now },
        });
    }
    return getCompletedKeys(userId);
  }

  return {
    getCompletedKeys,
    setItemCompleted,
    mergeCompletedKeys,
  };
}
