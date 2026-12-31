import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  History,
  Info,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { apiFetch, getFriendlyErrorMessage } from '../api/client';
import type { SkbResultResponse } from '../api/types';
import { MochiCharacter } from '../components/mascot/MochiCharacter';
import { SkeletonBlock } from '../components/ui/MotionPrimitives';
import { useAuth } from '../context/AuthContext';

export function SkbResultPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { user, isLoading: authLoading } = useAuth();
  const [mochiPurr, setMochiPurr] = useState(false);
  const [mochiNonce, setMochiNonce] = useState(0);
  const purrTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (purrTimerRef.current) window.clearTimeout(purrTimerRef.current);
    };
  }, []);

  const handleSkbMochiClick = () => {
    setMochiPurr(true);
    setMochiNonce((n) => n + 1);
    if (purrTimerRef.current) window.clearTimeout(purrTimerRef.current);
    purrTimerRef.current = window.setTimeout(() => setMochiPurr(false), 1400);
  };

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['skb-session-result', sessionId],
    queryFn: () => apiFetch<SkbResultResponse>(`/api/v1/skb/sessions/${sessionId}/result`),
    enabled: Boolean(sessionId && user),
  });

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-indigo-600" />
          <h1 className="mt-4 text-lg font-bold text-slate-900">Perlu Masuk Akun</h1>
          <p className="mt-2 text-sm text-slate-600">
            Masuk dulu ya buat lihat hasil tryout SKB kamu.
          </p>
          <div className="mt-5 flex justify-center gap-2.5">
            <Link
              to={`/auth?next=${encodeURIComponent(`/simulasi/skb/${sessionId ?? ''}/result`)}`}
              className="rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white"
            >
              Masuk
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (authLoading || isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-5 px-3.5 py-6 sm:px-6 sm:py-10">
        <SkeletonBlock className="h-44 w-full rounded-2xl" />
        <div className="grid grid-cols-3 gap-3">
          <SkeletonBlock className="h-24 w-full rounded-2xl" />
          <SkeletonBlock className="h-24 w-full rounded-2xl" />
          <SkeletonBlock className="h-24 w-full rounded-2xl" />
        </div>
        <SkeletonBlock className="h-56 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-3 text-lg font-bold text-slate-900">Hasil Belum Tersedia</h1>
          <p className="mt-1 text-sm text-slate-600">
            {getFriendlyErrorMessage(error, 'Gagal memuat hasil simulasi SKB.')}
          </p>
          <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row">
            <button
              type="button"
              disabled={isFetching}
              onClick={() => void refetch()}
              className="skd-tap inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
              {isFetching ? 'Memuat...' : 'Coba Lagi'}
            </button>
            <Link
              to="/simulasi?type=skb"
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Kembali ke Simulasi
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const correct = data.correctCount ?? 0;
  const wrong = data.wrongCount ?? 0;
  const empty = data.emptyCount ?? 0;
  const percent = data.scorePercent ?? 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-3.5 py-6 sm:px-6 sm:py-10">
      {/* Main Score Banner */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-5 bg-gradient-to-r from-indigo-700 to-indigo-900 px-5 py-6 text-white sm:flex-row sm:items-center sm:px-8 sm:py-7">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={handleSkbMochiClick}
              aria-label="Mochi merayakan atau menyemangati hasil tryout SKB kamu"
              className="shrink-0 cursor-pointer rounded-2xl bg-white/15 p-1 backdrop-blur-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <MochiCharacter
                size="sm"
                mood={mochiPurr ? 'purr' : percent >= 70 ? 'celebrate' : 'encourage'}
                nonce={mochiNonce}
                enableConfetti={percent >= 70}
                enablePurrParticles
              />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-white/20 px-2.5 py-0.5 text-xs font-bold">
                  {data.scoreLabel}
                </span>
                <span className="rounded-md bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
                  {data.status === 'auto_submitted' ? 'Waktu Habis (Otomatis)' : 'Selesai'}
                </span>
              </div>
              <h1 className="mt-2.5 text-xl font-extrabold sm:text-2xl">
                {data.packageTitle} · {data.positionLabel}
              </h1>
              <p className="mt-1 text-xs text-indigo-100 sm:text-sm">{data.agencyName}</p>
            </div>
          </div>

          <div className="shrink-0 rounded-2xl bg-white/15 px-6 py-4 text-center backdrop-blur-sm">
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
              Skor Latihan
            </div>
            <div className="mt-1 font-mono-timer text-4xl font-extrabold">{percent}%</div>
            <div className="mt-0.5 text-xs font-semibold text-indigo-100">
              {correct} benar dari {data.totalQuestions} soal
            </div>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-2 gap-3 border-b border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-4 sm:px-8">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-center">
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Benar
            </div>
            <div className="mt-1 font-mono-timer text-2xl font-extrabold text-emerald-900">
              {correct}
            </div>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-center">
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-rose-800">
              <XCircle className="h-3.5 w-3.5" />
              Salah
            </div>
            <div className="mt-1 font-mono-timer text-2xl font-extrabold text-rose-900">
              {wrong}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
            <div className="text-xs font-semibold text-slate-600">Kosong</div>
            <div className="mt-1 font-mono-timer text-2xl font-extrabold text-slate-900">
              {empty}
            </div>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-center">
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-amber-900">
              <Clock className="h-3.5 w-3.5" />
              Durasi Paket
            </div>
            <div className="mt-1 font-mono-timer text-2xl font-extrabold text-amber-950">
              {Math.round(data.durationSeconds / 60)}m
            </div>
          </div>
        </div>

        {/* Actions + Practice Score Notice */}
        <div className="space-y-4 p-5 sm:px-8 sm:py-6">
          <div className="flex flex-wrap gap-2.5">
            <Link
              to={`/simulasi/skb/${data.sessionId}/review`}
              className="skd-tap inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-800"
            >
              <BookOpenCheck className="h-4 w-4" />
              Lihat Pembahasan
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/simulasi?type=skb"
              className="skd-tap inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Pilih Tryout SKB Lain
            </Link>
            <Link
              to="/history?tab=skb"
              className="skd-tap inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              <History className="h-4 w-4" />
              Riwayat SKB
            </Link>
          </div>

          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Info className="h-3.5 w-3.5 shrink-0" />
            Ini nilai latihan ya, bukan penentu kelulusan resmi BKN.
          </p>
        </div>
      </div>

      {/* Per-Module Accuracy Breakdown */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-slate-900">Ringkasan per Materi</h2>
          <Link
            to={`/materi?learn=skb&agency=${encodeURIComponent(data.agencyId)}&position=${encodeURIComponent(data.positionId)}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:underline"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Buka Materi SKB
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {data.moduleBreakdown.map((mod) => (
            <div
              key={mod.moduleId}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-indigo-700">
                    {mod.syllabusGroup}
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900">{mod.moduleTitle}</div>
                </div>
                <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 font-mono-timer text-xs font-extrabold text-slate-800 ring-1 ring-slate-200">
                  {mod.correct}/{mod.total} ({mod.accuracyPercent}%)
                </span>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full ${
                    mod.accuracyPercent >= 75
                      ? 'bg-emerald-500'
                      : mod.accuracyPercent >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                  }`}
                  style={{ width: `${mod.accuracyPercent}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  Benar {mod.correct} · Salah {mod.wrong} · Kosong {mod.empty}
                </span>
                <Link
                  to={`/materi?learn=skb&agency=${encodeURIComponent(data.agencyId)}&position=${encodeURIComponent(data.positionId)}&module=${encodeURIComponent(mod.moduleId)}`}
                  className="font-semibold text-indigo-700 hover:underline"
                >
                  Pelajari →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
