import { and, eq } from 'drizzle-orm';
import type { PracticeAnswerValue } from '@skd/shared';
import type { AppDatabase } from '../db/index';
import { userPracticeProgress } from '../db/schema';

export interface PracticeProgressScopeSnapshot {
  answers: Record<string, PracticeAnswerValue>;
  updatedAt: string;
}

export function createPracticeProgressService(db: AppDatabase) {
  async function getAllScopes(
    userId: string,
  ): Promise<Record<string, PracticeProgressScopeSnapshot>> {
    const rows = await db
      .select()
      .from(userPracticeProgress)
      .where(eq(userPracticeProgress.userId, userId));

    const result: Record<string, PracticeProgressScopeSnapshot> = {};
    for (const row of rows) {
      result[row.scopeKey] = {
        answers: row.answersJson ?? {},
        updatedAt: row.updatedAt.toISOString(),
      };
    }
    return result;
  }

  async function mergeScopeAnswers(
    userId: string,
    scopeKey: string,
    incomingAnswers: Record<string, PracticeAnswerValue>,
  ): Promise<PracticeProgressScopeSnapshot> {
    const now = new Date();
    return db.transaction(async (tx) => {
      const existingRows = await tx
        .select()
        .from(userPracticeProgress)
        .where(
          and(
            eq(userPracticeProgress.userId, userId),
            eq(userPracticeProgress.scopeKey, scopeKey),
          ),
        )
        .for('update');

      const existing = existingRows[0];
      const merged: Record<string, PracticeAnswerValue> = {
        ...(existing?.answersJson ?? {}),
        ...incomingAnswers,
      };

      await tx
        .insert(userPracticeProgress)
        .values({
          userId,
          scopeKey,
          answersJson: merged,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [userPracticeProgress.userId, userPracticeProgress.scopeKey],
          set: {
            answersJson: merged,
            updatedAt: now,
          },
        });

      return {
        answers: merged,
        updatedAt: now.toISOString(),
      };
    });
  }

  async function resetScope(userId: string, scopeKey: string): Promise<{ scopeKey: string; reset: true }> {
    await db
      .delete(userPracticeProgress)
      .where(
        and(
          eq(userPracticeProgress.userId, userId),
          eq(userPracticeProgress.scopeKey, scopeKey),
        ),
      );
    return { scopeKey, reset: true };
  }

  return {
    getAllScopes,
    mergeScopeAnswers,
    resetScope,
  };
}
