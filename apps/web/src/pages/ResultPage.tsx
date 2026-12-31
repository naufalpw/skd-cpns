import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  RefreshCw,
  RotateCcw,
  Timer,
  XCircle,
} from 'lucide-react';
import { CATEGORY_LABELS, CATEGORIES, parseOptionRationale, type Category } from '@skd/shared';
import { apiFetch, getFriendlyErrorMessage, resolveMediaUrl } from '../api/client';
import type { SessionResultResponse, SessionReviewResponse } from '../api/types';
import { MochiCharacter } from '../components/mascot/MochiCharacter';
import { DUR_FAST, EASE_OUT, SkeletonBlock, SlidingPill } from '../components/ui/MotionPrimitives';
import { RichContent } from '../components/ui/RichContent';
import { useAuth } from '../context/AuthContext';

export function ResultPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { user } = useAuth();
  const [selectedOrder, setSelectedOrder] = useState<number>(1);
  const [previewCategoryFilter, setPreviewCategoryFilter] = useState<'ALL' | Category>('ALL');
  const [mochiPurr, setMochiPurr] = useState(false);
  const [mochiNonce, setMochiNonce] = useState(0);
  const purrTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (purrTimerRef.current) window.clearTimeout(purrTimerRef.current);
    };
  }, []);

  const handleResultMochiClick = () => {
    setMochiPurr(true);
    setMochiNonce((n) => n + 1);
    if (purrTimerRef.current) window.clearTimeout(purrTimerRef.current);
    purrTimerRef.current = window.setTimeout(() => setMochiPurr(false), 1400);
  };

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['session-result', sessionId],
    queryFn: () => apiFetch<SessionResultResponse>(`/api/v1/sessions/${sessionId}/result`),
    enabled: Boolean(sessionId),
  });

  const { data: reviewData } = useQuery({
    queryKey: ['session-review-preview', sessionId],
    queryFn: () => apiFetch<SessionReviewResponse>(`/api/v1/sessions/${sessionId}/review`),
    enabled: Boolean(sessionId && data),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-3.5 py-6 sm:px-6 sm:py-10">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 bg-slate-100 px-4 py-6 sm:flex-row sm:items-center sm:px-8">
            <div className="space-y-2.5">
              <SkeletonBlock className="h-5 w-28" />
              <SkeletonBlock className="h-8 w-56" />
              <SkeletonBlock className="h-8 w-36 rounded-xl" />
            </div>
            <SkeletonBlock className="h-24 w-full rounded-2xl sm:w-44" />
          </div>
          <div className="grid grid-cols-2 gap-3 border-b border-slate-100 p-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonBlock key={i} className="h-12 w-full" />
            ))}
          </div>
          <div className="p-4 sm:p-8">
            <SkeletonBlock className="h-4 w-36" />
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <SkeletonBlock key={i} className="h-40 w-full rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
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
            {getFriendlyErrorMessage(error, 'Gagal memuat hasil ujian.')}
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
              to="/"
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { scores, metrics, ruleSnapshot } = data;

  const cards: Array<{
    cat: Category;
    info: typeof scores.twk;
    avgSec: number;
  }> = [
    {
      cat: 'TWK',
      info: scores.twk,
      avgSec: metrics?.avgTimePerCategory.TWK.avgSeconds ?? 0,
    },
    {
      cat: 'TIU',
      info: scores.tiu,
      avgSec: metrics?.avgTimePerCategory.TIU.avgSeconds ?? 0,
    },
    {
      cat: 'TKP',
      info: scores.tkp,
      avgSec: metrics?.avgTimePerCategory.TKP.avgSeconds ?? 0,
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-3.5 py-6 sm:px-6 sm:py-10">
      {/* Hero Banner */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div
          className={`px-4 py-5 text-white sm:px-8 sm:py-7 ${
            scores.passedOverall === true
              ? 'bg-gradient-to-r from-emerald-700 to-teal-700'
              : scores.passedOverall === false
                ? 'bg-gradient-to-r from-rose-700 to-red-700'
                : 'bg-gradient-to-r from-orange-600 to-amber-600'
          }`}
        >
          <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
              <button
                type="button"
                onClick={handleResultMochiClick}
                aria-label="Mochi merayakan atau menyemangati hasil tryout kamu"
                className="shrink-0 cursor-pointer rounded-2xl bg-white/15 p-1 backdrop-blur-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <MochiCharacter
                  size="sm"
                  mood={
                    mochiPurr
                      ? 'purr'
                      : scores.passedOverall === true
                        ? 'celebrate'
                        : scores.passedOverall === false
                          ? 'encourage'
                          : 'wave'
                  }
                  nonce={mochiNonce}
                  enableConfetti={scores.passedOverall === true}
                  enablePurrParticles
                />
              </button>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-white/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide">
                    {data.mode === 'full_cat'
                      ? 'Tryout Penuh'
                      : data.mode === 'mini_tryout'
                        ? 'Tryout Cepat'
                        : 'Latihan'}
                  </span>
                  {ruleSnapshot.editionLabel && (
                    <span className="rounded-md bg-white/25 px-2.5 py-1 text-[11px] font-bold">
                      {ruleSnapshot.editionLabel}
                    </span>
                  )}
                  {data.status === 'auto_submitted' && (
                    <span className="rounded-md bg-amber-400/90 px-2.5 py-1 text-[11px] font-bold text-amber-950">
                      Waktu Habis
                    </span>
                  )}
                </div>
                <h1 className="mt-2.5 break-words text-xl font-extrabold sm:mt-3 sm:text-3xl">
                  {ruleSnapshot.ruleName}
                </h1>

                {scores.passedOverall !== null && (
                  <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white/20 px-3 py-1.5 text-xs font-bold sm:px-3.5 sm:py-2 sm:text-sm">
                    {scores.passedOverall ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200 sm:h-5 sm:w-5" />
                        Lulus Nilai Minimal
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 shrink-0 text-white sm:h-5 sm:w-5" />
                        Belum Lulus
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="w-full shrink-0 rounded-2xl bg-white/15 px-5 py-3.5 text-center backdrop-blur-xs sm:w-auto sm:px-6 sm:py-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-white/80">
                Skor Total
              </div>
              <div className="mt-1 font-mono-timer text-3xl font-extrabold sm:text-4xl">
                {scores.total}
                <span className="text-base font-medium text-white/70 sm:text-lg">
                  {' '}
                  / {scores.maxTotal}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Metrics Strip */}
        {metrics && (
          <div className="grid grid-cols-2 border-b border-slate-100 bg-slate-50/70 text-center sm:grid-cols-4">
            <div className="border-r border-b border-slate-200/70 p-3.5 sm:border-b-0 sm:p-4">
              <div className="text-xs text-slate-500">Terjawab</div>
              <div className="mt-0.5 text-lg font-extrabold text-emerald-700">
                {metrics.answeredCount}
              </div>
            </div>
            <div className="border-b border-slate-200/70 p-3.5 sm:border-r sm:border-b-0 sm:p-4">
              <div className="text-xs text-slate-500">Kosong</div>
              <div className="mt-0.5 text-lg font-extrabold text-rose-600">
                {metrics.unansweredCount}
              </div>
            </div>
            <div className="border-r border-slate-200/70 p-3.5 sm:p-4">
              <div className="text-xs text-slate-500">Ragu</div>
              <div className="mt-0.5 text-lg font-extrabold text-amber-600">
                {metrics.doubtfulCount}
              </div>
            </div>
            <div className="p-3.5 sm:p-4">
              <div className="text-xs text-slate-500">Durasi</div>
              <div className="mt-0.5 whitespace-nowrap font-mono-timer text-lg font-extrabold text-slate-800">
                {Math.floor(metrics.totalTimeSpentSeconds / 60)}m {metrics.totalTimeSpentSeconds % 60}d
              </div>
            </div>
          </div>
        )}

        {/* Per-Category Cards (TWK, TIU, TKP) */}
        <div className="p-4 sm:p-8">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Skor per Kategori
          </h2>

          <div className="mt-4 grid gap-3 sm:gap-4 md:grid-cols-3 md:gap-3 lg:gap-4">
            {cards.map(({ cat, info, avgSec }) => {
              const pct = info.maxScore > 0 ? Math.round((info.score / info.maxScore) * 100) : 0;
              return (
                <div
                  key={cat}
                  className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 lg:p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-extrabold text-slate-900">{cat}</span>
                      {info.passed === true && (
                        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> Lulus
                        </span>
                      )}
                      {info.passed === false && (
                        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                          <XCircle className="h-3.5 w-3.5 shrink-0" /> Belum Lulus
                        </span>
                      )}
                      {info.passed === null && (
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                          Latihan
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{CATEGORY_LABELS[cat]}</p>

                    <div className="mt-3.5 flex flex-wrap items-baseline gap-1.5 sm:mt-4">
                      <span className="font-mono-timer text-3xl font-extrabold text-slate-900">
                        {info.score}
                      </span>
                      <span className="whitespace-nowrap text-xs font-medium text-slate-400">
                        / {info.maxScore} ({info.questionCount} soal)
                      </span>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: Math.min(1, pct / 100) }}
                        transition={{ duration: 0.45, ease: EASE_OUT }}
                        style={{ transformOrigin: 'left center' }}
                        className={`h-full w-full rounded-full ${
                          info.passed === false ? 'bg-rose-500' : 'bg-indigo-600'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-600 lg:text-xs">
                    {info.passed !== null && (
                      <div className="flex items-center justify-between gap-2 whitespace-nowrap">
                        <span className="inline-flex shrink-0 items-center gap-1">
                          <Award className="h-3.5 w-3.5 shrink-0 text-slate-400" /> Nilai Minimal
                        </span>
                        <strong className="shrink-0 text-slate-900">{info.passingGrade}</strong>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2 whitespace-nowrap">
                      <span className="inline-flex shrink-0 items-center gap-1">
                        <Timer className="h-3.5 w-3.5 shrink-0 text-slate-400" /> Rata-rata
                      </span>
                      <strong className="shrink-0 font-mono-timer text-slate-900">
                        {avgSec} dtk/soal
                      </strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Answer Key & Explanation Preview */}
          {reviewData && reviewData.items.length > 0 && (() => {
            const showCatFilter = reviewData.items.length > 35;
            const visibleItems =
              showCatFilter && previewCategoryFilter !== 'ALL'
                ? reviewData.items.filter((it) => it.category === previewCategoryFilter)
                : reviewData.items;
            const previewItem =
              visibleItems.find((it) => it.questionOrder === selectedOrder) ??
              visibleItems[0] ??
              reviewData.items[0]!;
            const bestOpt = previewItem.options.find((o) => o.id === previewItem.bestOptionId);
            const userOpt = previewItem.options.find((o) => o.id === previewItem.selectedOptionId);
            const isPerfect = previewItem.awardedScore === 5;
            const isPartialTkp =
              !isPerfect && !previewItem.isEmpty && previewItem.category === 'TKP';
            const isWrong = !isPerfect && !previewItem.isEmpty && previewItem.category !== 'TKP';

            const previewCardBorder = isPerfect
              ? 'border-emerald-300'
              : isPartialTkp
                ? 'border-amber-300'
                : isWrong
                  ? 'border-rose-300'
                  : 'border-slate-300';

            const userBadgeStyle = isPerfect
              ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
              : isPartialTkp
                ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-300'
                : isWrong
                  ? 'bg-rose-100 text-rose-800 ring-1 ring-rose-300'
                  : 'bg-slate-100 text-slate-600 ring-1 ring-slate-300';

            return (
              <div className="mt-7 border-t border-slate-100 pt-6 sm:mt-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-600">
                    <BookOpenCheck className="h-4 w-4 shrink-0 text-indigo-600" />
                    Jawaban & Pembahasan
                  </h2>
                  <Link
                    to={`/exam/${data.id}/review?no=${previewItem.questionOrder}`}
                    className="whitespace-nowrap text-xs font-bold text-indigo-700 hover:underline"
                  >
                    Detail No. {previewItem.questionOrder} →
                  </Link>
                </div>

                {/* Quick Category Filter for long sessions (>35 questions) */}
                {showCatFilter && (
                  <div className="mt-3 grid grid-cols-4 gap-1.5 sm:flex sm:flex-wrap">
                    {(['ALL', ...CATEGORIES] as const).map((cat) => {
                      const catCount =
                        cat === 'ALL'
                          ? reviewData.items.length
                          : reviewData.items.filter((it) => it.category === cat).length;
                      const active = previewCategoryFilter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setPreviewCategoryFilter(cat);
                            const nextPool =
                              cat === 'ALL'
                                ? reviewData.items
                                : reviewData.items.filter((it) => it.category === cat);
                            if (
                              nextPool.length > 0 &&
                              !nextPool.some((it) => it.questionOrder === selectedOrder)
                            ) {
                              setSelectedOrder(nextPool[0]!.questionOrder);
                            }
                          }}
                          className={`skd-tap relative isolate whitespace-nowrap rounded-lg px-2 py-1.5 text-[11px] font-bold sm:px-3 sm:text-xs ${
                            active
                              ? 'text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {active && (
                            <SlidingPill
                              layoutId="result-preview-cat-pill"
                              className="absolute inset-0 z-0 rounded-lg bg-indigo-700"
                            />
                          )}
                          <span className="relative z-10">
                            {cat === 'ALL' ? 'Semua' : cat} ({catCount})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Number Strip */}
                <div className="mt-3 grid grid-cols-4 gap-1.5 min-[420px]:grid-cols-5 sm:mt-4 sm:grid-cols-6 sm:gap-2 md:grid-cols-8 lg:grid-cols-10">
                  {visibleItems.map((it) => {
                    const active = it.questionOrder === previewItem.questionOrder;
                    const itemPerfect = it.awardedScore === 5;
                    let pillColor = 'border-rose-200 bg-rose-50 text-rose-800';
                    if (itemPerfect) pillColor = 'border-emerald-200 bg-emerald-50 text-emerald-800';
                    else if (it.isEmpty) pillColor = 'border-slate-200 bg-slate-100 text-slate-600';
                    else if (it.category === 'TKP') pillColor = 'border-amber-200 bg-amber-50 text-amber-800';

                    return (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() => setSelectedOrder(it.questionOrder)}
                        className={`skd-tap flex w-full items-center justify-center gap-0.5 whitespace-nowrap rounded-lg border py-1.5 font-mono-timer text-[11px] font-bold tabular-nums focus:outline-none sm:text-xs ${pillColor} ${
                          active ? 'ring-2 ring-indigo-600 ring-offset-1' : 'hover:opacity-85'
                        }`}
                      >
                        <span>#{it.questionOrder}</span>
                        <span className="text-[9.5px] opacity-80 sm:text-[10px]">
                          ({it.bestDisplayLabel ?? '-'})
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Item Explanation Preview Card */}
                <motion.div
                  key={previewItem.id}
                  initial={{ opacity: 0.35, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: DUR_FAST, ease: EASE_OUT }}
                  className={`mt-4 min-w-0 rounded-2xl border bg-slate-50/70 p-3.5 sm:p-5 ${previewCardBorder}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="shrink-0 rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                        No. {previewItem.questionOrder}
                      </span>
                      <span className="max-w-full rounded-md bg-white px-2 py-0.5 text-xs font-bold leading-snug text-indigo-800 ring-1 ring-slate-200">
                        {previewItem.category} • {previewItem.subTopicName}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold sm:gap-2 sm:text-xs">
                      <span className={`whitespace-nowrap rounded-md px-2 py-1 sm:px-2.5 ${userBadgeStyle}`}>
                        Pilihanmu: {previewItem.selectedDisplayLabel ?? 'Kosong'} (+
                        {previewItem.awardedScore})
                      </span>
                      <span className="whitespace-nowrap rounded-md bg-emerald-600 px-2 py-1 text-white sm:px-2.5">
                        Jawaban: {previewItem.bestDisplayLabel ?? '-'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 min-w-0 text-sm font-medium text-slate-900">
                    <RichContent content={previewItem.stem} />
                  </div>

                  {bestOpt && (() => {
                    const bestImg = resolveMediaUrl(bestOpt.imageUrl);
                    const isUserBest = Boolean(userOpt && userOpt.id === bestOpt.id);
                    const parsedBest = bestOpt.rationale
                      ? parseOptionRationale(bestOpt.rationale)
                      : null;
                    return (
                      <div className="mt-3 flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-100/75 px-3.5 py-3 text-xs">
                        {bestImg && (
                          <img
                            src={bestImg}
                            alt={`Jawaban ${bestOpt.displayLabel}`}
                            loading="lazy"
                            decoding="async"
                            className="h-14 w-14 shrink-0 rounded-lg border border-emerald-200 bg-white p-1 object-contain"
                          />
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="font-bold text-emerald-900">
                              Jawaban: {bestOpt.displayLabel}
                            </div>
                            {isUserBest && (
                              <span className="shrink-0 rounded-md bg-emerald-200/90 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                                Pilihanmu
                              </span>
                            )}
                          </div>
                          <div className="font-medium leading-relaxed text-emerald-950">
                            <RichContent content={bestOpt.optionText} inline />
                          </div>
                          {parsedBest && (
                            <div className="leading-relaxed text-emerald-900/90">
                              {parsedBest.lead ? (
                                <>
                                  <span className="font-bold text-emerald-900">
                                    {parsedBest.lead}.
                                  </span>{' '}
                                  (<RichContent content={parsedBest.detail} inline />).
                                </>
                              ) : (
                                <RichContent content={parsedBest.detail} inline />
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {userOpt && userOpt.id !== bestOpt?.id && (() => {
                    const userImg = resolveMediaUrl(userOpt.imageUrl);
                    const isTkpPartial = previewItem.category === 'TKP';
                    const parsedUser = userOpt.rationale
                      ? parseOptionRationale(userOpt.rationale)
                      : null;
                    return (
                      <div
                        className={`mt-2 flex items-start gap-3 rounded-xl border px-3.5 py-3 text-xs ${
                          isTkpPartial
                            ? 'border-amber-300 bg-amber-100/75'
                            : 'border-rose-300 bg-rose-100/75'
                        }`}
                      >
                        {userImg && (
                          <img
                            src={userImg}
                            alt={`Pilihan ${userOpt.displayLabel}`}
                            loading="lazy"
                            decoding="async"
                            className={`h-14 w-14 shrink-0 rounded-lg border bg-white p-1 object-contain ${
                              isTkpPartial ? 'border-amber-200' : 'border-rose-200'
                            }`}
                          />
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div
                            className={`font-bold ${
                              isTkpPartial ? 'text-amber-900' : 'text-rose-900'
                            }`}
                          >
                            Pilihanmu: {userOpt.displayLabel}
                            {isTkpPartial ? ` • Poin ${userOpt.scoreWeight}` : ''}
                          </div>
                          <div
                            className={`font-medium leading-relaxed ${
                              isTkpPartial ? 'text-amber-950' : 'text-rose-950'
                            }`}
                          >
                            <RichContent content={userOpt.optionText} inline />
                          </div>
                          {parsedUser && (
                            <div
                              className={`leading-relaxed ${
                                isTkpPartial ? 'text-amber-900/90' : 'text-rose-900/90'
                              }`}
                            >
                              {parsedUser.lead ? (
                                <>
                                  <span
                                    className={`font-bold ${
                                      isTkpPartial ? 'text-amber-900' : 'text-rose-900'
                                    }`}
                                  >
                                    {parsedUser.lead}.
                                  </span>{' '}
                                  (<RichContent content={parsedUser.detail} inline />).
                                </>
                              ) : (
                                <RichContent content={parsedUser.detail} inline />
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {previewItem.isEmpty && (
                    <div className="mt-2 space-y-0.5 rounded-xl border border-slate-300 bg-slate-100 px-3.5 py-2.5 text-xs text-slate-700">
                      <div className="font-bold text-slate-800">Pilihanmu: Kosong</div>
                      <div>Tidak dijawab (+0)</div>
                    </div>
                  )}

                  <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
                    <div className="font-bold text-slate-900">Pembahasan:</div>
                    <div className="mt-1.5">
                      <RichContent content={previewItem.explanation} />
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })()}

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:mt-8 sm:flex-row sm:items-center sm:justify-between sm:pt-6">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
              <Link
                to={`/exam/${data.id}/review`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-800 sm:w-auto"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                Lihat Pembahasan
              </Link>

              {user ? (
                <Link
                  to="/history"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50 sm:w-auto"
                >
                  <BarChart3 className="h-4 w-4 shrink-0 text-indigo-600" />
                  Riwayat
                </Link>
              ) : (
                <Link
                  to="/auth?next=%2Fhistory"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3 text-sm font-bold text-indigo-800 hover:bg-indigo-100 sm:w-auto"
                >
                  <Clock className="h-4 w-4 shrink-0" />
                  Masuk buat Simpan Riwayat
                </Link>
              )}
            </div>

            <Link
              to={
                data.mode === 'drill'
                  ? `/drill${ruleSnapshot.editionCode ? `?edition=${encodeURIComponent(ruleSnapshot.editionCode)}` : ''}`
                  : `/briefing/${data.mode}${ruleSnapshot.editionCode ? `?edition=${encodeURIComponent(ruleSnapshot.editionCode)}` : ''}`
              }
              className="inline-flex items-center justify-center gap-1.5 py-1 text-xs font-bold text-slate-600 hover:text-indigo-700 sm:justify-start"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              Ulangi
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
