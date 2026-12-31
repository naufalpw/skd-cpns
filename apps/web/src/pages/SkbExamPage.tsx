import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
  Maximize2,
  Minimize2,
  RefreshCw,
  Send,
  X,
} from 'lucide-react';
import { CANONICAL_LABELS } from '@skd/shared';
import { ApiError, apiFetch, getFriendlyErrorMessage } from '../api/client';
import type { SkbExamSessionResponse } from '../api/types';
import { BrandIcon } from '../components/ui/BrandLogo';
import {
  AnimatedDrawer,
  AnimatedModal,
  DUR_FAST,
  EASE_OUT,
  SkeletonBlock,
} from '../components/ui/MotionPrimitives';
import { RichContent } from '../components/ui/RichContent';
import { useAuth } from '../context/AuthContext';

interface LocalSkbAnswer {
  selectedOriginalIndex: number | null;
  isDoubtful: boolean;
  clientSeq: number;
  dirty: boolean;
}

type SyncState = 'saved' | 'saving' | 'error' | 'offline';

function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

export function SkbExamPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, LocalSkbAnswer>>({});
  const [initialized, setInitialized] = useState(false);

  // Monotonic performance.now() anchor immune to device wall-clock tampering
  const timerAnchorRef = useRef<{ remainingSec: number; perfMs: number } | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [warningToast, setWarningToast] = useState<string | null>(null);
  const warned5Ref = useRef(false);
  const warned1Ref = useRef(false);
  const autoSubmittedRef = useRef(false);

  const [syncStatus, setSyncStatus] = useState<SyncState>('saved');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [storageBlocked, setStorageBlocked] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const [submitError, setSubmitError] = useState<string | null>(null);

  const answersRef = useRef(answers);
  answersRef.current = answers;
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;
  const seqRef = useRef<Record<string, number>>({});
  const flushingRef = useRef(false);

  const storageKey = sessionId ? `skb_exam_draft_${sessionId}` : '';

  const persistDraftSafe = useCallback(
    (nextAnswers: Record<string, LocalSkbAnswer>) => {
      if (!storageKey) return;
      try {
        localStorage.setItem(storageKey, JSON.stringify(nextAnswers));
      } catch {
        setStorageBlocked(true);
      }
    },
    [storageKey],
  );

  const clearDraftSafe = useCallback(() => {
    if (!storageKey) return;
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore blocked storage
    }
  }, [storageKey]);

  const {
    data: session,
    isLoading,
    error: loadError,
    refetch: refetchSession,
    isFetching: isRefetchingSession,
  } = useQuery({
    queryKey: ['skb-exam-session', sessionId],
    queryFn: () => apiFetch<SkbExamSessionResponse>(`/api/v1/skb/sessions/${sessionId}`),
    enabled: Boolean(sessionId && user),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  // Redirect immediately if server reports session already submitted / auto_submitted
  useEffect(() => {
    if (session && session.status !== 'in_progress') {
      clearDraftSafe();
      navigate(`/simulasi/skb/${session.sessionId}/result`, { replace: true });
    }
  }, [session, navigate, clearDraftSafe]);

  // Initialize local answers + monotonic server countdown anchor
  useEffect(() => {
    if (!session || initialized || session.status !== 'in_progress') return;

    timerAnchorRef.current = {
      remainingSec: session.remainingSeconds,
      perfMs: performance.now(),
    };
    setRemainingSeconds(session.remainingSeconds);
    setCurrentIndex(Math.min(Math.max(0, session.currentIndex), Math.max(0, session.items.length - 1)));

    let savedDraft: Record<string, LocalSkbAnswer> = {};
    try {
      const raw = storageKey ? localStorage.getItem(storageKey) : null;
      if (raw) savedDraft = JSON.parse(raw) as Record<string, LocalSkbAnswer>;
    } catch {
      setStorageBlocked(true);
    }

    const merged: Record<string, LocalSkbAnswer> = {};
    const initSeq: Record<string, number> = {};

    for (const item of session.items) {
      const local = savedDraft[item.questionId];
      if (local && local.clientSeq > item.clientSeq) {
        merged[item.questionId] = {
          selectedOriginalIndex: local.selectedOriginalIndex,
          isDoubtful: local.isDoubtful,
          clientSeq: local.clientSeq,
          dirty: true,
        };
        initSeq[item.questionId] = local.clientSeq;
      } else {
        merged[item.questionId] = {
          selectedOriginalIndex: item.selectedOriginalIndex,
          isDoubtful: item.isDoubtful,
          clientSeq: item.clientSeq,
          dirty: false,
        };
        initSeq[item.questionId] = item.clientSeq;
      }
    }

    seqRef.current = initSeq;
    setAnswers(merged);
    setInitialized(true);
  }, [session, initialized, storageKey]);

  const flushDirtyAnswers = useCallback(async () => {
    if (!sessionId || !initialized || flushingRef.current) return;
    if (!navigator.onLine) {
      setSyncStatus('offline');
      setSyncMessage('Internet lagi putus. Jawaban kamu disimpan sementara dan dikirim otomatis pas online.');
      return;
    }

    const dirtyEntries = Object.entries(answersRef.current).filter(([, st]) => st.dirty);
    if (dirtyEntries.length === 0) return;

    flushingRef.current = true;
    setSyncStatus('saving');
    setSyncMessage(null);

    const payloadItems = dirtyEntries.map(([questionId, st]) => ({
      questionId,
      selectedOriginalIndex: st.selectedOriginalIndex,
      isDoubtful: st.isDoubtful,
      clientSeq: st.clientSeq,
    }));

    try {
      const res = await apiFetch<{
        savedCount: number;
        skippedStaleCount: number;
        serverNow: string;
        remainingSeconds: number;
      }>(`/api/v1/skb/sessions/${sessionId}/answers`, {
        method: 'PUT',
        json: {
          items: payloadItems,
          currentIndex: currentIndexRef.current,
        },
      });

      timerAnchorRef.current = {
        remainingSec: res.remainingSeconds,
        perfMs: performance.now(),
      };
      setRemainingSeconds(res.remainingSeconds);

      const sentSeqById = new Map(payloadItems.map((it) => [it.questionId, it.clientSeq]));
      setAnswers((prev) => {
        const next: Record<string, LocalSkbAnswer> = { ...prev };
        for (const [qId, sentSeq] of sentSeqById.entries()) {
          const cur = next[qId];
          if (cur && cur.clientSeq === sentSeq) {
            next[qId] = { ...cur, dirty: false };
          }
        }
        persistDraftSafe(next);
        return next;
      });
      setSyncStatus('saved');
      setSyncMessage(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        clearDraftSafe();
        void queryClient.invalidateQueries({ queryKey: ['skb-packages'] });
        void queryClient.invalidateQueries({ queryKey: ['me', 'skb-sessions'] });
        navigate(`/simulasi/skb/${sessionId}/result`, { replace: true });
        return;
      }
      if (!navigator.onLine) {
        setSyncStatus('offline');
        setSyncMessage('Internet lagi putus. Jawaban kamu disimpan sementara dan dikirim otomatis pas online.');
      } else {
        setSyncStatus('error');
        setSyncMessage(
          getFriendlyErrorMessage(err, 'Gagal simpan jawaban ke server. Klik Coba Lagi ya.'),
        );
      }
    } finally {
      flushingRef.current = false;
    }
  }, [sessionId, initialized, persistDraftSafe, clearDraftSafe, navigate, queryClient]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      await flushDirtyAnswers();
      return apiFetch<{ sessionId: string }>(`/api/v1/skb/sessions/${sessionId}/submit`, {
        method: 'POST',
      });
    },
    onSuccess: () => {
      clearDraftSafe();
      void queryClient.invalidateQueries({ queryKey: ['skb-packages'] });
      void queryClient.invalidateQueries({ queryKey: ['me', 'skb-sessions'] });
      navigate(`/simulasi/skb/${sessionId}/result`, { replace: true });
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 409) {
        clearDraftSafe();
        navigate(`/simulasi/skb/${sessionId}/result`, { replace: true });
        return;
      }
      setSubmitError(getFriendlyErrorMessage(err, 'Gagal kirim jawaban. Coba lagi ya.'));
    },
  });

  // Debounced auto-save when answers become dirty
  useEffect(() => {
    if (!initialized) return;
    const hasDirty = Object.values(answers).some((a) => a.dirty);
    if (!hasDirty) return;

    const timer = window.setTimeout(() => {
      void flushDirtyAnswers();
    }, 600);
    return () => window.clearTimeout(timer);
  }, [answers, initialized, flushDirtyAnswers]);

  // Retry flushing on network reconnect and re-sync timer on tab focus
  useEffect(() => {
    if (!initialized) return;
    const onOnline = () => {
      setSyncStatus('saving');
      void flushDirtyAnswers();
    };
    const onOffline = () => {
      setSyncStatus('offline');
      setSyncMessage('Internet lagi putus. Jawaban kamu disimpan sementara dan dikirim otomatis pas online.');
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && sessionId) {
        void flushDirtyAnswers();
        void apiFetch<SkbExamSessionResponse>(`/api/v1/skb/sessions/${sessionId}`)
          .then((fresh) => {
            if (fresh.status !== 'in_progress') {
              clearDraftSafe();
              navigate(`/simulasi/skb/${sessionId}/result`, { replace: true });
              return;
            }
            timerAnchorRef.current = {
              remainingSec: fresh.remainingSeconds,
              perfMs: performance.now(),
            };
            setRemainingSeconds(fresh.remainingSeconds);
          })
          .catch(() => {
            // Keep monotonic local timer running until reconnect
          });
      }
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [initialized, flushDirtyAnswers, sessionId, clearDraftSafe, navigate]);

  // Monotonic countdown ticker + auto-submit when server remaining hits 0
  useEffect(() => {
    if (!initialized || !session || session.status !== 'in_progress') return;

    const tick = () => {
      const anchor = timerAnchorRef.current;
      if (!anchor) return;
      const elapsedSec = Math.floor((performance.now() - anchor.perfMs) / 1000);
      const nextRemaining = Math.max(0, anchor.remainingSec - elapsedSec);
      setRemainingSeconds(nextRemaining);

      if (nextRemaining <= 300 && nextRemaining > 60 && !warned5Ref.current) {
        warned5Ref.current = true;
        setWarningToast('Sisa waktu 5 menit lagi, cek lagi jawaban kamu ya.');
        window.setTimeout(() => setWarningToast(null), 6000);
      } else if (nextRemaining <= 60 && nextRemaining > 0 && !warned1Ref.current) {
        warned1Ref.current = true;
        setWarningToast('Sisa waktu kurang dari 1 menit. Jawaban bakal terkirim otomatis ya.');
        window.setTimeout(() => setWarningToast(null), 6000);
      }

      if (nextRemaining === 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        submitMutation.mutate();
      }
    };

    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [initialized, session, submitMutation]);

  // Track fullscreen toggle
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Ignore browser fullscreen refusal
    }
  };

  const selectOption = useCallback(
    (questionId: string, originalIndex: number) => {
      const nextSeq = (seqRef.current[questionId] ?? 0) + 1;
      seqRef.current[questionId] = nextSeq;
      setAnswers((prev) => {
        const cur = prev[questionId] ?? {
          selectedOriginalIndex: null,
          isDoubtful: false,
          clientSeq: 0,
          dirty: false,
        };
        const next: Record<string, LocalSkbAnswer> = {
          ...prev,
          [questionId]: {
            ...cur,
            selectedOriginalIndex: originalIndex,
            clientSeq: nextSeq,
            dirty: true,
          },
        };
        persistDraftSafe(next);
        return next;
      });
    },
    [persistDraftSafe],
  );

  const toggleDoubtful = useCallback(
    (questionId: string) => {
      const nextSeq = (seqRef.current[questionId] ?? 0) + 1;
      seqRef.current[questionId] = nextSeq;
      setAnswers((prev) => {
        const cur = prev[questionId] ?? {
          selectedOriginalIndex: null,
          isDoubtful: false,
          clientSeq: 0,
          dirty: false,
        };
        const next: Record<string, LocalSkbAnswer> = {
          ...prev,
          [questionId]: {
            ...cur,
            isDoubtful: !cur.isDoubtful,
            clientSeq: nextSeq,
            dirty: true,
          },
        };
        persistDraftSafe(next);
        return next;
      });
    },
    [persistDraftSafe],
  );

  const currentItem = session?.items[currentIndex];

  // Keyboard shortcuts aligned with CatExamPage: A–E, ArrowLeft/ArrowRight, R
  useEffect(() => {
    if (!session || !currentItem || submitModalOpen || drawerOpen) return;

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
        toggleDoubtful(currentItem.questionId);
        return;
      }
      const optIdx = CANONICAL_LABELS.indexOf(key as (typeof CANONICAL_LABELS)[number]);
      if (optIdx !== -1) {
        const opt = currentItem.options[optIdx];
        if (opt) {
          e.preventDefault();
          selectOption(currentItem.questionId, opt.originalIndex);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session, currentItem, submitModalOpen, drawerOpen, selectOption, toggleDoubtful]);

  const stats = useMemo(() => {
    if (!session) {
      return {
        answered: 0,
        doubtful: 0,
        empty: 0,
        emptyIndices: [] as number[],
        doubtfulIndices: [] as number[],
      };
    }
    let answered = 0;
    let doubtful = 0;
    const emptyIndices: number[] = [];
    const doubtfulIndices: number[] = [];

    session.items.forEach((item, idx) => {
      const st = answers[item.questionId];
      if (st && st.selectedOriginalIndex !== null) answered++;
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

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-indigo-600" />
          <h1 className="mt-4 text-lg font-bold text-slate-900">Perlu Masuk Akun</h1>
          <p className="mt-2 text-sm text-slate-600">
            Masuk pakai akun kamu dulu ya buat lanjutin tryout SKB ini.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to={`/auth?next=${encodeURIComponent(`/simulasi/skb/${sessionId ?? ''}`)}`}
              className="rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-800"
            >
              Masuk
            </Link>
            <Link
              to="/simulasi?type=skb"
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Kembali ke Simulasi
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (authLoading || isLoading || !initialized) {
    if (loadError) {
      return (
        <div className="mx-auto max-w-lg px-4 py-20 text-center">
          <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
            <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
            <h1 className="mt-4 text-lg font-bold text-slate-900">Sesi SKB Tidak Dapat Dimuat</h1>
            <p className="mt-2 text-sm text-slate-600">
              {getFriendlyErrorMessage(
                loadError,
                'Sesi nggak ketemu atau bukan milik akun kamu.',
              )}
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
              <Link
                to="/simulasi?type=skb"
                className="skd-tap rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Kembali ke Simulasi
              </Link>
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
                <SkeletonBlock className="h-3.5 w-40" />
                <SkeletonBlock className="h-2.5 w-28" />
              </div>
            </div>
            <SkeletonBlock className="h-8 w-24 rounded-lg" />
          </div>
        </header>
        <main className="mx-auto mt-5 grid max-w-7xl gap-6 px-3 sm:px-6 lg:grid-cols-12">
          <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7 lg:col-span-8">
            <SkeletonBlock className="h-6 w-48" />
            <SkeletonBlock className="h-20 w-full" />
            <div className="space-y-2.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <SkeletonBlock key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          </section>
          <aside className="hidden space-y-4 lg:col-span-4 lg:block">
            <SkeletonBlock className="h-32 w-full rounded-2xl" />
            <SkeletonBlock className="h-64 w-full rounded-2xl" />
          </aside>
        </main>
      </div>
    );
  }

  if (!session || !currentItem) return null;

  const curState = answers[currentItem.questionId] ?? {
    selectedOriginalIndex: null,
    isDoubtful: false,
    clientSeq: 0,
    dirty: false,
  };
  const isLowTime = remainingSeconds !== null && remainingSeconds <= 60;
  const isMidWarningTime =
    remainingSeconds !== null && remainingSeconds <= 300 && remainingSeconds > 60;

  const renderNumberGrid = (closeDrawer?: () => void) => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-medium text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-emerald-600" aria-hidden="true" />
          Terjawab ({stats.answered})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-amber-400" aria-hidden="true" />
          Ragu ({stats.doubtful})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-slate-300 bg-white" aria-hidden="true" />
          Kosong ({stats.empty})
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2 p-0.5 sm:grid-cols-6 lg:grid-cols-5">
        {session.items.map((item, idx) => {
          const st = answers[item.questionId];
          const isActive = idx === currentIndex;
          const isDoubtful = Boolean(st?.isDoubtful);
          const isAnswered = st !== undefined && st.selectedOriginalIndex !== null;

          let toneClass =
            'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40';
          let statusText = 'belum dijawab';
          if (isDoubtful) {
            toneClass = 'border-amber-400 bg-amber-100 text-amber-950 hover:bg-amber-200/70';
            statusText = isAnswered ? 'terjawab, ragu-ragu' : 'kosong, ragu-ragu';
          } else if (isAnswered) {
            toneClass = 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700';
            statusText = 'terjawab';
          }

          return (
            <button
              key={item.questionId}
              type="button"
              onClick={() => {
                setCurrentIndex(idx);
                closeDrawer?.();
              }}
              aria-current={isActive ? 'step' : undefined}
              aria-label={`Soal ${idx + 1}, ${statusText}${isActive ? ', sedang dibuka' : ''}`}
              className={`skd-tap relative flex h-10 w-full items-center justify-center rounded-lg border text-xs font-bold transition ${toneClass} ${
                isActive ? 'ring-2 ring-slate-900 ring-offset-2' : ''
              }`}
            >
              <span>{idx + 1}</span>
              {isDoubtful && (
                <span
                  aria-hidden="true"
                  className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-amber-700"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100/80 pb-24 lg:pb-10">
      {/* Top Sticky Exam Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-14 max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandIcon className="h-8 w-8 shrink-0" />
            <div className="min-w-0">
              <div className="truncate text-xs font-extrabold text-slate-900 sm:text-sm">
                {session.packageTitle} · {session.positionLabel}
              </div>
              <div className="truncate text-[11px] text-slate-500">
                Simulasi SKB · Soal {currentIndex + 1} dari {session.totalQuestions}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Sync Status Pill */}
            <div
              role="status"
              aria-live="polite"
              className={`hidden items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold sm:inline-flex ${
                syncStatus === 'saved'
                  ? 'bg-emerald-50 text-emerald-800'
                  : syncStatus === 'saving'
                    ? 'bg-indigo-50 text-indigo-700'
                    : syncStatus === 'offline'
                      ? 'bg-amber-50 text-amber-800'
                      : 'bg-rose-50 text-rose-800'
              }`}
            >
              {syncStatus === 'saving' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : syncStatus === 'offline' || syncStatus === 'error' ? (
                <CloudOff className="h-3.5 w-3.5" />
              ) : (
                <Cloud className="h-3.5 w-3.5" />
              )}
              <span>
                {syncStatus === 'saving'
                  ? 'Menyimpan...'
                  : syncStatus === 'offline'
                    ? 'Offline'
                    : syncStatus === 'error'
                      ? 'Gagal simpan'
                      : 'Tersimpan'}
              </span>
              {syncStatus === 'error' && (
                <button
                  type="button"
                  onClick={() => void flushDirtyAnswers()}
                  className="ml-1 underline hover:no-underline"
                >
                  Coba lagi
                </button>
              )}
            </div>

            {/* Mobile Timer Pill */}
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono-timer text-xs font-extrabold lg:hidden ${
                isLowTime
                  ? 'bg-rose-600 text-white'
                  : isMidWarningTime
                    ? 'bg-amber-100 text-amber-950'
                    : 'bg-slate-900 text-white'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{remainingSeconds !== null ? formatTimer(remainingSeconds) : '--:--'}</span>
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="hidden rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 sm:inline-flex"
              aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
              title={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 lg:hidden"
              aria-label="Buka daftar nomor soal"
            >
              <Grid className="h-4 w-4" />
              <span className="hidden xs:inline">Nomor</span>
            </button>
          </div>
        </div>
      </header>

      {/* Alerts: time warning, sync error, blocked storage */}
      <div className="mx-auto max-w-7xl space-y-2 px-3 pt-3 sm:px-6">
        {warningToast && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-950"
          >
            <span className="inline-flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              {warningToast}
            </span>
            <button
              type="button"
              onClick={() => setWarningToast(null)}
              aria-label="Tutup peringatan"
              className="rounded p-1 hover:bg-amber-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {(syncStatus === 'error' || syncStatus === 'offline') && syncMessage && (
          <div
            role="alert"
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold ${
              syncStatus === 'offline'
                ? 'border-amber-200 bg-amber-50 text-amber-950'
                : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            <span>{syncMessage}</span>
            {syncStatus === 'error' && (
              <button
                type="button"
                onClick={() => void flushDirtyAnswers()}
                className="rounded-lg bg-rose-700 px-3 py-1 text-xs font-bold text-white hover:bg-rose-800"
              >
                Simpan Ulang
              </button>
            )}
          </div>
        )}

        {storageBlocked && (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs text-slate-600">
            Penyimpanan browser lagi dibatasi, tapi tenang — jawaban kamu tetap dikirim langsung ke server selama online.
          </div>
        )}
      </div>

      {/* Main 2-Column CAT Layout */}
      <main className="mx-auto mt-4 grid max-w-7xl gap-6 px-3 sm:px-6 lg:grid-cols-12">
        {/* Left: Question + Options */}
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-extrabold text-white">
                Soal {currentIndex + 1} / {session.totalQuestions}
              </span>
              <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-800">
                {currentItem.syllabusGroup}
              </span>
            </div>

            <button
              type="button"
              aria-pressed={curState.isDoubtful}
              onClick={() => toggleDoubtful(currentItem.questionId)}
              className={`skd-tap inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                curState.isDoubtful
                  ? 'border-amber-400 bg-amber-100 text-amber-950'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-amber-800'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>{curState.isDoubtful ? 'Ditandai Ragu' : 'Tandai Ragu'}</span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentItem.questionId}
              initial={{ opacity: 0.25, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0.25 }}
              transition={{ duration: DUR_FAST, ease: EASE_OUT }}
              className="mt-5"
            >
              <div className="text-xs font-semibold text-slate-500">{currentItem.moduleTitle}</div>
              <div className="mt-2 text-sm leading-relaxed text-slate-900 sm:text-base">
                <RichContent content={currentItem.stem} />
              </div>

              <div className="mt-5 space-y-2.5" role="radiogroup" aria-label={`Pilihan jawaban soal ${currentIndex + 1}`}>
                {currentItem.options.map((opt) => {
                  const isSelected = curState.selectedOriginalIndex === opt.originalIndex;
                  return (
                    <button
                      key={opt.originalIndex}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => selectOption(currentItem.questionId, opt.originalIndex)}
                      className={`skd-tap flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition sm:p-4 ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-600'
                          : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          isSelected
                            ? 'bg-indigo-700 text-white'
                            : 'border border-slate-300 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {opt.displayLabel}
                      </span>
                      <span className="min-w-0 flex-1 pt-0.5 text-sm leading-relaxed text-slate-800">
                        <RichContent content={opt.text} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Bottom Prev/Next + Submit Controls */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="skd-tap inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-45"
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </button>

            <div className="flex items-center gap-2">
              {currentIndex < session.items.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(session.items.length - 1, i + 1))}
                  className="skd-tap inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-800"
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSubmitError(null);
                    setSubmitModalOpen(true);
                  }}
                  className="skd-tap inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <Send className="h-4 w-4" />
                  Selesai
                </button>
              )}
            </div>
          </div>

          <p className="mt-4 hidden text-[11px] text-slate-400 lg:block">
            Pintasan keyboard: tombol <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-600">A–E</kbd> pilih jawaban ·{' '}
            <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-600">←</kbd>{' '}
            <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-600">→</kbd> pindah soal ·{' '}
            <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-600">R</kbd> tandai ragu
          </p>
        </section>

        {/* Right Desktop Sidebar: Server Timer + Question Map + Submit */}
        <aside className="hidden space-y-4 lg:col-span-4 lg:block">
          <div
            className={`rounded-2xl border p-5 shadow-sm ${
              isLowTime
                ? 'border-rose-300 bg-rose-600 text-white'
                : isMidWarningTime
                  ? 'border-amber-300 bg-amber-50 text-amber-950'
                  : 'border-slate-200 bg-slate-900 text-white'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-semibold opacity-85">
              <span>Waktu tersisa</span>
              <Clock className="h-4 w-4" />
            </div>
            <div className="mt-2 font-mono-timer text-3xl font-extrabold tracking-tight">
              {remainingSeconds !== null ? formatTimer(remainingSeconds) : '--:--'}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/15 pt-3 text-center text-xs">
              <div>
                <div className="font-mono-timer text-base font-extrabold">{stats.answered}</div>
                <div className="opacity-75">Terjawab</div>
              </div>
              <div>
                <div className="font-mono-timer text-base font-extrabold">{stats.doubtful}</div>
                <div className="opacity-75">Ragu</div>
              </div>
              <div>
                <div className="font-mono-timer text-base font-extrabold">{stats.empty}</div>
                <div className="opacity-75">Kosong</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-bold text-slate-900">Navigasi Soal</h2>
            {renderNumberGrid()}

            <button
              type="button"
              onClick={() => {
                setSubmitError(null);
                setSubmitModalOpen(true);
              }}
              className="skd-tap mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-800"
            >
              <Send className="h-4 w-4" />
              Selesai &amp; Kirim
            </button>
          </div>
        </aside>
      </main>

      {/* Mobile Fixed Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
          <div className="text-xs font-semibold text-slate-600">
            <span className="font-bold text-indigo-700">{stats.answered}</span>/{session.totalQuestions} terjawab
            {stats.doubtful > 0 ? ` · ${stats.doubtful} ragu` : ''}
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmitError(null);
              setSubmitModalOpen(true);
            }}
            className="skd-tap inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800"
          >
            <Send className="h-3.5 w-3.5" />
            Selesai
          </button>
        </div>
      </div>

      {/* Mobile Number Navigation Drawer */}
      <AnimatedDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        ariaLabel="Navigasi Nomor Soal SKB"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">Navigasi Soal</h2>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Tutup navigasi soal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{renderNumberGrid(() => setDrawerOpen(false))}</div>
        <div className="border-t border-slate-200 p-4">
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              setSubmitError(null);
              setSubmitModalOpen(true);
            }}
            className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-800"
          >
            <Send className="h-4 w-4" />
            Selesai &amp; Kirim
          </button>
        </div>
      </AnimatedDrawer>

      {/* Submit Confirmation Modal */}
      <AnimatedModal
        open={submitModalOpen}
        onClose={() => !submitMutation.isPending && setSubmitModalOpen(false)}
        ariaLabel="Konfirmasi pengumpulan simulasi SKB"
        panelClassName="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <h2 className="text-lg font-extrabold text-slate-900">Selesai dan Kirim Jawaban?</h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Kalau sudah dikirim, jawabannya nggak bisa diubah lagi ya. Skor latihan dan pembahasan langsung muncul setelah ini.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs">
          <div>
            <div className="font-mono-timer text-lg font-extrabold text-indigo-700">
              {stats.answered}
            </div>
            <div className="text-slate-600">Terjawab</div>
          </div>
          <div>
            <div className="font-mono-timer text-lg font-extrabold text-amber-600">
              {stats.doubtful}
            </div>
            <div className="text-slate-600">Ragu</div>
          </div>
          <div>
            <div className="font-mono-timer text-lg font-extrabold text-rose-600">
              {stats.empty}
            </div>
            <div className="text-slate-600">Kosong</div>
          </div>
        </div>

        {stats.empty > 0 && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
            <p className="font-bold">
              Masih ada {stats.empty} soal yang belum diisi. Kamu tetap bisa selesai sekarang atau cek cepat nomor kosongnya:
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {stats.emptyIndices.slice(0, 12).map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setSubmitModalOpen(false);
                  }}
                  className="rounded-md border border-amber-300 bg-white px-2 py-0.5 font-bold text-amber-900 hover:bg-amber-100"
                >
                  #{idx + 1}
                </button>
              ))}
              {stats.emptyIndices.length > 12 && (
                <span className="px-1 py-0.5 text-amber-800">
                  +{stats.emptyIndices.length - 12} lainnya
                </span>
              )}
            </div>
          </div>
        )}

        {submitError && (
          <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            {submitError}
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={submitMutation.isPending}
            onClick={() => setSubmitModalOpen(false)}
            className="skd-tap rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Periksa Lagi
          </button>
          <button
            type="button"
            disabled={submitMutation.isPending}
            onClick={() => submitMutation.mutate()}
            className="skd-tap inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-60"
          >
            {submitMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Mengirim...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Selesai &amp; Kirim
              </>
            )}
          </button>
        </div>
      </AnimatedModal>
    </div>
  );
}
