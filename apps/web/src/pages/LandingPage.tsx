import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { apiFetch } from '../api/client';
import type { ActiveRulesResponse } from '../api/types';
import { InteractiveSampleCard } from '../components/landing/InteractiveSampleCard';
import { EASE_OUT, SkeletonBlock } from '../components/ui/MotionPrimitives';
import { QueryErrorBanner } from '../components/ui/QueryErrorBanner';
import { useAuth } from '../context/AuthContext';
import { prefetchRoute } from '../utils/lazyWithRetry';

const LEARNING_TRACKS = [
  {
    index: '01',
    title: 'Simulasi Tryout',
    desc: '10 paket SKD penuh (110 soal, 100 menit) dan 6 paket SKB bertimer server.',
    action: 'Buka Simulasi',
    to: '/simulasi',
  },
  {
    index: '02',
    title: 'Latihan per Topik',
    desc: 'Fokus pada submateri tertentu atau latih 198 soal SKB dengan pembahasan langsung.',
    action: 'Buka Latihan',
    to: '/drill',
  },
  {
    index: '03',
    title: 'Materi & Kuis',
    desc: 'Ringkasan bertahap TWK, TIU, TKP, dan SKB disertai kuis submateri tersinkron.',
    action: 'Buka Materi',
    to: '/materi',
  },
] as const;

