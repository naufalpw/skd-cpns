import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  Flag,
  Lock,
  MessageSquareWarning,
  RefreshCw,
  X,
  XCircle,
  ZoomIn,
} from 'lucide-react';
import {
  CATEGORIES,
  parseOptionRationale,
  REPORT_REASON_LABELS,
  REPORT_REASONS,
  type Category,
  type ReportReason,
} from '@skd/shared';
import { ApiError, apiFetch, getFriendlyErrorMessage, resolveMediaUrl } from '../api/client';
import type { ReviewItemDto, SessionReviewResponse } from '../api/types';
import { CustomSelect } from '../components/ui/CustomSelect';
import { ImageLightbox } from '../components/ui/ImageLightbox';
import { AnimatedModal, SkeletonBlock, SlidingPill } from '../components/ui/MotionPrimitives';
import { RichContent } from '../components/ui/RichContent';

type ReviewFilter = 'all' | 'wrong' | 'empty' | 'doubtful';

export function ReviewPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [searchParams] = useSearchParams();
  const focusOrder = searchParams.get('no');

  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [category, setCategory] = useState<Category | 'ALL'>('ALL');
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null);

  const [reportTarget, setReportTarget] = useState<ReviewItemDto | null>(null);
  const [reportReason, setReportReason] = useState<ReportReason>('typo');
  const [reportDesc, setReportDesc] = useState('');
  const [reportedItemIds, setReportedItemIds] = useState<Set<string>>(new Set());
  const [reportError, setReportError] = useState<string | null>(null);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['session-review', sessionId, filter, category],
    queryFn: () => {
      const params = new URLSearchParams();
      if (filter !== 'all') params.set('filter', filter);
      if (category !== 'ALL') params.set('category', category);
      const qs = params.toString();
      return apiFetch<SessionReviewResponse>(
        `/api/v1/sessions/${sessionId}/review${qs ? `?${qs}` : ''}`,
      );
    },
    enabled: Boolean(sessionId),
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (!focusOrder || !data) return;
    const el = document.getElementById(`review-item-${focusOrder}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [focusOrder, data]);

  const reportMutation = useMutation({
    mutationFn: (payload: { itemId: string; reason: ReportReason; description: string }) =>
      apiFetch(`/api/v1/sessions/${sessionId}/items/${payload.itemId}/report`, {
        method: 'POST',
        json: { reason: payload.reason, description: payload.description },
      }),
    onSuccess: (_res, vars) => {
      setReportedItemIds((prev) => new Set(prev).add(vars.itemId));
      setReportTarget(null);
      setReportDesc('');
      setReportError(null);
    },
    onError: (err) => {
      setReportError(getFriendlyErrorMessage(err, 'Gagal mengirim laporan.'));
    },
  });

  const handleSubmitReport = (e: FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    setReportError(null);
    reportMutation.mutate({
      itemId: reportTarget.id,
      reason: reportReason,
      description: reportDesc,
    });
  };

  if (isLoading && !data) {
    return (
      <div className="mx-auto max-w-5xl space-y-5 px-3.5 py-6 sm:px-6 sm:py-8">
        <div className="flex justify-between">
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-4 w-24" />
        </div>
        <div className="space-y-2">
          <SkeletonBlock className="h-7 w-40" />
          <SkeletonBlock className="h-4 w-56" />
        </div>
        <SkeletonBlock className="h-14 w-full rounded-2xl" />
        <SkeletonBlock className="h-64 w-full rounded-2xl" />
        <SkeletonBlock className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (error) {
    const isLocked = error instanceof ApiError && error.code === 'REVIEW_LOCKED';
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          {isLocked ? (
            <Lock className="mx-auto h-10 w-10 text-amber-500" />
          ) : (
            <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          )}
          <h1 className="mt-4 text-lg font-bold text-slate-900">
            {isLocked ? 'Pembahasan Masih Terkunci' : 'Gagal Memuat Pembahasan'}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {getFriendlyErrorMessage(error, 'Terjadi kesalahan sistem.')}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row sm:gap-3">
            {isLocked ? (
              <Link
                to={`/exam/${sessionId}`}
                className="rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white"
              >
                Kembali ke Ujian
              </Link>
            ) : (
              <>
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
                  Ke Beranda
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="mx-auto max-w-5xl px-3.5 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Link
          to={`/exam/${sessionId}/result`}
          className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold text-slate-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          Kembali ke Hasil
        </Link>
        <div className="whitespace-nowrap text-xs font-semibold text-slate-500">
          Skor: <strong className="text-slate-900">{data.session.scores.total}</strong> /{' '}
          {data.session.scores.maxTotal}
        </div>
      </div>

      <h1 className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl">Pembahasan</h1>
      <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
        <span>{data.session.ruleSnapshot.ruleName}</span>
        {data.session.ruleSnapshot.editionLabel && (
          <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
            {data.session.ruleSnapshot.editionLabel}
          </span>
        )}
      </div>

      {/* Filter Bar */}
      <div className="mt-5 flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:p-4">
        <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
          {(
            [
              { key: 'all', label: `Semua (${data.counts.all})` },
              { key: 'wrong', label: `Salah (${data.counts.wrong})` },
              { key: 'empty', label: `Kosong (${data.counts.empty})` },
              { key: 'doubtful', label: `Ragu (${data.counts.doubtful})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`skd-tap relative isolate whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold ${
                filter === tab.key
                  ? 'text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {filter === tab.key && (
                <SlidingPill
                  layoutId="review-filter-pill"
                  className="absolute inset-0 z-0 rounded-lg bg-indigo-700"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-1.5 border-t border-slate-100 pt-2.5 sm:flex sm:border-0 sm:pt-0">
          {(['ALL', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`skd-tap relative isolate whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-bold sm:py-1 ${
                category === cat
                  ? 'border-indigo-600 text-indigo-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {category === cat && (
                <SlidingPill
                  layoutId="review-category-pill"
                  className="absolute inset-0 z-0 rounded-[7px] bg-indigo-50"
                />
              )}
              <span className="relative z-10">{cat === 'ALL' ? 'Semua' : cat}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Review Items */}
      <div
        className={`mt-6 space-y-5 transition-opacity duration-150 ${
          isFetching ? 'opacity-65' : 'opacity-100'
        }`}
      >
        {data.items.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Tidak ada soal pada filter ini.
          </div>
        ) : (
          data.items.map((item) => {
            const imgSrc = resolveMediaUrl(item.imageUrl);
            const isPerfect = item.awardedScore === 5;
            const isPartialTkp = !isPerfect && !item.isEmpty && item.category === 'TKP';
            const isWrong = !isPerfect && !item.isEmpty && item.category !== 'TKP';
            const hasReported = reportedItemIds.has(item.id);

            const articleBorder = isPerfect
              ? 'border-emerald-300'
              : isPartialTkp
                ? 'border-amber-300'
                : isWrong
                  ? 'border-rose-300'
                  : 'border-slate-200';

            const summaryBadgeClass = isPerfect
              ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
              : isPartialTkp
                ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-300'
                : isWrong
                  ? 'bg-rose-100 text-rose-800 ring-1 ring-rose-300'
                  : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200';

            return (
              <article
                key={item.id}
                id={`review-item-${item.questionOrder}`}
                className={`skd-review-card min-w-0 scroll-mt-20 rounded-2xl border bg-white p-4 shadow-xs sm:p-6 ${articleBorder}`}
              >
                {/* Header Row (2 clean rows on mobile, single row on sm+) */}
                <div className="flex flex-col gap-2 border-b border-slate-100 pb-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                  <div className="flex items-center justify-between gap-2 sm:hidden">
                    <span className="shrink-0 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-extrabold text-white">
                      No. {item.questionOrder}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${
                          isPerfect
                            ? 'bg-emerald-50 text-emerald-700'
                            : item.isEmpty
                              ? 'bg-slate-100 text-slate-600'
                              : item.category === 'TKP'
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {isPerfect ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 shrink-0" />
                        )}
                        +{item.awardedScore}
                      </span>
                      <button
                        type="button"
                        disabled={hasReported}
                        onClick={() => {
                          setReportTarget(item);
                          setReportReason('typo');
                          setReportDesc('');
                          setReportError(null);
                        }}
                        className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                      >
                        <MessageSquareWarning className="h-3.5 w-3.5 shrink-0" />
                        {hasReported ? 'Dilaporkan' : 'Laporkan'}
                      </button>
                    </div>
                  </div>

                  <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="hidden shrink-0 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-extrabold text-white sm:inline-block">
                      No. {item.questionOrder}
                    </span>
                    <span className="max-w-full rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold leading-snug text-indigo-800">
                      {item.category} • {item.subTopicName}
                    </span>
                    {item.isDoubtful && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-100 px-2 py-1 text-[11px] font-bold text-amber-900">
                        <Flag className="h-3 w-3 shrink-0" /> Ragu-ragu
                      </span>
                    )}
                    <span className="whitespace-nowrap text-[11px] text-slate-400">
                      v{item.questionVersion} • {item.timeSpentSeconds} dtk
                    </span>
                  </div>

                  <div className="hidden shrink-0 items-center gap-2 sm:flex">
                    <span
                      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${
                        isPerfect
                          ? 'bg-emerald-50 text-emerald-700'
                          : item.isEmpty
                            ? 'bg-slate-100 text-slate-600'
                            : item.category === 'TKP'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {isPerfect ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 shrink-0" />
                      )}
                      Skor: +{item.awardedScore}
                    </span>

                    <button
                      type="button"
                      disabled={hasReported}
                      onClick={() => {
                        setReportTarget(item);
                        setReportReason('typo');
                        setReportDesc('');
                        setReportError(null);
                      }}
                      className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                    >
                      <MessageSquareWarning className="h-3.5 w-3.5 shrink-0" />
                      {hasReported ? 'Dilaporkan' : 'Laporkan'}
                    </button>
                  </div>
                </div>

                {/* Stem */}
                <div className="mt-4 text-sm font-medium text-slate-900 sm:text-[15px]">
                  <RichContent content={item.stem} />
                </div>

                {/* Figural Image */}
                {imgSrc && (
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImage({
                        src: imgSrc,
                        alt: item.imageAlt ?? `Gambar Soal No. ${item.questionOrder}`,
                      })
                    }
                    className="mt-4 block w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-center hover:border-indigo-400"
                  >
                    <img
                      src={imgSrc}
                      alt={item.imageAlt ?? 'Gambar soal'}
                      loading="lazy"
                      decoding="async"
                      className="mx-auto max-h-60 w-auto rounded"
                    />
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700">
                      <ZoomIn className="h-3.5 w-3.5" /> Perbesar
                    </span>
                  </button>
                )}

                {/* Options List with Keys or TKP 1-5 Weights */}
                <div className="mt-4 space-y-2">
                  {item.options.map((opt) => {
                    const isSelected = item.selectedOptionId === opt.id;
                    const isBest = opt.scoreWeight === 5;
                    const isWrongSelected = isSelected && !isBest && item.category !== 'TKP';
                    const isTkpSelected = isSelected && !isBest && item.category === 'TKP';

                    let boxClass = 'border-slate-200 bg-white';
                    let letterClass = 'bg-slate-100 text-slate-700';
                    let textClass = 'text-slate-800';
                    let rationaleClass = 'text-slate-600';
                    let rationaleLabelClass = 'text-slate-500';
                    let selectedPillClass = 'bg-slate-100 text-slate-700';

                    if (isBest) {
                      boxClass = 'border-emerald-300 bg-emerald-100/75';
                      letterClass = 'bg-emerald-600 text-white';
                      textClass = 'text-emerald-950';
                      rationaleClass = 'font-medium text-emerald-900/90';
                      rationaleLabelClass = 'text-emerald-800';
                      selectedPillClass = 'bg-emerald-200/90 text-emerald-900';
                    } else if (isWrongSelected) {
                      boxClass = 'border-rose-300 bg-rose-100/75';
                      letterClass = 'bg-rose-600 text-white';
                      textClass = 'text-rose-950';
                      rationaleClass = 'font-medium text-rose-900/85';
                      rationaleLabelClass = 'text-rose-800';
                      selectedPillClass = 'bg-rose-200/90 text-rose-900';
                    } else if (isTkpSelected) {
                      boxClass = 'border-amber-300 bg-amber-100/75';
                      letterClass = 'bg-amber-600 text-white';
                      textClass = 'text-amber-950';
                      rationaleClass = 'font-medium text-amber-900/85';
                      rationaleLabelClass = 'text-amber-800';
                      selectedPillClass = 'bg-amber-200/90 text-amber-900';
                    }

                    const optImg = resolveMediaUrl(opt.imageUrl);

                    return (
                      <div
                        key={opt.id}
                        className={`flex min-w-0 items-start gap-2.5 rounded-xl border p-3 text-sm sm:gap-3 sm:p-3.5 ${boxClass}`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-extrabold ${letterClass}`}
                        >
                          {opt.displayLabel}
                        </span>
                        {optImg && (
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxImage({
                                src: optImg,
                                alt: `Pilihan ${opt.displayLabel} — ${opt.optionText}`,
                              })
                            }
                            className="shrink-0 rounded-lg border border-slate-200 bg-white p-1 transition hover:border-indigo-400"
                            title="Perbesar gambar pilihan"
                          >
                            <img
                              src={optImg}
                              alt={`Pilihan ${opt.displayLabel}`}
                              className="h-14 w-14 object-contain sm:h-16 sm:w-16"
                            />
                          </button>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col-reverse gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
                            <span className={`min-w-0 break-words text-[13px] leading-relaxed sm:text-sm ${textClass}`}>
                              <RichContent content={opt.optionText} inline />
                            </span>
                            {(isSelected || item.category === 'TKP' || isBest) && (
                              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                                {isSelected && (
                                  <span
                                    className={`whitespace-nowrap rounded px-2 py-0.5 text-[11px] font-bold ${selectedPillClass}`}
                                  >
                                    Pilihanmu
                                  </span>
                                )}
                                {item.category === 'TKP' ? (
                                  <span
                                    className={`whitespace-nowrap rounded px-2 py-0.5 text-[11px] font-extrabold ${
                                      opt.scoreWeight === 5
                                        ? 'bg-emerald-600 text-white'
                                        : opt.scoreWeight >= 3
                                          ? 'bg-amber-200/90 text-amber-950'
                                          : 'bg-slate-200 text-slate-800'
                                    }`}
                                  >
                                    Poin: {opt.scoreWeight}
                                  </span>
                                ) : (
                                  isBest && (
                                    <span className="whitespace-nowrap rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white">
                                      Benar (+5)
                                    </span>
                                  )
                                )}
                              </div>
                            )}
                          </div>
                          {opt.rationale && (() => {
                            const parsed = parseOptionRationale(opt.rationale);
                            return (
                              <div className={`mt-1.5 text-xs leading-relaxed ${rationaleClass}`}>
                                {parsed.lead ? (
                                  <>
                                    <span className={`font-bold ${rationaleLabelClass}`}>
                                      {parsed.lead}.
                                    </span>{' '}
                                    (<RichContent content={parsed.detail} inline />).
                                  </>
                                ) : (
                                  <>
                                    {item.category !== 'TKP' && (
                                      <span className={`mr-1 font-bold ${rationaleLabelClass}`}>
                                        Alasan:
                                      </span>
                                    )}
                                    <RichContent content={parsed.detail} inline />
                                  </>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Explanation Panel */}
                <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-950">
                      <BookOpenCheck className="h-4 w-4 text-indigo-700" />
                      Pembahasan • Jawaban {item.bestDisplayLabel ?? '-'}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold ${summaryBadgeClass}`}
                      >
                        Pilihanmu: {item.selectedDisplayLabel ?? 'Kosong'}
                      </span>
                      <Link
                        to={`/materi?topic=${encodeURIComponent(item.subTopicCode)}`}
                        className="skd-tap inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-white px-2 py-0.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-50"
                      >
                        <BookOpen className="h-3 w-3 shrink-0" />
                        Materi
                      </Link>
                    </div>
                  </div>
                  <div className="mt-2.5 text-sm text-slate-800">
                    <RichContent content={item.explanation} />
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Report Question Modal */}
      <AnimatedModal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        overlayClassName="bg-slate-950/60 p-4"
        panelClassName="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6"
      >
        {reportTarget && (
          <form onSubmit={handleSubmitReport}>
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Laporkan Soal No. {reportTarget.questionOrder}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {reportTarget.category} • {reportTarget.subTopicName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="skd-tap rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700" htmlFor="repReason">
                  Alasan
                </label>
                <CustomSelect<ReportReason>
                  id="repReason"
                  value={reportReason}
                  onChange={(val) => setReportReason(val)}
                  options={REPORT_REASONS.map((r) => ({
                    value: r,
                    label: REPORT_REASON_LABELS[r],
                  }))}
                  className="mt-1"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700" htmlFor="repDesc">
                  Keterangan
                </label>
                <textarea
                  id="repDesc"
                  required
                  minLength={5}
                  rows={4}
                  value={reportDesc}
                  onChange={(e) => setReportDesc(e.target.value)}
                  placeholder="Tulis kendala soal..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              {reportError && (
                <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {reportError}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="skd-tap rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={reportMutation.isPending}
                className="skd-tap rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {reportMutation.isPending ? 'Mengirim...' : 'Kirim Laporan'}
              </button>
            </div>
          </form>
        )}
      </AnimatedModal>

      <ImageLightbox
        open={Boolean(lightboxImage)}
        src={lightboxImage?.src ?? ''}
        alt={lightboxImage?.alt ?? ''}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}
