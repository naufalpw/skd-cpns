import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  ShieldCheck,
  WifiOff,
  Zap,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import type { ActiveRulesResponse } from '../api/types';
import { EASE_OUT, SkeletonBlock, SlidingPill } from '../components/ui/MotionPrimitives';
import { QueryErrorBanner } from '../components/ui/QueryErrorBanner';
import { prefetchRoute } from '../utils/lazyWithRetry';

export function LandingPage() {
  const navigate = useNavigate();
  const [selectedEditionCode, setSelectedEditionCode] = useState<string | null>(null);

  const {
    data: activeRules,
    isLoading: loadingRules,
    error: rulesError,
    refetch: refetchRules,
    isFetching: fetchingRules,
  } = useQuery({
    queryKey: ['rules', 'active'],
    queryFn: () => apiFetch<ActiveRulesResponse>('/api/v1/rules/active'),
  });

  const editions = activeRules?.editions ?? [];
  const activeEditionCode = selectedEditionCode ?? activeRules?.defaultEditionCode ?? '2026';
  const currentEdition =
    editions.find((e) => e.editionCode === activeEditionCode) ?? editions[0] ?? null;

  const fullRule = currentEdition?.fullCat ?? activeRules?.fullCat;
  const miniRule = currentEdition?.miniTryout ?? activeRules?.miniTryout;
  const availableQuestionsCount =
    currentEdition?.totalAvailableQuestions ?? activeRules?.totalAvailableQuestions ?? 0;
  const editionQuery = `?edition=${encodeURIComponent(activeEditionCode)}`;
  const activeEditionLabel = currentEdition?.editionLabel ?? `CPNS ${activeEditionCode}`;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-slate-50 via-white to-slate-50">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-12 lg:px-8 lg:pt-16">
        <div className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0.2, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: EASE_OUT }}
            className="min-w-0 lg:col-span-7"
          >
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
              Belajar dan Simulasi <span className="text-indigo-700">CPNS</span>
            </h1>
            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-slate-600 sm:mt-4 sm:text-lg">
              Pelajari materi dan kerjakan paket tryout SKD (Seleksi Kompetensi Dasar) serta SKB (Seleksi Kompetensi Bidang) dengan timer server dan pembahasan.
            </p>

            {/* Primary CTAs */}
            <div className="mt-6 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-3">
              <button
                type="button"
                onMouseEnter={() => prefetchRoute('/briefing/mini_tryout')}
                onFocus={() => prefetchRoute('/briefing/mini_tryout')}
                onClick={() => navigate(`/briefing/mini_tryout${editionQuery}`)}
                className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-indigo-700/20 hover:bg-indigo-800 sm:w-auto"
              >
                <Zap className="h-4 w-4 shrink-0" />
                <span>Coba SKD ({miniRule?.totalQuestions ?? 15} Soal)</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>

              <button
                type="button"
                onMouseEnter={() => prefetchRoute('/simulasi')}
                onFocus={() => prefetchRoute('/simulasi')}
                onClick={() => navigate('/simulasi')}
                className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 shadow-sm hover:border-indigo-300 hover:bg-indigo-50/40 sm:w-auto"
              >
                <Clock className="h-4 w-4 shrink-0 text-indigo-600" />
                Simulasi Ujian
              </button>

              <Link
                to={`/drill${editionQuery}`}
                onMouseEnter={() => prefetchRoute('/drill')}
                onFocus={() => prefetchRoute('/drill')}
                className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100/80 px-5 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-200/70 sm:w-auto"
              >
                <BookOpenCheck className="h-4 w-4 shrink-0 text-slate-600" />
                Latihan Soal
              </Link>

              <Link
                to="/materi"
                onMouseEnter={() => prefetchRoute('/materi')}
                onFocus={() => prefetchRoute('/materi')}
                className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 sm:w-auto"
              >
                <BookOpen className="h-4 w-4 shrink-0 text-indigo-600" />
                Materi
              </Link>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              Coba SKD (15 soal) & baca Materi gratis tanpa masuk. Masuk akun diperlukan untuk Paket Tryout penuh SKD/SKB dan Riwayat.
            </p>
          </motion.div>

          {/* Live Active SKD Rule Card */}
          <motion.div
            initial={{ opacity: 0.25, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, delay: 0.05, ease: EASE_OUT }}
            className="min-w-0 lg:col-span-5"
          >
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-200/50 sm:p-6">
              {loadingRules && !activeRules ? (
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-4">
                    <SkeletonBlock className="h-3 w-24" />
                    <div className="mt-2 flex gap-2">
                      <SkeletonBlock className="h-8 w-28" />
                      <SkeletonBlock className="h-8 w-24" />
                      <SkeletonBlock className="h-8 w-24" />
                    </div>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 space-y-2">
                      <SkeletonBlock className="h-5 w-20" />
                      <SkeletonBlock className="h-6 w-48" />
                      <SkeletonBlock className="h-3 w-36" />
                    </div>
                    <SkeletonBlock className="h-16 w-16 rounded-xl" />
                  </div>
                  <div className="space-y-3">
                    <SkeletonBlock className="h-16 w-full rounded-xl" />
                    <SkeletonBlock className="h-16 w-full rounded-xl" />
                    <SkeletonBlock className="h-16 w-full rounded-xl" />
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-4">
                    <SkeletonBlock className="h-4 w-24" />
                    <SkeletonBlock className="h-4 w-24" />
                  </div>
                </div>
              ) : rulesError && !activeRules ? (
                <QueryErrorBanner
                  error={rulesError}
                  title="Gagal memuat aturan SKD"
                  onRetry={() => void refetchRules()}
                  retrying={fetchingRules}
                />
              ) : (
                <>
                  {editions.length > 0 && (
                    <div className="mb-4 border-b border-slate-100 pb-4">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                        Edisi Tahun
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {editions.map((ed) => {
                          const isSelected = ed.editionCode === activeEditionCode;
                          return (
                            <button
                              key={ed.editionCode}
                              type="button"
                              onClick={() => setSelectedEditionCode(ed.editionCode)}
                              className={`skd-tap relative isolate inline-flex items-center whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-bold sm:px-3 ${
                                isSelected
                                  ? 'text-white'
                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {isSelected && (
                                <SlidingPill
                                  layoutId="landing-edition-pill"
                                  className="absolute inset-0 z-0 rounded-lg bg-indigo-700 shadow-xs"
                                />
                              )}
                              <span className="relative z-10 inline-flex items-center">
                                {ed.editionLabel}
                                {ed.editionCode === activeRules?.defaultEditionCode && (
                                  <span
                                    className={`ml-1.5 rounded px-1 py-0.5 text-[9px] font-extrabold uppercase ${
                                      isSelected
                                        ? 'bg-white/20 text-white'
                                        : 'bg-indigo-100 text-indigo-700'
                                    }`}
                                  >
                                    Terbaru
                                  </span>
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <motion.div
                    key={activeEditionCode}
                    initial={{ opacity: 0.35, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <span className="inline-flex items-center rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                          {activeEditionLabel}
                        </span>
                        <h2 className="mt-2 break-words text-base font-bold text-slate-900 sm:text-lg">
                          {fullRule?.name ?? 'SKD CPNS'}
                        </h2>
                        {fullRule?.effectivePeriod && (
                          <p className="mt-0.5 break-words text-xs text-slate-500">
                            {fullRule.effectivePeriod}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 rounded-xl bg-indigo-50 px-3 py-2 text-center">
                        <div className="font-mono-timer text-xl font-extrabold text-indigo-700">
                          {fullRule?.durationMinutes ?? 100}
                        </div>
                        <div className="text-[10px] font-semibold uppercase text-indigo-600">
                          Menit
                        </div>
                      </div>
                    </div>

                    {currentEdition && currentEdition.editionHighlights.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {currentEdition.editionHighlights.map((hl) => (
                          <span
                            key={hl}
                            className="rounded-md border border-indigo-100 bg-indigo-50/60 px-2 py-0.5 text-[11px] font-medium text-indigo-900"
                          >
                            {hl}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 space-y-3">
                      {(
                        [
                          {
                            key: 'TWK' as const,
                            title: 'TWK',
                            scoring: '+5 benar, 0 salah',
                            color: 'bg-blue-600',
                          },
                          {
                            key: 'TIU' as const,
                            title: 'TIU',
                            scoring: '+5 benar, 0 salah',
                            color: 'bg-indigo-600',
                          },
                          {
                            key: 'TKP' as const,
                            title: 'TKP',
                            scoring: 'Skala 1–5, 0 kosong',
                            color: 'bg-violet-600',
                          },
                        ] as const
                      ).map((cat) => {
                        const cfg = fullRule?.blueprintConfig.categories[cat.key];
                        return (
                          <div
                            key={cat.key}
                            className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5 sm:px-4 sm:py-3"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${cat.color}`} />
                                <span className="text-sm font-bold text-slate-800">{cat.title}</span>
                              </div>
                              <div className="mt-0.5 text-xs text-slate-500">{cat.scoring}</div>
                            </div>
                            <div className="shrink-0 whitespace-nowrap text-right">
                              <div className="text-sm font-bold text-slate-900">
                                {cfg?.count ?? '-'} Soal
                              </div>
                              <div className="text-xs font-medium text-emerald-700">
                                Batas Lulus: {cfg?.passingGrade ?? '-'}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                      <span>
                        Skor maks:{' '}
                        <strong className="font-bold text-slate-900">
                          {(fullRule?.totalQuestions ?? 110) * 5}
                        </strong>
                      </span>
                      <span>
                        <strong className="font-bold text-indigo-700">
                          {availableQuestionsCount} soal
                        </strong>{' '}
                        tersedia
                      </span>
                    </div>
                  </motion.div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="border-t border-slate-200/80 bg-white py-8 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Pembahasan Terkunci',
                desc: 'Jawaban dan pembahasan terbuka setelah selesai.',
              },
              {
                icon: Clock,
                title: 'Timer Server',
                desc: 'Otomatis tutup saat waktu habis.',
              },
              {
                icon: WifiOff,
                title: 'Simpan Otomatis',
                desc: 'Aman saat koneksi terganggu.',
              },
              {
                icon: Layers,
                title: 'Paket Tryout',
                desc: '10 paket SKD & 3 paket SKB per formasi.',
              },
            ].map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0.2, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: 0.04 * idx, ease: EASE_OUT }}
                  className="min-w-0 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 transition duration-150 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-white hover:shadow-md hover:shadow-slate-200/60 sm:p-5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 sm:h-10 sm:w-10">
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <h3 className="mt-3 text-[13px] font-bold leading-snug text-slate-900 sm:mt-4 sm:text-sm">
                    {feat.title}
                  </h3>
                  <p className="mt-1 text-[11.5px] leading-snug text-slate-600 sm:mt-1.5 sm:text-xs sm:leading-relaxed">
                    {feat.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl bg-slate-900 px-5 py-5 text-white sm:mt-10 sm:flex-row sm:items-center sm:px-6">
            <div className="flex min-w-0 items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div className="min-w-0">
                <div className="text-sm font-bold">Modul materi & latihan per materi</div>
                <div className="mt-0.5 text-xs leading-relaxed text-slate-300">
                  Pelajari ringkasan SKD (TWK, TIU, TKP), SKB khusus, lalu uji per sub-topik.
                </div>
              </div>
            </div>
            <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
              <Link
                to="/materi"
                onMouseEnter={() => prefetchRoute('/materi')}
                onFocus={() => prefetchRoute('/materi')}
                className="skd-tap inline-flex w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 sm:w-auto sm:py-2"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Buka Materi
              </Link>
              <Link
                to="/drill"
                className="skd-tap inline-flex w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-slate-900 hover:bg-indigo-50 sm:w-auto sm:py-2"
              >
                Buka Latihan
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