export function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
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
    currentEdition?.totalAvailableQuestions ?? activeRules?.totalAvailableQuestions ?? 1256;
  const editionQuery = `?edition=${encodeURIComponent(activeEditionCode)}`;
  const activeEditionLabel = currentEdition?.editionLabel ?? `CPNS ${activeEditionCode}`;

  const twkCfg = fullRule?.blueprintConfig.categories.TWK;
  const tiuCfg = fullRule?.blueprintConfig.categories.TIU;
  const tkpCfg = fullRule?.blueprintConfig.categories.TKP;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] text-[#0F172A]">
      {/* Section 1: Clean Editorial Split Hero + Live 1-Question Interactive Preview */}
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-12 lg:px-8 lg:pt-14">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left: Clear Message + 2 Adaptive CTAs + Factual Strip */}
          <motion.div
            initial={{ opacity: 0.2, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className="min-w-0 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#64748B]">
              <span className="h-2 w-2 rounded-full bg-[#FF4A4A]" aria-hidden="true" />
              <span>SKD &amp; SKB CPNS 2026</span>
            </div>

            <h1 className="mt-3.5 text-3xl font-extrabold leading-[1.12] tracking-tight text-[#0F172A] sm:text-5xl">
              Latihan CAT CPNS yang langsung terasa nyata.
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#475569] sm:text-base">
              Kerjakan 10 paket Tryout SKD, 6 paket Tryout SKB (Kemenkum &amp; Kemenkop), latihan
              topik, dan materi dengan timer server serta pembahasan runtut.
            </p>

            {/* Exactly 2 Clean Adaptive CTAs */}
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
              {user ? (
                <>
                  <button
                    type="button"
                    onMouseEnter={() => prefetchRoute('/simulasi')}
                    onFocus={() => prefetchRoute('/simulasi')}
                    onClick={() => navigate('/simulasi')}
                    className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#1D4ED8] sm:w-auto"
                  >
                    <span>Pilih Paket Tryout</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>
                  <Link
                    to="/history"
                    onMouseEnter={() => prefetchRoute('/history')}
                    onFocus={() => prefetchRoute('/history')}
                    className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-[#0F172A] hover:border-slate-400 hover:bg-slate-50 sm:w-auto"
                  >
                    Buka Riwayat
                  </Link>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onMouseEnter={() => prefetchRoute('/briefing/mini_tryout')}
                    onFocus={() => prefetchRoute('/briefing/mini_tryout')}
                    onClick={() => navigate(`/briefing/mini_tryout${editionQuery}`)}
                    className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#1D4ED8] sm:w-auto"
                  >
                    <span>Coba {miniRule?.totalQuestions ?? 15} Soal Gratis</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>
                  <Link
                    to="/simulasi"
                    onMouseEnter={() => prefetchRoute('/simulasi')}
                    onFocus={() => prefetchRoute('/simulasi')}
                    className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-[#0F172A] hover:border-slate-400 hover:bg-slate-50 sm:w-auto"
                  >
                    Lihat Paket Tryout
                  </Link>
                </>
              )}
            </div>

            <p className="mt-3 text-xs text-[#64748B]">
              {user
                ? `Masuk sebagai ${user.name} · progres latihan dan timer simulasi tersimpan di akun.`
                : 'Mulai 15 soal singkat & baca materi tanpa akun. Masuk hanya untuk Tryout penuh dan Riwayat.'}
            </p>

            {/* Compact 3-Metric Factual Hairline Strip */}
            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-200 pt-5">
              <div>
                <dt className="text-[11px] font-medium text-[#64748B]">Tryout SKD</dt>
                <dd className="mt-1 font-mono-timer text-lg font-extrabold text-[#0F172A] sm:text-xl">
                  10 <span className="font-sans text-xs font-medium text-[#64748B]">paket</span>
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[#64748B]">Tryout SKB</dt>
                <dd className="mt-1 font-mono-timer text-lg font-extrabold text-[#0F172A] sm:text-xl">
                  6 <span className="font-sans text-xs font-medium text-[#64748B]">paket</span>
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[#64748B]">Bank Soal SKD</dt>
                <dd className="mt-1 font-mono-timer text-lg font-extrabold text-[#0F172A] sm:text-xl">
                  {availableQuestionsCount.toLocaleString('id-ID')}
                </dd>
              </div>
            </dl>
          </motion.div>

          {/* Right: Live 1-Question Interactive Preview */}
          <motion.div
            initial={{ opacity: 0.25, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: 0.04, ease: EASE_OUT }}
            className="min-w-0 lg:col-span-6"
          >
            <InteractiveSampleCard />
          </motion.div>
        </div>
      </section>

      {/* Section 2: 3 Editorial Tracks + Compact Passing Grade Strip */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {/* 3-Column Editorial Navigation Strip (01, 02, 03) */}
          <div className="grid divide-y divide-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0">
            {LEARNING_TRACKS.map((track, idx) => (
              <Link
                key={track.index}
                to={track.to}
                onMouseEnter={() => prefetchRoute(track.to)}
                onFocus={() => prefetchRoute(track.to)}
                className={`group flex flex-col justify-between py-5 transition md:py-2 ${
                  idx === 0
                    ? 'md:pr-7'
                    : idx === 1
                      ? 'md:px-7'
                      : 'md:pl-7'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-timer text-xs font-bold text-[#64748B]">
                      {track.index}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]" />
                  </div>
                  <h2 className="mt-2 text-base font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                    {track.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B] sm:text-[13px]">
                    {track.desc}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                  {track.action}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>

          {/* Compact Single-Row Passing Grade Strip */}
          <div className="mt-8 border-t border-slate-200 pt-6">
            {loadingRules && !activeRules ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <SkeletonBlock className="h-5 w-40" />
                <div className="flex gap-3">
                  <SkeletonBlock className="h-5 w-28" />
                  <SkeletonBlock className="h-5 w-28" />
                  <SkeletonBlock className="h-5 w-28" />
                </div>
              </div>
            ) : rulesError && !activeRules ? (
              <QueryErrorBanner
                error={rulesError}
                title="Gagal memuat info ambang batas SKD"
                onRetry={() => void refetchRules()}
                retrying={fetchingRules}
              />
            ) : (
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">
                    Ambang Batas SKD ({activeEditionLabel})
                  </span>
                  {editions.length > 1 && (
                    <div
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-0.5"
                      role="group"
                      aria-label="Pilih edisi aturan SKD"
                    >
                      {editions.map((ed) => {
                        const selected = ed.editionCode === activeEditionCode;
                        return (
                          <button
                            key={ed.editionCode}
                            type="button"
                            onClick={() => setSelectedEditionCode(ed.editionCode)}
                            className={`rounded-md px-2 py-0.5 font-mono-timer text-[11px] font-bold transition ${
                              selected
                                ? 'bg-white text-[#0F172A] shadow-xs'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            {ed.editionCode}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#475569]">
                  <span>
                    <strong className="font-bold text-[#0F172A]">TWK</strong>{' '}
                    <span className="font-mono-timer">{twkCfg?.count ?? 30}</span> soal · PG{' '}
                    <strong className="font-mono-timer text-[#0F172A]">
                      {twkCfg?.passingGrade ?? 65}
                    </strong>
                  </span>
                  <span>
                    <strong className="font-bold text-[#0F172A]">TIU</strong>{' '}
                    <span className="font-mono-timer">{tiuCfg?.count ?? 35}</span> soal · PG{' '}
                    <strong className="font-mono-timer text-[#0F172A]">
                      {tiuCfg?.passingGrade ?? 80}
                    </strong>
                  </span>
                  <span>
                    <strong className="font-bold text-[#0F172A]">TKP</strong>{' '}
                    <span className="font-mono-timer">{tkpCfg?.count ?? 45}</span> soal · PG{' '}
                    <strong className="font-mono-timer text-[#0F172A]">
                      {tkpCfg?.passingGrade ?? 166}
                    </strong>
                  </span>
                  <span className="text-[#64748B]">
                    <span className="font-mono-timer font-semibold text-[#0F172A]">
                      {fullRule?.durationMinutes ?? 100}
                    </span>{' '}
                    menit · maks{' '}
                    <span className="font-mono-timer font-semibold text-[#0F172A]">
                      {(fullRule?.totalQuestions ?? 110) * 5}
                    </span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
