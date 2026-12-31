import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MotionConfig, motion, useMotionValue } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, Clock, MonitorPlay, Pause, Play } from 'lucide-react';
import { apiFetch } from '../api/client';
import type { ActiveRulesResponse } from '../api/types';
import {
  BrandMascot,
  type MascotReactionState,
} from '../components/landing/BrandMascot';
import { DynamicHeroBackdrop } from '../components/landing/DynamicHeroBackdrop';
import {
  InteractivePlatformPreview,
  type PreviewTabId,
} from '../components/landing/InteractivePlatformPreview';
import {
  InteractiveSampleCard,
  type SampleReactionPayload,
} from '../components/landing/InteractiveSampleCard';
import { EASE_OUT, SkeletonBlock } from '../components/ui/MotionPrimitives';
import { QueryErrorBanner } from '../components/ui/QueryErrorBanner';
import { useAuth } from '../context/AuthContext';
import { prefetchRoute } from '../utils/lazyWithRetry';

const LANDING_MOTION_STORAGE_KEY = 'skd_landing_motion_paused';

const MASCOT_TIPS: ReadonlyArray<string> = [
  'Tip CAT: tekan tombol A–E di keyboard untuk menjawab jauh lebih cepat!',
  'Tip TKP: semua opsi bernilai 1–5, jadi jangan pernah mengosongkan soal TKP.',
  'Tip Waktu: mentok 60 detik di satu soal? Tandai Ragu (R) lalu lanjut dulu.',
  'Target 2026: TWK min. 65, TIU min. 80, TKP min. 166 dalam 100 menit.',
  'Tersedia 10 paket Tryout SKD & 6 paket Tryout SKB dengan timer server!',
];

