import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  CloudOff,
  Flag,
  Grid,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  RefreshCw,
  Send,
  X,
  ZoomIn,
} from 'lucide-react';
import { CANONICAL_LABELS } from '@skd/shared';
import { ApiError, apiFetch, getFriendlyErrorMessage, resolveMediaUrl } from '../api/client';
import type { CatSessionItemDto, CatSessionResponse } from '../api/types';
import { BrandIcon } from '../components/ui/BrandLogo';
import { ImageLightbox } from '../components/ui/ImageLightbox';
import {
  AnimatedDrawer,
  AnimatedModal,
  DUR_FAST,
  EASE_OUT,
  SkeletonBlock,
} from '../components/ui/MotionPrimitives';
import { RichContent } from '../components/ui/RichContent';

interface LocalAnswerState {
  selectedOptionId: string | null;
  isDoubtful: boolean;
  timeSpentSeconds: number;
  clientSeq: number;
  dirty: boolean;
}

function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

export function CatExamPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, LocalAnswerState>>({});
  const [initialized, setInitialized] = useState(false);

  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [warningToast, setWarningToast] = useState<string | null>(null);
  const warned15Ref = useRef(false);
  const warned5Ref = useRef(false);
  const autoSubmittedRef = useRef(false);

  const [syncStatus, setSyncStatus] = useState<'saved' | 'syncing' | 'offline'>('saved');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const [submitError, setSubmitError] = useState<string | null>(null);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  // Track per-question elapsed time in refs to avoid 1Hz React re-renders, localStorage churn, and API write storms.
  const timeSpentRef = useRef<Record<string, number>>({});
  const lastSyncedTimeRef = useRef<Record<string, number>>({});
  const seqRef = useRef<Record<string, number>>({});

  const storageKey = sessionId ? `skd_exam_draft_${sessionId}` : '';

  const persistDraftNow = useCallback(() => {
    if (!storageKey) return;
    try {
      const snapshot: Record<string, LocalAnswerState> = {};
      for (const [id, st] of Object.entries(answersRef.current)) {
        snapshot[id] = {
          ...st,
          timeSpentSeconds: Math.max(st.timeSpentSeconds, timeSpentRef.current[id] ?? 0),
          clientSeq: Math.max(st.clientSeq, seqRef.current[id] ?? 0),
        };
      }
      localStorage.setItem(storageKey, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey]);

  const {
    data: session,
    isLoading,
    error: loadError,
    refetch: refetchSession,
    isFetching: isRefetchingSession,
  } = useQuery({
    queryKey: ['exam-session', sessionId],
    queryFn: () => apiFetch<CatSessionResponse>(`/api/v1/sessions/${sessionId}`),
    enabled: Boolean(sessionId),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  // Redirect immediately if session is already submitted/auto_submitted
  useEffect(() => {
    if (session && session.status !== 'in_progress') {
      if (storageKey) localStorage.removeItem(storageKey);
      navigate(`/exam/${session.id}/result`, { replace: true });
    }
  }, [session, navigate, storageKey]);

  // Initialize local state from server + merge any unsynced localStorage draft
  useEffect(() => {
    if (!session || initialized || session.status !== 'in_progress') return;

    const serverNowMs = new Date(session.serverNow).getTime();
    setClockOffsetMs(serverNowMs - Date.now());
    setRemainingSeconds(session.remainingSeconds);

    let savedDraft: Record<string, LocalAnswerState> = {};
    try {
      const raw = storageKey ? localStorage.getItem(storageKey) : null;
      if (raw) savedDraft = JSON.parse(raw) as Record<string, LocalAnswerState>;
    } catch {
      savedDraft = {};
    }

    const merged: Record<string, LocalAnswerState> = {};
    const initTime: Record<string, number> = {};
    const initSyncedTime: Record<string, number> = {};
    const initSeq: Record<string, number> = {};

    for (const item of session.items) {
      const local = savedDraft[item.id];
      const bestTime = Math.max(item.timeSpentSeconds, local?.timeSpentSeconds ?? 0);
      initTime[item.id] = bestTime;
      initSyncedTime[item.id] = item.timeSpentSeconds;

      if (local && local.clientSeq > item.clientSeq) {
        merged[item.id] = {
          selectedOptionId: local.selectedOptionId,
          isDoubtful: local.isDoubtful,
          timeSpentSeconds: bestTime,
          clientSeq: local.clientSeq,
          dirty: true,
        };
        initSeq[item.id] = local.clientSeq;
      } else {
        merged[item.id] = {
          selectedOptionId: item.selectedOptionId,
          isDoubtful: item.isDoubtful,
          timeSpentSeconds: bestTime,
          clientSeq: item.clientSeq,
          dirty: false,
        };
        initSeq[item.id] = item.clientSeq;
      }
    }

    timeSpentRef.current = initTime;
    lastSyncedTimeRef.current = initSyncedTime;
    seqRef.current = initSeq;
    setAnswers(merged);
    setInitialized(true);
  }, [session, initialized, storageKey]);

  // Persist draft when user answers/flags change or switches question (NOT on every 1s tick)
  useEffect(() => {
    if (!initialized) return;
    persistDraftNow();
  }, [answers, currentIndex, initialized, persistDraftNow]);

  // Flush dirty answers and accumulated reading time to server (idempotent batch sync)
  const flushSync = useCallback(
    async (opts?: { forceTimeFlush?: boolean; keepalive?: boolean }) => {
      if (!sessionId || !session || session.status !== 'in_progress') return;
      const currentMap = answersRef.current;
      const payloadItems: Array<{
        itemId: string;
        selectedOptionId: string | null;
        isDoubtful: boolean;
        timeSpentSeconds: number;
        clientSeq: number;
      }> = [];

      for (const [itemId, val] of Object.entries(currentMap)) {
        const latestTime = Math.max(val.timeSpentSeconds, timeSpentRef.current[itemId] ?? 0);
        const syncedTime = lastSyncedTimeRef.current[itemId] ?? 0;
        const timeDelta = latestTime - syncedTime;
        const shouldSendTime = opts?.forceTimeFlush ? timeDelta > 0 : timeDelta >= 5;

        if (!val.dirty && !shouldSendTime) continue;

        let nextSeq = Math.max(val.clientSeq, seqRef.current[itemId] ?? 0);
        if (!val.dirty && shouldSendTime) {
          nextSeq += 1;
          seqRef.current[itemId] = nextSeq;
        }

        payloadItems.push({
          itemId,
          selectedOptionId: val.selectedOptionId,
          isDoubtful: val.isDoubtful,
          timeSpentSeconds: latestTime,
          clientSeq: nextSeq,
        });
      }

      if (payloadItems.length === 0) return;

      if (!navigator.onLine) {
        setSyncStatus('offline');
        return;
      }

      if (!opts?.keepalive) setSyncStatus('syncing');

      try {
        const res = await apiFetch<{ serverNow: string; syncedItemIds: string[] }>(
          `/api/v1/sessions/${sessionId}/answers`,
          {
            method: 'PUT',
            json: { items: payloadItems },
            keepalive: opts?.keepalive,
          },
        );

        setClockOffsetMs(new Date(res.serverNow).getTime() - Date.now());
        const sentById = new Map(payloadItems.map((p) => [p.itemId, p]));

        for (const id of res.syncedItemIds) {
          const sent = sentById.get(id);
          if (sent) {
            lastSyncedTimeRef.current[id] = Math.max(
              lastSyncedTimeRef.current[id] ?? 0,
              sent.timeSpentSeconds,
            );
          }
        }

        const dirtySyncedIds = res.syncedItemIds.filter((id) => currentMap[id]?.dirty);
        if (dirtySyncedIds.length > 0) {
          setAnswers((prev) => {
            const next = { ...prev };
            for (const id of dirtySyncedIds) {
              const entry = next[id];
              const sent = sentById.get(id);
              if (entry && sent && entry.clientSeq <= sent.clientSeq) {
                next[id] = {
                  ...entry,
                  timeSpentSeconds: Math.max(entry.timeSpentSeconds, sent.timeSpentSeconds),
                  clientSeq: Math.max(entry.clientSeq, sent.clientSeq),
                  dirty: false,
                };
              }
            }
            return next;
          });
        }
        setSyncStatus('saved');
      } catch (err) {
        if (err instanceof ApiError && err.code === 'SESSION_EXPIRED') {
          if (storageKey) localStorage.removeItem(storageKey);
          navigate(`/exam/${sessionId}/result`, { replace: true });
          return;
        }
        setSyncStatus('offline');
      }
    },
    [sessionId, session, navigate, storageKey],
  );

  // Debounced sync after actual answer/doubtful edits (600ms)
  useEffect(() => {
    if (!initialized) return;
    const hasDirty = Object.values(answers).some((a) => a.dirty);
    if (!hasDirty) return;

    const timer = window.setTimeout(() => {
      void flushSync();
    }, 600);
    return () => window.clearTimeout(timer);
  }, [answers, initialized, flushSync]);

  // Periodic sync every 15s + local draft checkpoint every 10s + flush on reconnect/tab-hide
  useEffect(() => {
    if (!initialized) return;
    const syncInterval = window.setInterval(() => {
      void flushSync();
    }, 15_000);
    const draftInterval = window.setInterval(() => {
      persistDraftNow();
    }, 10_000);
    const onOnline = () => {
      void flushSync({ forceTimeFlush: true });
    };
    const onOffline = () => setSyncStatus('offline');
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        persistDraftNow();
        void flushSync({ forceTimeFlush: true, keepalive: true });
      }
    };
    const onPageHide = () => {
      persistDraftNow();
      void flushSync({ forceTimeFlush: true, keepalive: true });
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.clearInterval(syncInterval);
      window.clearInterval(draftInterval);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [initialized, flushSync, persistDraftNow]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      setSubmitError(null);
      await flushSync({ forceTimeFlush: true });
      return apiFetch(`/api/v1/sessions/${sessionId}/submit`, {
        method: 'POST',
        timeoutMs: 30_000,
      });
    },
    onSuccess: () => {
      if (storageKey) localStorage.removeItem(storageKey);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => undefined);
      }
      navigate(`/exam/${sessionId}/result`, { replace: true });
    },
    onError: (err) => {
      setSubmitError(getFriendlyErrorMessage(err, 'Gagal kirim jawaban. Coba lagi ya.'));
    },
  });

  const submitMutateRef = useRef(submitMutation.mutate);
  submitMutateRef.current = submitMutation.mutate;

  // Server-synced countdown clock + lightweight ref-based active time tracking
  const currentItem: CatSessionItemDto | undefined = session?.items[currentIndex];
  const currentItemId = currentItem?.id;

  useEffect(() => {
    if (!session || !initialized || session.status !== 'in_progress') return;
    const expiresMs = new Date(session.expiresAt).getTime();

    const tick = () => {
      const serverNowMs = Date.now() + clockOffsetMs;
      const rem = Math.max(0, Math.ceil((expiresMs - serverNowMs) / 1000));
      setRemainingSeconds(rem);

      // Subtle warnings at 15 min (900s) and 5 min (300s)
      if (session.durationSeconds > 900 && rem <= 900 && rem > 300 && !warned15Ref.current) {
        warned15Ref.current = true;
        setWarningToast('Sisa waktu 15 menit lagi ya.');
      }
      if (session.durationSeconds > 300 && rem <= 300 && rem > 0 && !warned5Ref.current) {
        warned5Ref.current = true;
        setWarningToast('Sisa waktu 5 menit lagi, cek lagi ya kalau ada yang kosong.');
      }

      // Increment active reading seconds in ref (0 unnecessary re-renders / 0 API write spam)
      if (currentItemId && rem > 0) {
        timeSpentRef.current[currentItemId] = (timeSpentRef.current[currentItemId] ?? 0) + 1;
      }

      if (rem === 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        submitMutateRef.current();
      }
    };

    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [session, initialized, clockOffsetMs, currentItemId]);

  // Auto-dismiss warning toast after 8s
  useEffect(() => {
    if (!warningToast) return;
    const t = window.setTimeout(() => setWarningToast(null), 8000);
    return () => window.clearTimeout(t);
  }, [warningToast]);

  // Fullscreen state listener
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore browser fullscreen errors
    }
  };

  const selectOption = useCallback((itemId: string, optionId: string) => {
    setAnswers((prev) => {
      const cur = prev[itemId];
      if (!cur) return prev;
      const nextSeq = Math.max(cur.clientSeq, seqRef.current[itemId] ?? 0) + 1;
      seqRef.current[itemId] = nextSeq;
      return {
        ...prev,
        [itemId]: {
          ...cur,
          selectedOptionId: optionId,
          timeSpentSeconds: Math.max(cur.timeSpentSeconds, timeSpentRef.current[itemId] ?? 0),
          clientSeq: nextSeq,
          dirty: true,
        },
      };
    });
  }, []);

  const toggleDoubtful = useCallback((itemId: string) => {
    setAnswers((prev) => {
      const cur = prev[itemId];
      if (!cur) return prev;
      const nextSeq = Math.max(cur.clientSeq, seqRef.current[itemId] ?? 0) + 1;
      seqRef.current[itemId] = nextSeq;
      return {
        ...prev,
        [itemId]: {
          ...cur,
          isDoubtful: !cur.isDoubtful,
          timeSpentSeconds: Math.max(cur.timeSpentSeconds, timeSpentRef.current[itemId] ?? 0),
          clientSeq: nextSeq,
          dirty: true,
        },
      };
    });
  }, []);

  // Keyboard shortcuts: A-E select option, ArrowLeft/ArrowRight navigate, R toggle doubtful
  useEffect(() => {
    if (!session || !currentItem || submitModalOpen || lightboxImage) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const key = e.key.toUpperCase();
      if (key === 'ARROWLEFT') {
        e.preventDefault();
        setCurrentIndex((i) => Math.max(0, i - 1));
        return;
      }
      if (key === 'ARROWRIGHT') {
        e.preventDefault();
        setCurrentIndex((i) => Math.min(session.items.length - 1, i + 1));
        return;
      }
      if (key === 'R') {
        e.preventDefault();
        toggleDoubtful(currentItem.id);
        return;
      }
      const optIdx = CANONICAL_LABELS.indexOf(key as (typeof CANONICAL_LABELS)[number]);
      if (optIdx !== -1) {
        const opt = currentItem.options[optIdx];
        if (opt) {
          e.preventDefault();
          selectOption(currentItem.id, opt.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session, currentItem, submitModalOpen, lightboxImage, selectOption, toggleDoubtful]);

  const stats = useMemo(() => {
    if (!session) {
      return { answered: 0, doubtful: 0, empty: 0, emptyIndices: [] as number[], doubtfulIndices: [] as number[] };
    }
    let answered = 0;
    let doubtful = 0;
    const emptyIndices: number[] = [];
    const doubtfulIndices: number[] = [];

    session.items.forEach((item, idx) => {
      const st = answers[item.id];
      if (st?.selectedOptionId) answered++;
      else emptyIndices.push(idx);

      if (st?.isDoubtful) {
        doubtful++;
        doubtfulIndices.push(idx);
      }
    });

    return {
      answered,
      doubtful,
      empty: session.items.length - answered,
      emptyIndices,
      doubtfulIndices,
    };
  }, [session, answers]);

  if (isLoading || !initialized) {
    if (loadError) {
      return (
        <div className="mx-auto max-w-lg px-4 py-20 text-center">
          <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
            <h1 className="mt-4 text-lg font-bold text-slate-900">Sesi Tidak Dapat Dimuat</h1>
            <p className="mt-2 text-sm text-slate-600">
              {getFriendlyErrorMessage(loadError, 'Sesi tryout lagi gagal dimuat. Coba lagi ya.')}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
              <button
                type="button"
                disabled={isRefetchingSession}
                onClick={() => void refetchSession()}
                className="skd-tap inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${isRefetchingSession ? 'animate-spin' : ''}`} />
                {isRefetchingSession ? 'Memuat...' : 'Coba Lagi'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="skd-tap rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Kembali ke Beranda
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-slate-100/80 pb-24 lg:pb-8">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex min-h-14 max-w-7xl items-center justify-between gap-3 px-3 py-2 sm:px-6">
            <div className="flex items-center gap-2.5">
              <SkeletonBlock className="h-8 w-8 rounded-lg" />
              <div className="space-y-1.5">
                <SkeletonBlock className="h-3.5 w-36" />
                <SkeletonBlock className="h-2.5 w-24" />
              </div>
            </div>
            <SkeletonBlock className="h-8 w-24 rounded-lg" />
          </div>
        </header>
        <main className="mx-auto mt-5 grid max-w-7xl gap-6 px-3 sm:px-6 lg:grid-cols-12">
          <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7 lg:col-span-8">
            <div className="flex justify-between border-b border-slate-100 pb-4">
              <div className="flex gap-2">
                <SkeletonBlock className="h-7 w-14" />
                <SkeletonBlock className="h-7 w-14" />
                <SkeletonBlock className="h-7 w-28" />
              </div>
              <SkeletonBlock className="h-7 w-20" />
            </div>
            <div className="space-y-2.5">
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-11/12" />
              <SkeletonBlock className="h-4 w-3/4" />
            </div>
            <div className="space-y-2.5 pt-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <SkeletonBlock key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          </section>
          <aside className="hidden space-y-4 lg:col-span-4 lg:block">
            <SkeletonBlock className="h-36 w-full rounded-2xl" />
            <SkeletonBlock className="h-72 w-full rounded-2xl" />
          </aside>
        </main>
      </div>
    );
  }

  if (!session || !currentItem) return null;

  const curState = answers[currentItem.id] ?? {
    selectedOptionId: null,
    isDoubtful: false,
    timeSpentSeconds: 0,
    clientSeq: 0,
    dirty: false,
  };

  const isLowTime = remainingSeconds !== null && remainingSeconds <= 300;
  const isMidWarningTime =
    remainingSeconds !== null && remainingSeconds <= 900 && remainingSeconds > 300;

  const allAnswered = stats.empty === 0 && session.totalQuestions > 0;
  const canManualSubmit = allAnswered;
  const submitDisabledTooltip = allAnswered
    ? 'Selesai & kirim jawaban'
    : `Masih ada ${stats.empty} soal kosong`;

  const renderNumberGrid = (closeDrawerOnPick: boolean) => {
    const isCompactDesktop = !closeDrawerOnPick && session.totalQuestions > 50;
    const gridClass = closeDrawerOnPick
      ? 'grid grid-cols-5 gap-2 sm:grid-cols-6'
      : isCompactDesktop
        ? 'grid grid-cols-8 gap-1.5'
        : 'grid grid-cols-5 gap-2';
    return (
      <div className={gridClass}>
        {session.items.map((item, idx) => {
          const st = answers[item.id];
          const isCurrent = idx === currentIndex;
          const isAnswered = Boolean(st?.selectedOptionId);
          const isDoubt = Boolean(st?.isDoubtful);

          let colorClass = 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50';
          if (isDoubt) {
            colorClass = 'border-amber-400 bg-amber-400 text-amber-950 font-bold';
          } else if (isAnswered) {
            colorClass = 'border-emerald-600 bg-emerald-600 text-white font-bold';
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setCurrentIndex(idx);
                if (closeDrawerOnPick) setDrawerOpen(false);
              }}
              className={`skd-tap relative flex items-center justify-center rounded-lg border focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                isCompactDesktop ? 'h-8 text-[11px]' : 'h-10 text-xs'
              } ${colorClass} ${isCurrent ? 'ring-2 ring-indigo-600 ring-offset-2' : ''}`}
              aria-label={`Nomor ${item.questionOrder}`}
            >
              {item.questionOrder}
            </button>
          );
        })}
      </div>
    );
  };

  const resolvedImg = resolveMediaUrl(currentItem.imageUrl);

  return (
    <div className="min-h-screen bg-slate-100/80 pb-24 lg:pb-8">
      {/* Compact Sticky Exam Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-14 max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
            <BrandIcon variant="app" className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-[13px] font-bold text-slate-900 sm:text-sm">
                  {session.ruleSnapshot.ruleName}
                </span>
                {session.ruleSnapshot.editionLabel && (
                  <span className="hidden shrink-0 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 sm:inline-block">
                    {session.ruleSnapshot.editionLabel}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 whitespace-nowrap text-[11px] text-slate-500 sm:gap-2">
                <span>
                  Soal {currentItem.questionOrder}/{session.totalQuestions}
                </span>
                <span>•</span>
                {syncStatus === 'saved' && (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <Cloud className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    <span className="hidden sm:inline">Tersimpan</span>
                    <span className="sm:hidden">Aman</span>
                  </span>
                )}
                {syncStatus === 'syncing' && (
                  <span className="inline-flex items-center gap-1 text-indigo-600">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span className="hidden sm:inline">Menyimpan...</span>
                    <span className="sm:hidden">Simpan...</span>
                  </span>
                )}
                {syncStatus === 'offline' && (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                    <CloudOff className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> Offline
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Mobile & Tablet compact timer */}
            <div
              className={`flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 font-mono-timer text-xs font-bold sm:gap-1.5 sm:px-3 sm:text-sm lg:hidden ${
                isLowTime
                  ? 'bg-rose-100 text-rose-700'
                  : isMidWarningTime
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-900 text-white'
              }`}
            >
              <Clock className="h-3.5 w-3.5 shrink-0" />
              {formatTimer(remainingSeconds ?? 0)}
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="hidden rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 sm:inline-flex"
              title={isFullscreen ? 'Keluar Layar Penuh' : 'Mode Layar Penuh'}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 sm:gap-1.5 sm:px-3 lg:hidden"
              aria-label={`Buka daftar nomor soal (${stats.answered} dari ${session.totalQuestions} terjawab)`}
            >
              <Grid className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Nomor</span>
              <span className="font-mono-timer">
                {stats.answered}/{session.totalQuestions}
              </span>
            </button>

            <button
              type="button"
              disabled={!canManualSubmit}
              title={submitDisabledTooltip}
              onClick={() => {
                setSubmitError(null);
                setSubmitModalOpen(true);
              }}
              className={`hidden items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition lg:inline-flex ${
                canManualSubmit
                  ? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                  : 'cursor-not-allowed bg-slate-200 text-slate-500'
              }`}
            >
              {canManualSubmit ? (
                <Send className="h-3.5 w-3.5" />
              ) : (
                <Lock className="h-3.5 w-3.5" />
              )}
              Selesai
            </button>
          </div>
        </div>
      </header>

      {/* Non-blocking 15-min / 5-min Time Warning Toast */}
      <AnimatePresence>
        {warningToast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className="mx-auto mt-3 max-w-7xl px-4 sm:px-6"
          >
            <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-950 shadow-sm">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>{warningToast}</span>
              </div>
              <button
                type="button"
                onClick={() => setWarningToast(null)}
                className="skd-tap rounded p-1 hover:bg-amber-200/50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main 2-Column CAT Workspace */}
      <main className="mx-auto mt-4 grid max-w-7xl gap-5 px-3 sm:mt-5 sm:gap-6 sm:px-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Question Stem, Figural Image, Options A-E */}
        <section className="min-w-0 lg:col-span-8">
          <motion.div
            key={currentItem.id}
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 1 }}
            transition={{ duration: DUR_FAST, ease: EASE_OUT }}
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7"
          >
            {/* Badges row */}
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3.5 sm:items-center sm:pb-4">
              <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="inline-flex h-7 shrink-0 items-center rounded-lg bg-indigo-700 px-2.5 text-xs font-extrabold text-white">
                  No. {currentItem.questionOrder}
                </span>
                <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                  {currentItem.category}
                </span>
                <span className="max-w-full rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold leading-snug text-indigo-700">
                  {currentItem.subTopicName}
                </span>
              </div>

              <button
                type="button"
                onClick={() => toggleDoubtful(currentItem.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-bold transition sm:px-3 ${
                  curState.isDoubtful
                    ? 'border-amber-400 bg-amber-400 text-amber-950'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-amber-50 hover:text-amber-800'
                }`}
              >
                <Flag className="h-3.5 w-3.5 shrink-0" />
                {curState.isDoubtful ? (
                  'Ragu'
                ) : (
                  <>
                    Ragu<span className="hidden lg:inline"> (R)</span>
                  </>
                )}
              </button>
            </div>

            {/* Question Stem */}
            <div className="mt-5 text-[15px] font-medium text-slate-900 sm:text-base">
              <RichContent content={currentItem.stem} />
            </div>

            {/* Figural Image with Click-to-Zoom */}
            {resolvedImg && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxImage({
                      src: resolvedImg,
                      alt: currentItem.imageAlt ?? `Ilustrasi Soal No. ${currentItem.questionOrder}`,
                    })
                  }
                  className="group relative block w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3 text-left transition hover:border-indigo-400"
                >
                  <img
                    src={resolvedImg}
                    alt={currentItem.imageAlt ?? 'Ilustrasi soal figural'}
                    decoding="async"
                    className="mx-auto max-h-72 w-auto rounded-lg"
                  />
                  <div className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-indigo-700">
                    <ZoomIn className="h-3.5 w-3.5" />
                    Perbesar gambar
                  </div>
                </button>
              </div>
            )}

            {/* Options A-E (Keys & explanations strictly locked until session submit) */}
            {currentItem.options.some((o) => Boolean(o.imageUrl)) ? (
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
                {currentItem.options.map((opt) => {
                  const isSelected = curState.selectedOptionId === opt.id;
                  const optImg = resolveMediaUrl(opt.imageUrl);
                  const cardStyle = isSelected
                    ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100'
                    : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40';

                  return (
                    <div
                      key={opt.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => selectOption(currentItem.id, opt.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          selectOption(currentItem.id, opt.id);
                        }
                      }}
                      className={`skd-tap group flex min-w-0 cursor-pointer flex-col rounded-xl border p-2.5 sm:p-3 ${cardStyle}`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-extrabold ${
                            isSelected
                              ? 'bg-indigo-700 text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {opt.displayLabel}
                        </span>
                        {optImg && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLightboxImage({
                                src: optImg,
                                alt: `Pilihan ${opt.displayLabel}`,
                              });
                            }}
                            title="Perbesar gambar pilihan"
                            className="rounded-md p-1 text-slate-400 transition hover:bg-white hover:text-indigo-700"
                          >
                            <ZoomIn className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      {optImg ? (
                        <div className="mt-2 flex flex-1 items-center justify-center rounded-lg bg-white p-1.5 sm:mt-2.5">
                          <img
                            src={optImg}
                            alt={`Pilihan ${opt.displayLabel}`}
                            decoding="async"
                            className="h-20 w-20 object-contain sm:h-24 sm:w-24 lg:h-28 lg:w-28"
                          />
                        </div>
                      ) : (
                        <div className="mt-2 break-words text-center text-xs text-slate-800">
                          <RichContent content={opt.optionText} inline />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 space-y-2.5 sm:mt-6">
                {currentItem.options.map((opt) => {
                  const isSelected = curState.selectedOptionId === opt.id;
                  const optionStyle = isSelected
                    ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100'
                    : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40';

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => selectOption(currentItem.id, opt.id)}
                      className={`skd-tap flex w-full min-w-0 items-start gap-2.5 rounded-xl border p-3 text-left sm:gap-3.5 sm:p-4 ${optionStyle}`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          isSelected
                            ? 'bg-indigo-700 text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {opt.displayLabel}
                      </span>
                      <div className="min-w-0 flex-1 break-words pt-0.5 text-[13.5px] leading-relaxed text-slate-800 sm:text-sm">
                        <RichContent content={opt.optionText} inline />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Navigation Footer */}
            <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-5 sm:mt-7 lg:flex lg:items-center lg:justify-between lg:gap-3">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-45 lg:w-auto lg:px-4"
              >
                <ChevronLeft className="h-4 w-4 shrink-0" />
                Sebelumnya
              </button>

              <div className="hidden text-[11px] text-slate-400 xl:block">
                Pintasan: <strong className="text-slate-600">A–E</strong> pilih •{' '}
                <strong className="text-slate-600">←/→</strong> pindah •{' '}
                <strong className="text-slate-600">R</strong> ragu
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIndex >= session.items.length - 1}
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(session.items.length - 1, i + 1))
                  }
                  className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-800 disabled:opacity-45 lg:w-auto lg:px-4 ${
                    currentIndex >= session.items.length - 1 ? 'lg:hidden' : ''
                  }`}
                >
                  Selanjutnya
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </button>

                <button
                  type="button"
                  disabled={!canManualSubmit}
                  title={submitDisabledTooltip}
                  onClick={() => {
                    setSubmitError(null);
                    setSubmitModalOpen(true);
                  }}
                  className={`hidden items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition lg:inline-flex ${
                    canManualSubmit
                      ? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                      : 'cursor-not-allowed bg-slate-200 text-slate-500'
                  }`}
                >
                  {canManualSubmit ? (
                    <Send className="h-3.5 w-3.5" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                  Selesai
                </button>
              </div>
            </div>
          </motion.div>
        </section>

        {/* RIGHT COLUMN (Desktop): Timer, Progress & Question Grid */}
        <aside className="hidden lg:col-span-4 lg:block">
          <div className={session.totalQuestions > 50 ? 'space-y-4' : 'sticky top-20 space-y-4'}>
            {/* Timer Card */}
            <div
              className={`rounded-2xl border p-5 shadow-sm ${
                isLowTime
                  ? 'border-rose-300 bg-rose-50'
                  : isMidWarningTime
                    ? 'border-amber-300 bg-amber-50'
                    : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Sisa Waktu
                </span>
                <Clock
                  className={`h-4 w-4 ${
                    isLowTime ? 'text-rose-600' : isMidWarningTime ? 'text-amber-600' : 'text-indigo-600'
                  }`}
                />
              </div>
              <div
                className={`mt-2 font-mono-timer text-4xl font-extrabold tracking-tight ${
                  isLowTime
                    ? 'text-rose-700'
                    : isMidWarningTime
                      ? 'text-amber-800'
                      : 'text-slate-900'
                }`}
              >
                {formatTimer(remainingSeconds ?? 0)}
              </div>

              {/* Progress Bar */}
              <div className="mt-4">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Terjawab</span>
                  <span>
                    {stats.answered} / {session.totalQuestions}
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-[width] duration-300 ease-out"
                    style={{
                      width: `${Math.round((stats.answered / Math.max(1, session.totalQuestions)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Number Grid Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Nomor Soal
                </h2>
                <span className="text-xs font-medium text-slate-500">
                  Kosong: {stats.empty}
                </span>
              </div>

              <div className="pt-1">{renderNumberGrid(false)}</div>

              {/* Legend */}
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-600">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-emerald-600" /> Terjawab ({stats.answered})
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-amber-400" /> Ragu-ragu ({stats.doubtful})
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded border border-slate-300 bg-white" /> Kosong (
                  {stats.empty})
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded border border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600" />{' '}
                  Aktif
                </div>
              </div>

              {/* Sidebar Submit Button */}
              <div className="mt-4 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={!canManualSubmit}
                  title={submitDisabledTooltip}
                  onClick={() => {
                    setSubmitError(null);
                    setSubmitModalOpen(true);
                  }}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    canManualSubmit
                      ? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                      : 'cursor-not-allowed bg-slate-200 text-slate-500'
                  }`}
                >
                  {canManualSubmit ? (
                    <Send className="h-3.5 w-3.5" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                  Selesai
                </button>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Mobile Bottom Submit Bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-slate-200 bg-white/95 px-3.5 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <div className="min-w-0 truncate text-xs text-slate-600">
          <strong className="font-mono-timer text-slate-900">
            {stats.answered}/{session.totalQuestions}
          </strong>{' '}
          terisi • <strong className="font-mono-timer text-rose-600">{stats.empty}</strong> kosong
        </div>
        <button
          type="button"
          disabled={!canManualSubmit}
          title={submitDisabledTooltip}
          onClick={() => {
            setSubmitError(null);
            setSubmitModalOpen(true);
          }}
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold transition ${
            canManualSubmit
              ? 'bg-emerald-600 text-white'
              : 'cursor-not-allowed bg-slate-200 text-slate-500'
          }`}
        >
          {canManualSubmit ? (
            <Send className="h-3.5 w-3.5" />
          ) : (
            <Lock className="h-3.5 w-3.5" />
          )}
          Selesai
        </button>
      </div>

      {/* Mobile & Tablet Question Grid Drawer */}
      <AnimatedDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold text-slate-900">Nomor Soal</h2>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="skd-tap rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="skd-scroll-subtle -mx-2 mt-4 flex-1 overflow-y-auto p-2">
          {renderNumberGrid(true)}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-emerald-600" /> Terjawab ({stats.answered})
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-amber-400" /> Ragu ({stats.doubtful})
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-slate-300 bg-white" /> Kosong (
            {stats.empty})
          </div>
        </div>
      </AnimatedDrawer>

      {/* Submit Confirmation Modal with Direct Empty-Question Shortcuts */}
      <AnimatedModal
        open={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        overlayClassName="bg-slate-950/60 p-4"
        panelClassName="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Selesai dan Kirim Jawaban?</h2>
            <p className="mt-1 text-xs text-slate-600">
              Kalau sudah dikirim, jawabannya nggak bisa diubah lagi ya.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSubmitModalOpen(false)}
            className="skd-tap rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-emerald-50 p-3">
            <div className="text-2xl font-extrabold text-emerald-700">{stats.answered}</div>
            <div className="text-[11px] font-semibold text-emerald-800">Terjawab</div>
          </div>
          <div className="rounded-xl bg-amber-50 p-3">
            <div className="text-2xl font-extrabold text-amber-700">{stats.doubtful}</div>
            <div className="text-[11px] font-semibold text-amber-800">Ragu-ragu</div>
          </div>
          <div className="rounded-xl bg-rose-50 p-3">
            <div className="text-2xl font-extrabold text-rose-700">{stats.empty}</div>
            <div className="text-[11px] font-semibold text-rose-800">Kosong</div>
          </div>
        </div>

        {stats.emptyIndices.length > 0 && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50/70 p-3.5">
            <div className="text-xs font-bold text-rose-900">Nomor kosong:</div>
            <div className="mt-2 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
              {stats.emptyIndices.map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setSubmitModalOpen(false);
                  }}
                  className="skd-tap rounded-md border border-rose-300 bg-white px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-600 hover:text-white"
                >
                  #{idx + 1}
                </button>
              ))}
            </div>
          </div>
        )}

        {stats.doubtfulIndices.length > 0 && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
            <div className="text-xs font-bold text-amber-900">Nomor ragu:</div>
            <div className="mt-2 flex max-h-20 flex-wrap gap-1.5 overflow-y-auto">
              {stats.doubtfulIndices.map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setSubmitModalOpen(false);
                  }}
                  className="skd-tap rounded-md border border-amber-300 bg-white px-2.5 py-1 text-xs font-bold text-amber-800 hover:bg-amber-500 hover:text-white"
                >
                  #{idx + 1}
                </button>
              ))}
            </div>
          </div>
        )}

        {submitError && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
            {submitError}
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:justify-end">
          <button
            type="button"
            onClick={() => setSubmitModalOpen(false)}
            className="skd-tap w-full rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:w-auto"
          >
            Kembali
          </button>
          <button
            type="button"
            disabled={submitMutation.isPending}
            onClick={() => submitMutation.mutate()}
            className="skd-tap inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60 sm:w-auto"
          >
            <Send className="h-3.5 w-3.5" />
            {submitMutation.isPending ? 'Menghitung...' : 'Selesai & Kirim'}
          </button>
        </div>
      </AnimatedModal>

      {/* Figural Image Lightbox */}
      <ImageLightbox
        open={Boolean(lightboxImage)}
        src={lightboxImage?.src ?? ''}
        alt={lightboxImage?.alt ?? ''}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}
