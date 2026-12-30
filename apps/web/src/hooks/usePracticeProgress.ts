import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { PracticeAnswerValue } from '@skd/shared';
import { apiFetch } from '../api/client';
import type { PracticeProgressResponse } from '../api/types';
import { useAuth } from '../context/AuthContext';

export type PracticeSyncStatus = 'local' | 'saving' | 'synced' | 'error' | 'memory_only';

function buildLocalKey(userId: string | undefined, scopeKey: string): string {
  return `cpns-practice-v2:${userId ?? 'guest'}:${scopeKey}`;
}

function readLocalAnswers(storageKey: string): {
  answers: Record<string, PracticeAnswerValue>;
  storageBlocked: boolean;
} {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { answers: {}, storageBlocked: false };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { answers: {}, storageBlocked: false };
    }
    const out: Record<string, PracticeAnswerValue> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (
        (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 4) ||
        (typeof v === 'string' && ['A', 'B', 'C', 'D', 'E'].includes(v))
      ) {
        out[k] = v as PracticeAnswerValue;
      }
    }
    return { answers: out, storageBlocked: false };
  } catch {
    return { answers: {}, storageBlocked: true };
  }
}

function writeLocalAnswers(
  storageKey: string,
  answers: Record<string, PracticeAnswerValue>,
): boolean {
  try {
    if (Object.keys(answers).length === 0) {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, JSON.stringify(answers));
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Reliable practice & submaterial quiz progress hook:
 * - Persists locally in localStorage (with safe in-memory fallback if storage is blocked).
 * - Automatically syncs & merges with user account via `/api/v1/me/practice-progress` when logged in.
 * - Keeps primary vs supporting vs SKD quiz scopes strictly isolated.
 */
export function usePracticeProgress(
  scopeKey: string,
  validQuestionIds: readonly string[],
  legacyLocalStorageKeys: readonly string[] = [],
) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const validSet = useMemo(() => new Set(validQuestionIds), [validQuestionIds]);
  const storageKey = buildLocalKey(user?.id, scopeKey);

  const [answers, setAnswers] = useState<Record<string, PracticeAnswerValue>>({});
  const [storageBlocked, setStorageBlocked] = useState(false);
  const [syncStatus, setSyncStatus] = useState<PracticeSyncStatus>(user ? 'synced' : 'local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const mergedForScopeRef = useRef<string | null>(null);

  const filterValid = useCallback(
    (raw: Record<string, PracticeAnswerValue>): Record<string, PracticeAnswerValue> => {
      const next: Record<string, PracticeAnswerValue> = {};
      for (const [qId, val] of Object.entries(raw)) {
        if (validSet.has(qId)) next[qId] = val;
      }
      return next;
    },
    [validSet],
  );

  // Load local state (+ optional legacy key migration) on scope/user change
  useEffect(() => {
    const primary = readLocalAnswers(storageKey);
    let combined = { ...primary.answers };
    let blocked = primary.storageBlocked;

    for (const legacyKey of legacyLocalStorageKeys) {
      const leg = readLocalAnswers(legacyKey);
      if (leg.storageBlocked) blocked = true;
      combined = { ...leg.answers, ...combined };
    }

    const filtered = filterValid(combined);
    setAnswers(filtered);
    setStorageBlocked(blocked);
    setSyncError(null);
    setSyncStatus(blocked && !user ? 'memory_only' : user ? 'synced' : 'local');
    mergedForScopeRef.current = null;
  }, [storageKey, user, filterValid, legacyLocalStorageKeys.join('|')]);

  const { data: serverData } = useQuery({
    queryKey: ['me', 'practice-progress'],
    queryFn: () => apiFetch<PracticeProgressResponse>('/api/v1/me/practice-progress'),
    enabled: Boolean(user),
    staleTime: 60_000,
  });

  // Merge local + server answers once per user+scope when logged in
  useEffect(() => {
    if (!user || !serverData) return;
    const mergeTag = `${user.id}:${scopeKey}`;
    if (mergedForScopeRef.current === mergeTag) return;
    mergedForScopeRef.current = mergeTag;

    const serverScope = filterValid(serverData.scopes[scopeKey]?.answers ?? {});
    const localState = readLocalAnswers(storageKey);
    const localFiltered = filterValid(localState.answers);

    // Also pull guest progress from this browser so work done before login isn't lost
    const guestState = readLocalAnswers(buildLocalKey(undefined, scopeKey));
    const guestFiltered = filterValid(guestState.answers);

    const merged: Record<string, PracticeAnswerValue> = {
      ...guestFiltered,
      ...localFiltered,
      ...serverScope,
    };

    const hasUnsyncedLocal = Object.entries({ ...guestFiltered, ...localFiltered }).some(
      ([k, v]) => serverScope[k] !== v,
    );

    setAnswers(merged);
    writeLocalAnswers(storageKey, merged);

    if (hasUnsyncedLocal && Object.keys(merged).length > 0) {
      setSyncStatus('saving');
      void apiFetch<{ scopeKey: string; answers: Record<string, PracticeAnswerValue>; updatedAt: string }>(
        `/api/v1/me/practice-progress/${encodeURIComponent(scopeKey)}`,
        {
          method: 'PUT',
          json: { answers: merged },
        },
      )
        .then((res) => {
          const clean = filterValid(res.answers);
          setAnswers(clean);
          writeLocalAnswers(storageKey, clean);
          setSyncStatus('synced');
          queryClient.setQueryData<PracticeProgressResponse>(['me', 'practice-progress'], (prev) => ({
            scopes: {
              ...(prev?.scopes ?? {}),
              [scopeKey]: { answers: clean, updatedAt: res.updatedAt },
            },
          }));
        })
        .catch(() => {
          setSyncStatus('error');
          setSyncError('Progres tersimpan di perangkat ini, namun gagal disinkronkan ke akun.');
        });
    } else {
      setSyncStatus('synced');
    }
  }, [user, serverData, scopeKey, storageKey, filterValid, queryClient]);

  const setAnswer = useCallback(
    (questionId: string, value: PracticeAnswerValue) => {
      if (!validSet.has(questionId)) return;

      setAnswers((prev) => {
        const next = { ...prev, [questionId]: value };
        const ok = writeLocalAnswers(storageKey, next);
        if (!ok) {
          setStorageBlocked(true);
          if (!user) setSyncStatus('memory_only');
        }
        return next;
      });

      if (user) {
        setSyncStatus('saving');
        setSyncError(null);
        void apiFetch<{ scopeKey: string; answers: Record<string, PracticeAnswerValue>; updatedAt: string }>(
          `/api/v1/me/practice-progress/${encodeURIComponent(scopeKey)}`,
          {
            method: 'PUT',
            json: { answers: { [questionId]: value } },
          },
        )
          .then((res) => {
            setSyncStatus('synced');
            queryClient.setQueryData<PracticeProgressResponse>(
              ['me', 'practice-progress'],
              (prev) => ({
                scopes: {
                  ...(prev?.scopes ?? {}),
                  [scopeKey]: { answers: res.answers, updatedAt: res.updatedAt },
                },
              }),
            );
          })
          .catch(() => {
            setSyncStatus('error');
            setSyncError('Jawaban tersimpan di perangkat ini, namun gagal tersimpan ke akun.');
          });
      }
    },
    [validSet, storageKey, user, scopeKey, queryClient],
  );

  const resetAnswers = useCallback(async () => {
    setAnswers({});
    const ok = writeLocalAnswers(storageKey, {});
    if (!ok) setStorageBlocked(true);
    for (const legacyKey of legacyLocalStorageKeys) {
      try {
        localStorage.removeItem(legacyKey);
      } catch {
        // Ignore storage errors
      }
    }

    if (user) {
      setSyncStatus('saving');
      setSyncError(null);
      try {
        await apiFetch(`/api/v1/me/practice-progress/${encodeURIComponent(scopeKey)}`, {
          method: 'DELETE',
        });
        setSyncStatus('synced');
        queryClient.setQueryData<PracticeProgressResponse>(['me', 'practice-progress'], (prev) => {
          const nextScopes = { ...(prev?.scopes ?? {}) };
          delete nextScopes[scopeKey];
          return { scopes: nextScopes };
        });
      } catch {
        setSyncStatus('error');
        setSyncError('Jawaban lokal sudah direset, namun gagal menghapus progres di akun. Coba lagi.');
      }
    } else {
      setSyncStatus(storageBlocked ? 'memory_only' : 'local');
    }
  }, [storageKey, legacyLocalStorageKeys, user, scopeKey, queryClient, storageBlocked]);

  return {
    answers,
    setAnswer,
    resetAnswers,
    syncStatus,
    syncError,
    storageBlocked,
  };
}
