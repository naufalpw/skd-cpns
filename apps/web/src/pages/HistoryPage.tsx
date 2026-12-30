import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Play,
  ShieldAlert,
  Target,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import type {
  UserAnalyticsResponse,
  UserHistoryResponse,
  UserSkbHistoryResponse,
} from '../api/types';
import { EASE_OUT, SkeletonBlock, SlidingPill } from '../components/ui/MotionPrimitives';
import { QueryErrorBanner } from '../components/ui/QueryErrorBanner';
import { useAuth } from '../context/AuthContext';

type TrendMetric = 'scoreTotal' | 'scoreTwk' | 'scoreTiu' | 'scoreTkp';

export function HistoryPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'skb' ? 'skb' : 'skd';
  const [page, setPage] = useState(1);
  const [skbPage, setSkbPage] = useState(1);
  const [metric, setMetric] = useState<TrendMetric>('scoreTotal');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const setHistoryTab = (tab: 'skd' | 'skb') => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'skd') next.delete('tab');
    else next.set('tab', 'skb');
    setSearchParams(next, { replace: true });
  };

  const {
    data: analytics,
    isLoading: loadingAnalytics,
    error: analyticsError,
    refetch: refetchAnalytics,
    isFetching: fetchingAnalytics,
  } = useQuery({
    queryKey: ['me', 'analytics'],
    queryFn: () => apiFetch<UserAnalyticsResponse>('/api/v1/me/analytics'),
    enabled: Boolean(user),
  });

  const {
    data: history,
    isLoading: loadingHistory,
    isFetching: fetchingHistory,
    error: historyError,
    refetch: refetchHistory,
  } = useQuery({
    queryKey: ['me', 'sessions', page],
    queryFn: () => apiFetch<UserHistoryResponse>(`/api/v1/me/sessions?page=${page}&pageSize=10`),
    enabled: Boolean(user),
    placeholderData: keepPreviousData,
  });

  const {
    data: skbHistory,
    isLoading: loadingSkbHistory,
    isFetching: fetchingSkbHistory,
    error: skbHistoryError,
    refetch: refetchSkbHistory,
  } = useQuery({
    queryKey: ['me', 'skb-sessions', skbPage],
    queryFn: () =>
      apiFetch<UserSkbHistoryResponse>(`/api/v1/me/skb-sessions?page=${skbPage}&pageSize=10`),
    enabled: Boolean(user),
    placeholderData: keepPreviousData,
  });

  if (authLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row">
          <div className="space-y-2">
            <SkeletonBlock className="h-7 w-28" />
            <SkeletonBlock className="h-4 w-48" />
          </div>
          <div className="flex gap-2">
            <SkeletonBlock className="h-9 w-32 rounded-xl" />
            <SkeletonBlock className="h-9 w-24 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-12">
          <SkeletonBlock className="h-72 w-full rounded-2xl lg:col-span-7" />
          <SkeletonBlock className="h-72 w-full rounded-2xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-indigo-600" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">Perlu Masuk</h1>
          <p className="mt-2 text-sm text-slate-600">
            Masuk untuk melihat riwayat dan tren skor.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/auth?next=%2Fhistory"
              className="rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white"
            >
              Masuk
            </Link>
            <Link
              to="/briefing/mini_tryout"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700"
            >
              Simulasi Singkat
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const trend = analytics?.scoreTrend ?? [];
  const chartW = 680;
  const chartH = 220;
  const padX = 48;
  const padY = 24;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padY * 2;

  const values = trend.map((pt) => pt[metric]);
  const maxY = Math.max(25, ...values, metric === 'scoreTotal' ? 100 : 30);

  const points = trend.map((pt, idx) => {
    const x =
      trend.length === 1
        ? padX + innerW / 2
        : padX + (idx / Math.max(1, trend.length - 1)) * innerW;
    const y = padY + innerH - (pt[metric] / maxY) * innerH;
    return { x, y, pt };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const hovered = hoverIdx !== null ? points[hoverIdx] : null;

  return (
    <div className="mx-auto max-w-7xl px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">Riwayat</h1>
          <p className="mt-0.5 text-sm text-slate-600 sm:mt-1">
            Statistik SKD terpisah dari skor latihan simulasi SKB agar progres tetap jelas.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Link
            to={activeTab === 'skb' ? '/simulasi?type=skb' : '/simulasi'}
            className="whitespace-nowrap rounded-xl bg-indigo-700 px-4 py-2.5 text-center text-xs font-bold text-white hover:bg-indigo-800"
          >
            {activeTab === 'skb' ? 'Simulasi SKB' : 'Simulasi SKD'}
          </Link>
          <Link
            to={activeTab === 'skb' ? '/drill?tab=skb' : '/drill'}
            className="whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-center text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Latihan
          </Link>
        </div>
      </div>

      {/* SKD vs SKB History Switcher (keeps SKD KPIs & trend undistorted) */}
      <div
        role="tablist"
        aria-label="Pilih riwayat simulasi"
        className="mt-5 grid w-full max-w-md grid-cols-2 rounded-xl bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'skd'}
          onClick={() => setHistoryTab('skd')}
          className={`skd-tap relative isolate rounded-lg px-3 py-2 text-xs font-bold sm:text-sm ${
            activeTab === 'skd' ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {activeTab === 'skd' && (
            <SlidingPill
              layoutId="history-track-pill"
              className="absolute inset-0 z-0 rounded-lg bg-white shadow-xs"
            />
          )}
          <span className="relative z-10">
            Riwayat SKD {history ? `(${history.total})` : ''}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'skb'}
          onClick={() => setHistoryTab('skb')}
          className={`skd-tap relative isolate rounded-lg px-3 py-2 text-xs font-bold sm:text-sm ${
            activeTab === 'skb' ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {activeTab === 'skb' && (
            <SlidingPill
              layoutId="history-track-pill"
              className="absolute inset-0 z-0 rounded-lg bg-white shadow-xs"
            />
          )}
          <span className="relative z-10">
            Riwayat SKB {skbHistory ? `(${skbHistory.total})` : ''}
          </span>
        </button>
      </div>

      {activeTab === 'skb' ? (
        <section className="mt-5 space-y-5">
          {skbHistoryError && (
            <QueryErrorBanner
              error={skbHistoryError}
              title="Gagal memuat riwayat simulasi SKB"
              onRetry={() => void refetchSkbHistory()}
              retrying={fetchingSkbHistory}
            />
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Daftar Simulasi SKB</h2>
                <p className="text-xs text-slate-500">
                  Nilai ditampilkan sebagai skor latihan dan tidak memengaruhi statistik kelulusan SKD.
                </p>
              </div>
              {skbHistory && (
                <span className="text-xs font-semibold text-slate-500">
                  Total {skbHistory.total} sesi
                </span>
              )}
            </div>

            {loadingSkbHistory && !skbHistory ? (
              <div className="mt-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <SkeletonBlock key={i} className="h-20 w-full rounded-xl" />
                ))}
              </div>
            ) : !skbHistory || skbHistory.items.length === 0 ? (
              <div className="mt-4 rounded-xl bg-slate-50 px-4 py-10 text-center">
                <Briefcase className="mx-auto h-9 w-9 text-slate-400" />
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  Belum ada riwayat simulasi SKB.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Mulai salah satu paket Tryout SKB untuk melatih kompetensi jabatan dengan timer server.
                </p>
                <Link
                  to="/simulasi?type=skb"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800"
                >
                  Pilih Simulasi SKB
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {skbHistory.items.map((row) => (
                  <div
                    key={row.sessionId}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-indigo-900 px-2 py-0.5 text-[11px] font-bold text-white">
                          {row.packageTitle}
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          {row.positionLabel}
                        </span>
                        {row.status === 'in_progress' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                            <Clock className="h-3 w-3" />
                            Sedang Berjalan
                          </span>
                        ) : row.status === 'auto_submitted' ? (
                          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                            Waktu Habis
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            Selesai
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-600">{row.agencyName}</div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span>{new Date(row.startedAt).toLocaleString('id-ID')}</span>
                        <span>· {row.totalQuestions} soal</span>
                        {row.status !== 'in_progress' && (
                          <span className="font-semibold text-indigo-800">
                            · Skor latihan: {row.correctCount ?? 0}/{row.totalQuestions} (
                            {row.scorePercent ?? 0}%)
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      {row.status === 'in_progress' ? (
                        <Link
                          to={`/simulasi/skb/${row.sessionId}`}
                          className="skd-tap inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          Lanjutkan Simulasi
                        </Link>
                      ) : (
                        <>
                          <Link
                            to={`/simulasi/skb/${row.sessionId}/result`}
                            className="skd-tap rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Hasil
                          </Link>
                          <Link
                            to={`/simulasi/skb/${row.sessionId}/review`}
                            className="skd-tap inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            Pembahasan
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                ))}

                {skbHistory.total > skbHistory.pageSize && (
                  <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs sm:flex-row">
                    <span className="text-slate-500">
                      Halaman {skbHistory.page} dari{' '}
                      {Math.ceil(skbHistory.total / skbHistory.pageSize)}
                    </span>
                    <div className="flex w-full justify-center gap-2 sm:w-auto">
                      <button
                        type="button"
                        disabled={skbPage <= 1}
                        onClick={() => setSkbPage((p) => p - 1)}
                        className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 sm:flex-none"
                      >
                        Sebelumnya
                      </button>
                      <button
                        type="button"
                        disabled={skbPage * skbHistory.pageSize >= skbHistory.total}
                        onClick={() => setSkbPage((p) => p + 1)}
                        className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 sm:flex-none"
                      >
                        Berikutnya
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      ) : (
        <>

      {/* Error Banners (only visible if analytics or history failed) */}
      {(analyticsError || historyError) && (
        <QueryErrorBanner
          error={analyticsError ?? historyError}
          title="Sebagian data riwayat gagal dimuat"
          onRetry={() => {
            if (analyticsError) void refetchAnalytics();
            if (historyError) void refetchHistory();
          }}
          retrying={fetchingAnalytics || fetchingHistory}
          className="mt-5"
        />
      )}

      {/* KPI Summary Cards */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Total Sesi',
            value: analytics?.summary.totalCompletedSessions ?? 0,
            icon: BarChart3,
            color: 'text-indigo-700 bg-indigo-50',
          },
          {
            label: 'Lulus',
            value: analytics?.summary.passedSessions ?? 0,
            icon: CheckCircle2,
            color: 'text-emerald-700 bg-emerald-50',
          },
          {
            label: 'Skor Tertinggi',
            value: analytics?.summary.bestScore ?? 0,
            icon: Award,
            color: 'text-amber-700 bg-amber-50',
          },
          {
            label: 'Rata-rata',
            value: analytics?.summary.averageScore ?? 0,
            icon: TrendingUp,
            color: 'text-blue-700 bg-blue-50',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-5"
            >
              <div className="min-w-0">
                <div className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">
                  {kpi.label}
                </div>
                <div className="mt-1 font-mono-timer text-xl font-extrabold text-slate-900 sm:text-2xl">
                  {loadingAnalytics && !analytics ? (
                    <SkeletonBlock className="mt-1 h-7 w-12" />
                  ) : (
                    kpi.value
                  )}
                </div>
              </div>
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${kpi.color}`}
              >
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart + Weakest Sub-Topics */}
      <div className="mt-5 grid gap-5 sm:mt-6 sm:gap-6 lg:grid-cols-12">
        {/* Score Trend SVG Chart */}
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:col-span-7">
          <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Tren Skor</h2>
              <p className="text-xs text-slate-500">20 sesi terakhir • ketuk titik untuk detail</p>
            </div>
            <div className="grid w-full grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1 sm:flex sm:w-auto">
              {(
                [
                  { key: 'scoreTotal', label: 'Total' },
                  { key: 'scoreTwk', label: 'TWK' },
                  { key: 'scoreTiu', label: 'TIU' },
                  { key: 'scoreTkp', label: 'TKP' },
                ] as const
              ).map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMetric(m.key)}
                  className={`skd-tap relative isolate whitespace-nowrap rounded-md px-2 py-1 text-xs font-bold sm:px-2.5 ${
                    metric === m.key
                      ? 'text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {metric === m.key && (
                    <SlidingPill
                      layoutId="history-metric-pill"
                      className="absolute inset-0 z-0 rounded-md bg-white shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {loadingAnalytics && !analytics ? (
            <div className="mt-4 space-y-3">
              <SkeletonBlock className="h-48 w-full rounded-xl" />
            </div>
          ) : trend.length === 0 ? (
            <div className="flex h-56 flex-col items-center justify-center text-center text-sm text-slate-500">
              <p>Belum ada riwayat sesi.</p>
              <Link
                to="/briefing/mini_tryout"
                className="mt-3 text-xs font-bold text-indigo-700 hover:underline"
              >
                Mulai Simulasi Singkat →
              </Link>
            </div>
          ) : (
            <div className="relative mt-4 overflow-hidden">
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="block w-full">
                {/* Horizontal grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                  const y = padY + innerH * (1 - ratio);
                  const val = Math.round(maxY * ratio);
                  return (
                    <g key={ratio}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={chartW - padX}
                        y2={y}
                        stroke="#e2e8f0"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={padX - 8}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="10"
                        fill="#64748b"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {points.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#4338ca"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polyline}
                  />
                )}

                {points.map((p, idx) => (
                  <g
                    key={p.pt.sessionId}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoverIdx(idx)}
                    onMouseLeave={() => setHoverIdx(null)}
                    onClick={() => setHoverIdx((cur) => (cur === idx ? null : idx))}
                  >
                    <circle cx={p.x} cy={p.y} r={14} fill="transparent" />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={hoverIdx === idx ? 7 : 5}
                      fill={
                        p.pt.passedOverall === true
                          ? '#059669'
                          : p.pt.passedOverall === false
                            ? '#e11d48'
                            : '#4338ca'
                      }
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={p.x}
                      y={chartH - 4}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#64748b"
                    >
                      #{p.pt.index}
                    </text>
                  </g>
                ))}
              </svg>

              <AnimatePresence>
                {hovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 3 }}
                    transition={{ duration: 0.14, ease: EASE_OUT }}
                    className="mt-2 flex flex-col gap-1 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-2 text-xs text-slate-800 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
                  >
                    <span className="break-words">
                      <strong>Sesi #{hovered.pt.index}</strong> ({hovered.pt.ruleName}) •{' '}
                      {new Date(hovered.pt.date).toLocaleDateString('id-ID')}
                    </span>
                    <span className="whitespace-nowrap font-mono-timer font-bold text-indigo-800">
                      Total: {hovered.pt.scoreTotal} (TWK {hovered.pt.scoreTwk} / TIU{' '}
                      {hovered.pt.scoreTiu} / TKP {hovered.pt.scoreTkp})
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* Weakest 2-3 Sub-Topics Recommendations */}
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-rose-600" />
            <h2 className="text-sm font-bold text-slate-900">Perlu Dilatih</h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">Materi dengan akurasi terendah.</p>

          <div className="mt-4 space-y-3">
            {!analytics || analytics.weakestSubTopics.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                Belum ada data evaluasi.
              </div>
            ) : (
              analytics.weakestSubTopics.map((st) => (
                <div
                  key={st.subTopicId}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                        {st.category}
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-slate-900">{st.subTopicName}</h3>
                      <p className="text-[11px] text-slate-500">
                        {st.attempts} soal • Skor {st.totalAwarded}/{st.maxPossible}
                      </p>
                    </div>
                    <span className="font-mono-timer text-lg font-extrabold text-rose-600">
                      {st.accuracyPct}%
                    </span>
                  </div>

                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: Math.min(1, st.accuracyPct / 100) }}
                      transition={{ duration: 0.45, ease: EASE_OUT }}
                      style={{ transformOrigin: 'left center' }}
                      className="h-full w-full rounded-full bg-rose-500"
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      to={`/drill?subTopicId=${encodeURIComponent(st.subTopicId)}`}
                      className="skd-tap inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-800"
                    >
                      Latih Ulang
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to={`/materi?topic=${encodeURIComponent(st.subTopicCode)}`}
                      className="skd-tap inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Pelajari Materi
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Paginated Sessions List */}
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:mt-6 sm:p-6">
        <h2 className="text-sm font-bold text-slate-900">Daftar Sesi</h2>

        {loadingHistory && !history ? (
          <div className="mt-4 space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonBlock key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : !history || history.items.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Belum ada sesi tersimpan.
          </div>
        ) : (
          <div className={`transition-opacity duration-150 ${fetchingHistory ? 'opacity-65' : 'opacity-100'}`}>
            {/* Mobile Card Layout (0 horizontal scroll) */}
            <div className="mt-4 space-y-3 md:hidden">
              {history.items.map((row) => (
                <div
                  key={row.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="break-words text-sm font-bold text-slate-900">
                          {row.ruleName}
                        </span>
                        {row.editionLabel && (
                          <span className="shrink-0 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                            {row.editionLabel}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {new Date(row.startedAt).toLocaleString('id-ID')} • {row.totalQuestions} soal
                      </div>
                    </div>
                    <div className="shrink-0">
                      {row.status === 'in_progress' ? (
                        <span className="whitespace-nowrap rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          Berlangsung
                        </span>
                      ) : row.passedOverall === true ? (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3 shrink-0" /> Lulus
                        </span>
                      ) : row.passedOverall === false ? (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                          <XCircle className="h-3 w-3 shrink-0" /> Belum Lulus
                        </span>
                      ) : (
                        <span className="whitespace-nowrap rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                          Selesai
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-4 gap-1.5 rounded-lg bg-white p-2 text-center ring-1 ring-slate-100">
                    <div>
                      <div className="text-[10px] font-semibold text-slate-400">TWK</div>
                      <div className="font-mono-timer text-xs font-bold text-slate-800">
                        {row.scoreTwk ?? '-'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-slate-400">TIU</div>
                      <div className="font-mono-timer text-xs font-bold text-slate-800">
                        {row.scoreTiu ?? '-'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-slate-400">TKP</div>
                      <div className="font-mono-timer text-xs font-bold text-slate-800">
                        {row.scoreTkp ?? '-'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold text-indigo-500">Total</div>
                      <div className="font-mono-timer text-xs font-extrabold text-indigo-800">
                        {row.scoreTotal ?? '-'}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3">
                    {row.status === 'in_progress' ? (
                      <Link
                        to={`/exam/${row.id}`}
                        className="flex w-full items-center justify-center rounded-lg bg-indigo-700 px-3 py-2 text-xs font-bold text-white"
                      >
                        Lanjutkan
                      </Link>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          to={`/exam/${row.id}/result`}
                          className="flex items-center justify-center rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Hasil
                        </Link>
                        <Link
                          to={`/exam/${row.id}/review`}
                          className="inline-flex items-center justify-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                        >
                          <BookOpen className="h-3.5 w-3.5 shrink-0" /> Pembahasan
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Tablet & Desktop Table */}
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="py-3 pr-4">Sesi</th>
                    <th className="px-2.5 py-3">TWK</th>
                    <th className="px-2.5 py-3">TIU</th>
                    <th className="px-2.5 py-3">TKP</th>
                    <th className="px-2.5 py-3">Total</th>
                    <th className="px-2.5 py-3">Status</th>
                    <th className="py-3 pl-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.items.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 pr-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-slate-900">{row.ruleName}</span>
                          {row.editionLabel && (
                            <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                              {row.editionLabel}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">
                          {new Date(row.startedAt).toLocaleString('id-ID')} • {row.totalQuestions}{' '}
                          soal
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3.5 font-mono-timer font-semibold">
                        {row.scoreTwk ?? '-'}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3.5 font-mono-timer font-semibold">
                        {row.scoreTiu ?? '-'}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3.5 font-mono-timer font-semibold">
                        {row.scoreTkp ?? '-'}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3.5 font-mono-timer font-extrabold text-slate-900">
                        {row.scoreTotal ?? '-'}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3.5">
                        {row.status === 'in_progress' ? (
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                            Berlangsung
                          </span>
                        ) : row.passedOverall === true ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Lulus
                          </span>
                        ) : row.passedOverall === false ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                            <XCircle className="h-3.5 w-3.5" /> Belum Lulus
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                            Selesai
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap py-3.5 pl-3 text-right">
                        {row.status === 'in_progress' ? (
                          <Link
                            to={`/exam/${row.id}`}
                            className="rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white"
                          >
                            Lanjutkan
                          </Link>
                        ) : (
                          <div className="inline-flex gap-2">
                            <Link
                              to={`/exam/${row.id}/result`}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              Hasil
                            </Link>
                            <Link
                              to={`/exam/${row.id}/review`}
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                            >
                              <BookOpen className="h-3.5 w-3.5" /> Pembahasan
                            </Link>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {history.total > history.pageSize && (
              <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs sm:flex-row">
                <span className="text-slate-500">
                  Halaman {history.page} dari {Math.ceil(history.total / history.pageSize)}
                </span>
                <div className="flex w-full justify-center gap-2 sm:w-auto">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 sm:flex-none"
                  >
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    disabled={page * history.pageSize >= history.total}
                    onClick={() => setPage((p) => p + 1)}
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 sm:flex-none"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
        </>
      )}
    </div>
  );
}
