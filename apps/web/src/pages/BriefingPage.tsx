import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Clock,
  Info,
  Maximize2,
  Play,
  ShieldAlert,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { CATEGORY_LABELS, type Category } from '@skd/shared';
import { apiFetch, getFriendlyErrorMessage } from '../api/client';
import type { ActiveRulesResponse } from '../api/types';
import { EASE_OUT, SkeletonBlock, SlidingPill } from '../components/ui/MotionPrimitives';
import { QueryErrorBanner } from '../components/ui/QueryErrorBanner';
import { useAuth } from '../context/AuthContext';

export function BriefingPage() {
  const { mode } = useParams<{ mode: string }>();
  const resolvedMode = mode === 'full_cat' ? 'full_cat' : 'mini_tryout';
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();

  const [wantFullscreen, setWantFullscreen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    data,
    isLoading,
    error: rulesError,
    refetch: refetchRules,
    isFetching: fetchingRules,
  } = useQuery({
    queryKey: ['rules', 'active'],
    queryFn: () => apiFetch<ActiveRulesResponse>('/api/v1/rules/active'),
  });

  const editions = data?.editions ?? [];
  const requestedEdition = searchParams.get('edition');
  const selectedEditionCode =
    requestedEdition && editions.some((e) => e.editionCode === requestedEdition)
      ? requestedEdition
      : (data?.defaultEditionCode ?? requestedEdition ?? '2026');

  const selectedEdition =
    editions.find((e) => e.editionCode === selectedEditionCode) ?? editions[0] ?? null;

  const rule =
    resolvedMode === 'full_cat'
      ? (selectedEdition?.fullCat ?? data?.fullCat)
      : (selectedEdition?.miniTryout ?? data?.miniTryout);
  const availableByCat =
    selectedEdition?.availableQuestions ?? data?.availableQuestions ?? { TWK: 0, TIU: 0, TKP: 0 };

  const startMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ sessionId: string }>('/api/v1/sessions', {
        method: 'POST',
        json: {
          mode: resolvedMode,
          examRuleId: rule?.id,
          editionCode: selectedEditionCode,
        },
      }),
    onSuccess: async (res) => {
      if (wantFullscreen && document.documentElement.requestFullscreen) {
        try {
          await document.documentElement.requestFullscreen();
        } catch {
          // Ignore if browser rejects fullscreen
        }
      }
      navigate(`/exam/${res.sessionId}`);
    },
    onError: (err) => {
      setError(getFriendlyErrorMessage(err, 'Gagal memulai sesi ujian.'));
    },
  });

  if (resolvedMode === 'full_cat' && authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-3.5 py-6 sm:px-6 sm:py-10">
        <SkeletonBlock className="h-4 w-20" />
        <div className="mt-4 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row">
            <div className="space-y-2.5">
              <SkeletonBlock className="h-6 w-36" />
              <SkeletonBlock className="h-7 w-56" />
              <SkeletonBlock className="h-4 w-44" />
            </div>
            <SkeletonBlock className="h-20 w-full rounded-xl sm:w-44" />
          </div>
          <SkeletonBlock className="h-28 w-full rounded-2xl" />
          <SkeletonBlock className="h-44 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (resolvedMode === 'full_cat' && !user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center sm:py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <ShieldAlert className="mx-auto h-10 w-10 text-indigo-600" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">Perlu Masuk</h1>
          <p className="mt-2 text-sm text-slate-600">
            Masuk untuk mengikuti simulasi penuh dan menyimpan riwayat.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row sm:gap-3">
            <Link
              to={`/auth?next=${encodeURIComponent(`/briefing/full_cat?edition=${selectedEditionCode}`)}`}
              className="rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-800"
            >
              Masuk
            </Link>
            <Link
              to={`/briefing/mini_tryout?edition=${encodeURIComponent(selectedEditionCode)}`}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Mini-Tryout
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalTarget = rule?.totalQuestions ?? 0;
  const totalAvailable =
    selectedEdition?.totalAvailableQuestions ?? data?.totalAvailableQuestions ?? 0;
  const isBankSmallerThanTarget = rule ? totalAvailable < totalTarget : false;

  const categoryRows = rule
    ? (() => {
        let cursor = 1;
        return (['TWK', 'TIU', 'TKP'] as Category[]).map((cat) => {
          const cfg = rule.blueprintConfig.categories[cat];
          const startNo = cursor;
          const endNo = cursor + cfg.count - 1;
          cursor = endNo + 1;
          return { cat, cfg, startNo, endNo };
        });
      })()
    : [];

  return (
    <div className="mx-auto max-w-4xl px-3.5 py-6 sm:px-6 sm:py-10">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
        <div className="flex flex-col items-stretch justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start sm:pb-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                {resolvedMode === 'full_cat' ? 'Simulasi Penuh' : 'Mini-Tryout'}
              </span>
              {selectedEdition && (
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                  <Calendar className="h-3 w-3 shrink-0" />
                  {selectedEdition.editionLabel}
                </span>
              )}
            </div>
            <h1 className="mt-2.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
              Persiapan Ujian
            </h1>
            <p className="mt-1 break-words text-sm text-slate-600">
              {isLoading ? 'Memuat aturan...' : rule?.name}
            </p>
            {rule?.effectivePeriod && (
              <p className="mt-0.5 break-words text-xs text-slate-500">{rule.effectivePeriod}</p>
            )}
          </div>

          {rule && (
            <div className="flex w-full shrink-0 items-center justify-around gap-4 rounded-xl bg-slate-900 px-5 py-3 text-white sm:w-auto">
              <div className="text-center">
                <div className="font-mono-timer text-2xl font-extrabold">
                  {rule.durationMinutes}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                  Menit
                </div>
              </div>
              <div className="h-8 w-px bg-slate-700" />
              <div className="text-center">
                <div className="font-mono-timer text-2xl font-extrabold">
                  {rule.totalQuestions}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                  Soal
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Loading Skeleton while active rules load */}
        {isLoading && !data && (
          <div className="mt-6 space-y-5">
            <SkeletonBlock className="h-28 w-full rounded-2xl" />
            <div className="space-y-2.5">
              <SkeletonBlock className="h-4 w-44" />
              <SkeletonBlock className="h-16 w-full rounded-xl" />
              <SkeletonBlock className="h-16 w-full rounded-xl" />
              <SkeletonBlock className="h-16 w-full rounded-xl" />
            </div>
          </div>
        )}

        {rulesError && !data && (
          <QueryErrorBanner
            error={rulesError}
            title="Gagal memuat aturan ujian"
            onRetry={() => void refetchRules()}
            retrying={fetchingRules}
            className="mt-6"
          />
        )}

        {/* Multi-Year CPNS Edition Switcher */}
        {editions.length > 0 && (
          <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-3.5 sm:mt-6 sm:p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-950">
              <Calendar className="h-4 w-4 shrink-0 text-indigo-600" />
              Edisi Tahun
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {editions.map((ed) => {
                const active = ed.editionCode === selectedEditionCode;
                const edRule = resolvedMode === 'full_cat' ? ed.fullCat : ed.miniTryout;
                return (
                  <button
                    key={ed.editionCode}
                    type="button"
                    onClick={() => {
                      setError(null);
                      setSearchParams({ edition: ed.editionCode }, { replace: true });
                    }}
                    className={`skd-tap relative isolate rounded-xl border px-3.5 py-2.5 text-left ${
                      active
                        ? 'border-indigo-600 text-indigo-950'
                        : 'border-slate-200 bg-white/70 text-slate-700 hover:border-indigo-300 hover:bg-white'
                    }`}
                  >
                    {active && (
                      <SlidingPill
                        layoutId="briefing-edition-highlight"
                        className="absolute inset-0 z-0 rounded-xl bg-white shadow-xs ring-2 ring-indigo-200"
                      />
                    )}
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold">{ed.editionLabel}</span>
                        {ed.editionCode === data?.defaultEditionCode && (
                          <span className="shrink-0 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                            Terbaru
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 text-[11px] text-slate-500">
                        {edRule ? (
                          <>
                            <span className="whitespace-nowrap">
                              {edRule.totalQuestions} soal • {edRule.durationMinutes} mnt
                            </span>
                            <span className="whitespace-nowrap font-medium text-indigo-700">
                              {ed.totalAvailableQuestions} stok
                            </span>
                          </>
                        ) : (
                          <span>{ed.totalAvailableQuestions} soal tersedia</span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedEdition && selectedEdition.editionHighlights.length > 0 && (
              <motion.div
                key={selectedEditionCode}
                initial={{ opacity: 0.35 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.14, ease: EASE_OUT }}
                className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-indigo-100 pt-3"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-800">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  Cakupan:
                </span>
                {selectedEdition.editionHighlights.map((hl) => (
                  <span
                    key={hl}
                    className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-indigo-100"
                  >
                    {hl}
                  </span>
                ))}
              </motion.div>
            )}
          </div>
        )}

        {/* Composition & Passing Grade */}
        {rule && (
          <motion.div
            key={`${resolvedMode}-${selectedEditionCode}`}
            initial={{ opacity: 0.35, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            className="mt-6"
          >
            <h2 className="text-sm font-bold text-slate-900">Komposisi & Batas Lulus</h2>

            {/* Mobile Card Layout (0 horizontal scroll) */}
            <div className="mt-3 space-y-2.5 md:hidden">
              {categoryRows.map(({ cat, cfg, startNo, endNo }) => (
                <div
                  key={cat}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-slate-900">{cat}</span>
                      {cfg.count > 0 && (
                        <span className="whitespace-nowrap rounded bg-white px-1.5 py-0.5 font-mono-timer text-[11px] font-bold text-slate-600 ring-1 ring-slate-200">
                          No. {startNo}–{endNo}
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 whitespace-nowrap rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/70">
                      Batas Lulus: {cfg.passingGrade}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">{CATEGORY_LABELS[cat]}</div>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-slate-200/70 pt-2 text-xs">
                    <span className="text-slate-700">
                      <strong className="font-bold text-slate-900">{cfg.count} soal</strong>{' '}
                      <span className="text-slate-500">({availableByCat[cat]} tersedia)</span>
                    </span>
                    <span className="whitespace-nowrap text-[11px] font-medium text-slate-600">
                      {cat === 'TKP' ? 'Skala 1–5, 0 kosong' : '+5 benar, 0 salah'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Tablet & Desktop Table */}
            <div className="mt-3 hidden overflow-hidden rounded-xl border border-slate-200 md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Jumlah</th>
                    <th className="px-4 py-3">Nilai</th>
                    <th className="px-4 py-3">Batas Lulus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {categoryRows.map(({ cat, cfg, startNo, endNo }) => (
                    <tr key={cat}>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <div className="flex flex-wrap items-center gap-2">
                          <span>{cat}</span>
                          {cfg.count > 0 && (
                            <span className="whitespace-nowrap rounded bg-slate-100 px-1.5 py-0.5 font-mono-timer text-[11px] font-bold text-slate-600">
                              No. {startNo}–{endNo}
                            </span>
                          )}
                        </div>
                        <span className="block text-xs font-normal text-slate-500">
                          {CATEGORY_LABELS[cat]}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-bold text-slate-900">{cfg.count} soal</span>
                        <span className="block text-xs text-slate-500">
                          Tersedia: {availableByCat[cat]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {cat === 'TKP' ? '1–5 per pilihan, 0 kosong' : '+5 benar, 0 salah'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                          {cfg.passingGrade}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {isBankSmallerThanTarget && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              Tersedia <strong>{totalAvailable}</strong> dari <strong>{totalTarget} soal</strong>.
              Sesi menggunakan seluruh soal tersedia.
            </div>
          </div>
        )}

        {/* Integrity & Auto-Save Info */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-xs text-sky-950">
            <Wifi className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <div>
              <div className="font-bold">Simpan Otomatis</div>
              <p className="mt-1 text-sky-900/80">
                Jawaban tersimpan otomatis. Aman jika halaman dimuat ulang.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <div>
              <div className="font-bold">Syarat Kumpulkan</div>
              <p className="mt-1">
                Aktif saat semua soal terisi, atau otomatis terkumpul saat waktu habis.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 hidden items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600 md:flex">
          <Info className="h-4 w-4 shrink-0 text-slate-500" />
          <span>
            Pintasan:{' '}
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">
              A–E
            </kbd>{' '}
            pilih •{' '}
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">
              ←/→
            </kbd>{' '}
            pindah •{' '}
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">
              R
            </kbd>{' '}
            ragu
          </span>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {error}
          </div>
        )}

        {/* Action Row */}
        <div className="mt-6 flex flex-col items-stretch justify-between gap-3 border-t border-slate-100 pt-5 sm:mt-7 sm:flex-row sm:items-center sm:gap-4 sm:pt-6">
          <label className="inline-flex cursor-pointer items-center gap-2.5 py-1 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={wantFullscreen}
              onChange={(e) => setWantFullscreen(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <Maximize2 className="h-4 w-4 text-slate-500" />
            Layar penuh
          </label>

          <button
            type="button"
            disabled={isLoading || !rule || startMutation.isPending}
            onClick={() => startMutation.mutate()}
            className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-indigo-700/20 hover:bg-indigo-800 disabled:opacity-60 sm:w-auto"
          >
            {startMutation.isPending ? (
              'Menyiapkan...'
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                Mulai Ujian
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