export function LandingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [selectedEditionCode, setSelectedEditionCode] = useState<string | null>(null);
  const [hoveredTrack, setHoveredTrack] = useState<'01' | '02' | '03' | null>(null);
  const [previewTab, setPreviewTab] = useState<PreviewTabId>(() =>
    location.hash === '#penilaian' ? 'scoring' : 'cat',
  );
  const [motionPaused, setMotionPaused] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(LANDING_MOTION_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const toggleMotionPaused = useCallback(() => {
    setMotionPaused((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(LANDING_MOTION_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  // Shared 60fps pointer MotionValues (0 React re-renders per mouse pixel)
  const heroRef = useRef<HTMLElement | null>(null);
  const mouseX = useMotionValue(320);
  const mouseY = useMotionValue(220);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const pointerActive = useMotionValue(0);

  // Mascot live state synced with InteractiveSampleCard & direct clicks
  const [streak, setStreak] = useState(0);
  const tipIndexRef = useRef(0);
  const [reaction, setReaction] = useState<MascotReactionState>({
    mood: 'idle',
    message: 'Coba pilih jawaban di kartu soal — aku temani cek hasilnya!',
    nonce: 0,
  });

  useEffect(() => {
    if (motionPaused) {
      normX.set(0);
      normY.set(0);
      pointerActive.set(0);
      return;
    }

    const handleWindowPointerMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = heroRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;

      normX.set(Math.max(-1, Math.min(1, (x / rect.width) * 2 - 1)));
      normY.set(Math.max(-1, Math.min(1, (y / rect.height) * 2 - 1)));

      if (inside) {
        mouseX.set(x);
        mouseY.set(y);
        pointerActive.set(1);
      } else {
        pointerActive.set(0);
      }
    };

    const handlePointerExit = () => {
      normX.set(0);
      normY.set(0);
      pointerActive.set(0);
    };

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerExit);
    window.addEventListener('blur', handlePointerExit);

    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      document.removeEventListener('mouseleave', handlePointerExit);
      window.removeEventListener('blur', handlePointerExit);
    };
  }, [motionPaused, mouseX, mouseY, normX, normY, pointerActive]);

  const handleSampleReaction = useCallback((payload: SampleReactionPayload) => {
    setStreak(payload.streak);
    setReaction((prev) => ({
      mood: payload.mood,
      message: payload.message,
      nonce: prev.nonce + 1,
    }));
  }, []);

  const handleOptionHover = useCallback((hovering: boolean) => {
    setReaction((prev) => {
      if (hovering && prev.mood === 'idle') {
        return { ...prev, mood: 'curious', message: 'Hmm... kira-kira opsi mana yang paling tepat?' };
      }
      if (!hovering && prev.mood === 'curious') {
        return { ...prev, mood: 'idle', message: 'Coba pilih jawaban di kartu soal — aku temani cek hasilnya!' };
      }
      return prev;
    });
  }, []);

  const handlePokeMascot = useCallback(() => {
    const tip = MASCOT_TIPS[tipIndexRef.current % MASCOT_TIPS.length]!;
    tipIndexRef.current += 1;
    setReaction((prev) => ({
      mood: 'poked',
      message: tip,
      nonce: prev.nonce + 1,
    }));
  }, []);

  const jumpToLandingSection = useCallback((sectionId: string) => {
    if (sectionId === 'penilaian') {
      setPreviewTab('scoring');
      document.getElementById('pratinjau-cat')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (sectionId === 'pratinjau-cat') {
      setPreviewTab('cat');
      document.getElementById('pratinjau-cat')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // Sync Navbar quick-jump hashes & repeated section clicks
  useEffect(() => {
    const hashId = location.hash.replace(/^#/, '');
    if (hashId === 'penilaian' || hashId === 'pratinjau-cat' || hashId === 'coba-soal') {
      const timer = window.setTimeout(() => jumpToLandingSection(hashId), 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [location.hash, jumpToLandingSection]);

  useEffect(() => {
    const onJump = (e: Event) => {
      const sectionId = (e as CustomEvent<string>).detail;
      if (sectionId) jumpToLandingSection(sectionId);
    };
    window.addEventListener('skd-landing-jump', onJump);
    return () => window.removeEventListener('skd-landing-jump', onJump);
  }, [jumpToLandingSection]);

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
  const availableQuestionsCount =
    currentEdition?.totalAvailableQuestions ?? activeRules?.totalAvailableQuestions ?? 1256;
  const activeEditionLabel = currentEdition?.editionLabel ?? `CPNS ${activeEditionCode}`;

  const twkCfg = fullRule?.blueprintConfig.categories.TWK;
  const tiuCfg = fullRule?.blueprintConfig.categories.TIU;
  const tkpCfg = fullRule?.blueprintConfig.categories.TKP;

  return (
    <MotionConfig reducedMotion="never">
      <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] text-[#0F172A]">
        {/* Section 1: Pointer-Reactive Dynamic Hero + Mascot + Live 1-Question Preview */}
        <section
          id="coba-soal"
          ref={heroRef}
          className="relative scroll-mt-16 overflow-hidden bg-[#F8FAFC]"
        >
          <DynamicHeroBackdrop
            mouseX={mouseX}
            mouseY={mouseY}
            normX={normX}
            normY={normY}
            pointerActive={pointerActive}
            motionPaused={motionPaused}
          />

          <div className="relative z-10 mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-12 lg:px-8 lg:pt-14">
            <div className="grid items-start gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
              {/* Left Column: Sharp Copy + 2 Adaptive CTAs + Interactive Mascot + Metrics */}
              <motion.div
                initial={{ opacity: 0.2, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="min-w-0 lg:col-span-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      {!motionPaused && (
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF4A4A] opacity-60" />
                      )}
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF4A4A]" />
                    </span>
                    <span>SKD &amp; SKB CPNS 2026</span>
                  </div>

                  <button
                    type="button"
                    onClick={toggleMotionPaused}
                    aria-pressed={motionPaused}
                    title={
                      motionPaused
                        ? 'Aktifkan efek animasi dan kursor di halaman ini'
                        : 'Jeda efek animasi dan kursor di halaman ini'
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-[#64748B] shadow-2xs transition hover:border-slate-300 hover:bg-white hover:text-[#0F172A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
                  >
                    {motionPaused ? (
                      <>
                        <Play className="h-3 w-3 text-[#2563EB]" />
                        <span>Aktifkan Efek</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-3 w-3 text-slate-400" />
                        <span>Jeda Efek</span>
                      </>
                    )}
                  </button>
                </div>

              <h1 className="mt-3.5 text-3xl font-extrabold leading-[1.12] tracking-tight text-[#0F172A] sm:text-5xl">
                Latihan CAT CPNS yang langsung terasa nyata.
              </h1>

              <p className="mt-3.5 max-w-lg text-sm leading-relaxed text-[#475569] sm:text-base">
                Kerjakan 10 paket Tryout SKD, 6 paket Tryout SKB (Kemenkum &amp; Kemenkop), latihan
                topik, dan materi dengan timer server serta pembahasan runtut.
              </p>

              {/* 2 Clean Adaptive CTAs */}
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
                {user ? (
                  <>
                    <button
                      type="button"
                      onMouseEnter={() => prefetchRoute('/simulasi')}
                      onFocus={() => prefetchRoute('/simulasi')}
                      onClick={() => navigate('/simulasi')}
                      className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-bold text-white shadow-sm shadow-[#2563EB]/25 hover:bg-[#1D4ED8] sm:w-auto"
                    >
                      <span>Pilih Paket Tryout</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </button>
                    <Link
                      to="/history"
                      onMouseEnter={() => prefetchRoute('/history')}
                      onFocus={() => prefetchRoute('/history')}
                      className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/90 px-5 py-3.5 text-sm font-semibold text-[#0F172A] hover:border-slate-400 hover:bg-white sm:w-auto"
                    >
                      Buka Riwayat
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/auth?tab=register"
                      onMouseEnter={() => prefetchRoute('/auth')}
                      onFocus={() => prefetchRoute('/auth')}
                      className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-bold text-white shadow-sm shadow-[#2563EB]/25 hover:bg-[#1D4ED8] sm:w-auto"
                    >
                      <span>Daftar Gratis</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => jumpToLandingSection('pratinjau-cat')}
                      className="skd-tap inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/90 px-5 py-3.5 text-sm font-semibold text-[#0F172A] hover:border-slate-400 hover:bg-white sm:w-auto"
                    >
                      <MonitorPlay className="h-4 w-4 shrink-0 text-[#2563EB]" />
                      Lihat Pratinjau CAT
                    </button>
                  </>
                )}
              </div>

              <p className="mt-2.5 text-xs text-[#64748B]">
                {user
                  ? `Masuk sebagai ${user.name} · progres latihan dan timer simulasi tersimpan di akun.`
                  : 'Daftar akun gratis untuk membuka 10 Tryout SKD, 6 Tryout SKB, materi, dan riwayat skor.'}
              </p>

              {/* Interactive Brand Mascot Companion */}
              <div className="mt-6">
                <BrandMascot
                  reaction={reaction}
                  streak={streak}
                  motionPaused={motionPaused}
                  onPoke={handlePokeMascot}
                />
              </div>

              {/* Compact 3-Metric Factual Hairline Strip */}
              <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-slate-200/90 pt-5">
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

            {/* Right Column: Live 1-Question Interactive Preview synced with Mascot */}
            <motion.div
              initial={{ opacity: 0.25, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: 0.04, ease: EASE_OUT }}
              className="min-w-0 lg:col-span-6"
            >
              <InteractiveSampleCard
                onReaction={handleSampleReaction}
                onHoverOption={handleOptionHover}
                motionPaused={motionPaused}
                isAuthenticated={Boolean(user)}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 2: Adaptive — 4-Tab Interactive Preview (Guest) OR 3 Quick Workspace Cards (Logged In) */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {!user ? (
            <InteractivePlatformPreview
              activeTab={previewTab}
              onTabChange={setPreviewTab}
              motionPaused={motionPaused}
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
            {/* 01 Simulasi Tryout — Interactive mini timer + progress bar preview */}
            <Link
              to="/simulasi"
              onMouseEnter={() => {
                setHoveredTrack('01');
                prefetchRoute('/simulasi');
              }}
              onMouseLeave={() => setHoveredTrack(null)}
              onFocus={() => {
                setHoveredTrack('01');
                prefetchRoute('/simulasi');
              }}
              onBlur={() => setHoveredTrack(null)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-[#F8FAFC]/60 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:bg-white hover:shadow-md hover:shadow-slate-900/[0.04]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-timer text-xs font-bold text-[#64748B]">01</span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]" />
                </div>

                {/* Micro-animated preview: CAT timer + fill bar */}
                <div
                  aria-hidden="true"
                  className="mt-3 rounded-xl border border-slate-200/80 bg-white p-2.5"
                >
                  <div className="flex items-center justify-between text-[10px] font-semibold">
                    <span className="inline-flex items-center gap-1 font-mono-timer text-[#0F172A]">
                      <Clock className="h-3 w-3 text-[#2563EB]" />
                      {hoveredTrack === '01' ? '99:48' : '100:00'}
                    </span>
                    <span className="font-mono-timer text-[#64748B]">
                      {hoveredTrack === '01' ? '82/110' : '45/110'}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      animate={{ width: !motionPaused && hoveredTrack === '01' ? '76%' : '42%' }}
                      transition={{ duration: motionPaused ? 0 : 0.35, ease: EASE_OUT }}
                      className="h-full rounded-full bg-[#2563EB]"
                    />
                  </div>
                </div>

                <h2 className="mt-3.5 text-base font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                  Simulasi Tryout
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                  10 paket SKD penuh (110 soal, 100 menit) dan 6 paket SKB bertimer server.
                </p>
              </div>
              <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                Buka Simulasi
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </Link>

            {/* 02 Latihan per Topik — Interactive staggered category chips */}
            <Link
              to="/drill"
              onMouseEnter={() => {
                setHoveredTrack('02');
                prefetchRoute('/drill');
              }}
              onMouseLeave={() => setHoveredTrack(null)}
              onFocus={() => {
                setHoveredTrack('02');
                prefetchRoute('/drill');
              }}
              onBlur={() => setHoveredTrack(null)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-[#F8FAFC]/60 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:bg-white hover:shadow-md hover:shadow-slate-900/[0.04]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-timer text-xs font-bold text-[#64748B]">02</span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]" />
                </div>

                {/* Micro-animated preview: topic chips lighting up */}
                <div
                  aria-hidden="true"
                  className="mt-3 flex flex-wrap gap-1.5 rounded-xl border border-slate-200/80 bg-white p-2.5"
                >
                  {(['TWK', 'TIU', 'TKP', 'SKB'] as const).map((chip, idx) => (
                    <motion.span
                      key={chip}
                      animate={{
                        y: !motionPaused && hoveredTrack === '02' ? -2 : 0,
                        backgroundColor:
                          !motionPaused && hoveredTrack === '02' && idx % 2 === 0
                            ? '#2563EB'
                            : !motionPaused && hoveredTrack === '02' && idx === 3
                              ? '#FF4A4A'
                              : '#F1F5F9',
                        color:
                          !motionPaused && hoveredTrack === '02' && (idx % 2 === 0 || idx === 3)
                            ? '#FFFFFF'
                            : '#334155',
                      }}
                      transition={{
                        duration: motionPaused ? 0 : 0.22,
                        delay: !motionPaused && hoveredTrack === '02' ? idx * 0.04 : 0,
                      }}
                      className="rounded-md px-2 py-0.5 font-mono-timer text-[10px] font-bold"
                    >
                      {chip}
                    </motion.span>
                  ))}
                </div>

                <h2 className="mt-3.5 text-base font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                  Latihan per Topik
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                  Fokus pada submateri tertentu atau latih 198 soal SKB dengan pembahasan langsung.
                </p>
              </div>
              <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                Buka Latihan
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </Link>

            {/* 03 Materi & Kuis — Interactive sequential mini checklist */}
            <Link
              to="/materi"
              onMouseEnter={() => {
                setHoveredTrack('03');
                prefetchRoute('/materi');
              }}
              onMouseLeave={() => setHoveredTrack(null)}
              onFocus={() => {
                setHoveredTrack('03');
                prefetchRoute('/materi');
              }}
              onBlur={() => setHoveredTrack(null)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-[#F8FAFC]/60 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:bg-white hover:shadow-md hover:shadow-slate-900/[0.04]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-timer text-xs font-bold text-[#64748B]">03</span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]" />
                </div>

                {/* Micro-animated preview: sequential checklist ticks */}
                <div
                  aria-hidden="true"
                  className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white p-2.5"
                >
                  {['Ringkasan', 'Checklist', 'Kuis'].map((stepLabel, idx) => {
                    const active = idx === 0 || hoveredTrack === '03';
                    return (
                      <motion.span
                        key={stepLabel}
                        animate={{
                          scale: !motionPaused && hoveredTrack === '03' ? [1, 1.05, 1] : 1,
                        }}
                        transition={{ duration: motionPaused ? 0 : 0.25, delay: idx * 0.06 }}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600"
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full transition-colors duration-200 ${
                            active ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400'
                          }`}
                        >
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                        <span>{stepLabel}</span>
                      </motion.span>
                    );
                  })}
                </div>

                <h2 className="mt-3.5 text-base font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                  Materi &amp; Kuis
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                  Ringkasan bertahap TWK, TIU, TKP, dan SKB disertai kuis submateri tersinkron.
                </p>
              </div>
              <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                Buka Materi
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>
          )}

          {/* Compact Single-Row Passing Grade Strip */}
          <div className="mt-7 border-t border-slate-200 pt-5">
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
              <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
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
    </MotionConfig>
  );
}
