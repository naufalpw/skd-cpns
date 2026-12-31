import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MotionConfig, motion, useMotionValue, useScroll, useSpring } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, Clock, Info, MonitorPlay, X } from 'lucide-react';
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
import { MochiScrollCompanion } from '../components/landing/MochiScrollCompanion';
import { MochiCharacter, type MochiMood } from '../components/mascot/MochiCharacter';
import { BrandLockup } from '../components/ui/BrandLogo';
import { EASE_OUT, SkeletonBlock } from '../components/ui/MotionPrimitives';
import { QueryErrorBanner } from '../components/ui/QueryErrorBanner';
import { useAuth } from '../context/AuthContext';
import { prefetchRoute } from '../utils/lazyWithRetry';

const MASCOT_TIPS: ReadonlyArray<string> = [
  'Pakai tombol A–E di keyboard biar jawab lebih cepat.',
  'Soal TKP ada nilainya semua (1–5), jadi jangan dikosongin ya.',
  'Kalau bingung, tekan R buat tandai Ragu dulu lalu lanjut.',
  'Nilai minimal 2026: TWK 65 · TIU 80 · TKP 166.',
  'Ada 10 paket SKD & 6 paket SKB yang bisa langsung kamu coba.',
];

export function LandingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [selectedEditionCode, setSelectedEditionCode] = useState<string | null>(null);
  const [hoveredTrack, setHoveredTrack] = useState<'01' | '02' | '03' | null>(null);
  const [previewTab, setPreviewTab] = useState<PreviewTabId>(() =>
    location.hash === '#penilaian' ? 'scoring' : 'cat',
  );

  const needAuthBanner = !user && searchParams.get('needAuth') === '1';
  const rawNext = searchParams.get('next');
  const safeNext =
    rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : null;
  const loginLink = safeNext ? `/auth?next=${encodeURIComponent(safeNext)}` : '/auth';
  const registerLink = safeNext
    ? `/auth?tab=register&next=${encodeURIComponent(safeNext)}`
    : '/auth?tab=register';

  const dismissAuthBanner = useCallback(() => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('needAuth');
    nextParams.delete('next');
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams]);

  // Shared 60fps pointer & scroll MotionValues (0 React re-renders per pixel)
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll();
  const scrollProgressScale = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });
  const mouseX = useMotionValue(320);
  const mouseY = useMotionValue(220);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const pointerActive = useMotionValue(0);

  // Mascot live state synced with InteractiveSampleCard, direct clicks, & 5x Purr Easter egg
  const [streak, setStreak] = useState(0);
  const tipIndexRef = useRef(0);
  const rapidPokeTimestampsRef = useRef<number[]>([]);
  const [footerCtaHover, setFooterCtaHover] = useState(false);
  const [footerPurr, setFooterPurr] = useState(false);
  const [footerNonce, setFooterNonce] = useState(0);
  const footerPurrTimerRef = useRef<number | null>(null);
  const [reaction, setReaction] = useState<MascotReactionState>({
    mood: 'idle',
    message: 'Pilih jawaban berikut, yuk!',
    nonce: 0,
  });

  useEffect(() => {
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
  }, [mouseX, mouseY, normX, normY, pointerActive]);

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
        return { ...prev, mood: 'curious', message: 'Hmm... opsi mana yang paling tepat?' };
      }
      if (!hovering && prev.mood === 'curious') {
        return { ...prev, mood: 'idle', message: 'Pilih jawaban berikut, yuk!' };
      }
      return prev;
    });
  }, []);

  const handlePokeMascot = useCallback(() => {
    const now = Date.now();
    const recent = rapidPokeTimestampsRef.current.filter((t) => now - t < 4000);
    recent.push(now);

    if (recent.length >= 5) {
      rapidPokeTimestampsRef.current = [];
      setReaction((prev) => ({
        mood: 'purr',
        message: 'Hehe geli! Mochi jadi makin semangat — udah siap tryout belum?',
        nonce: prev.nonce + 1,
      }));
      return;
    }

    rapidPokeTimestampsRef.current = recent;
    const tip = MASCOT_TIPS[tipIndexRef.current % MASCOT_TIPS.length]!;
    tipIndexRef.current += 1;
    setReaction((prev) => ({
      mood: 'poked',
      message: tip,
      nonce: prev.nonce + 1,
    }));
  }, []);

  const handleFooterMochiClick = useCallback(() => {
    setFooterPurr(true);
    setFooterNonce((n) => n + 1);
    if (footerPurrTimerRef.current) window.clearTimeout(footerPurrTimerRef.current);
    footerPurrTimerRef.current = window.setTimeout(() => setFooterPurr(false), 1600);
  }, []);

  useEffect(() => {
    return () => {
      if (footerPurrTimerRef.current) window.clearTimeout(footerPurrTimerRef.current);
    };
  }, []);

  const footerMochiMood: MochiMood = footerPurr
    ? 'purr'
    : footerCtaHover
      ? 'wave'
      : 'idle';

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
      <div className="min-h-[calc(100vh-4rem)] bg-[#FFFBF7] text-[#0F172A]">
        {/* Crisp 60fps Warm Orange Reading Scroll Progress Bar under Sticky Navbar */}
        <motion.div
          aria-hidden="true"
          data-scroll-progress="true"
          style={{ scaleX: scrollProgressScale }}
          className="pointer-events-none fixed inset-x-0 top-16 z-30 h-[2.5px] origin-left bg-gradient-to-r from-[#FB923C] via-[#EA580C] to-[#F97316]"
        />

        {/* Gentle Auth Notice when redirected from a protected URL */}
        {needAuthBanner && (
          <div className="border-b border-orange-200/80 bg-orange-50/90">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs text-orange-950 sm:px-6 lg:px-8">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 shrink-0 text-[#EA580C]" />
                <span>Masuk atau daftar dulu ya buat buka halaman ini.</span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={loginLink}
                  className="rounded-lg border border-orange-300 bg-white px-2.5 py-1 font-bold text-[#EA580C] hover:bg-orange-50"
                >
                  Masuk
                </Link>
                <Link
                  to={registerLink}
                  className="rounded-lg bg-[#EA580C] px-2.5 py-1 font-bold text-white hover:bg-[#C2410C]"
                >
                  Daftar Gratis
                </Link>
                <button
                  type="button"
                  onClick={dismissAuthBanner}
                  aria-label="Tutup pemberitahuan"
                  className="cursor-pointer rounded-md p-1 text-orange-700/70 hover:bg-orange-100 hover:text-orange-950"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Section 1: Pointer-Reactive Dynamic Hero + Mascot + Live 1-Question Preview */}
        <section
          id="coba-soal"
          ref={heroRef}
          className="relative scroll-mt-16 overflow-hidden bg-[#FFFBF7]"
        >
          <DynamicHeroBackdrop
            mouseX={mouseX}
            mouseY={mouseY}
            normX={normX}
            normY={normY}
            pointerActive={pointerActive}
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
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EA580C] opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#EA580C]" />
                  </span>
                  <span>SKD &amp; SKB CPNS 2026</span>
                </div>

              <h1 className="mt-3.5 text-3xl font-extrabold leading-[1.12] tracking-tight text-[#0F172A] sm:text-5xl">
                Latihan CAT CPNS yang mirip tes aslinya.
              </h1>

              <p className="mt-3.5 max-w-md text-sm leading-relaxed text-[#475569] sm:text-base">
                Coba tryout SKD &amp; SKB pakai timer otomatis, lengkap sama pembahasannya.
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
                      className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-6 py-3.5 text-sm font-bold text-white shadow-sm shadow-[#EA580C]/25 hover:bg-[#C2410C] sm:w-auto"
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
                      to={registerLink}
                      onMouseEnter={() => prefetchRoute('/auth')}
                      onFocus={() => prefetchRoute('/auth')}
                      className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-6 py-3.5 text-sm font-bold text-white shadow-sm shadow-[#EA580C]/25 hover:bg-[#C2410C] sm:w-auto"
                    >
                      <span>Daftar Gratis</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => jumpToLandingSection('pratinjau-cat')}
                      className="skd-tap inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/90 px-5 py-3.5 text-sm font-semibold text-[#0F172A] hover:border-slate-400 hover:bg-white sm:w-auto"
                    >
                      <MonitorPlay className="h-4 w-4 shrink-0 text-[#EA580C]" />
                      Lihat Tampilan CAT
                    </button>
                  </>
                )}
              </div>

              {user && (
                <p className="mt-2.5 text-xs text-[#64748B]">
                  Masuk sebagai {user.name}
                </p>
              )}

              {/* Interactive Brand Mascot Companion */}
              <div className="mt-6">
                <BrandMascot
                  reaction={reaction}
                  streak={streak}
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
                isAuthenticated={Boolean(user)}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 2: Adaptive — 4-Tab Interactive Preview (Guest) OR 3 Quick Workspace Cards (Logged In) */}
      <section className="border-t border-orange-200/60 bg-white">
        <motion.div
          initial={{ opacity: 0.35, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.24, ease: EASE_OUT }}
          className="mx-auto max-w-7xl px-4 pb-[84px] pt-8 sm:px-6 sm:pb-[88px] sm:pt-10 lg:px-8"
        >
          {!user ? (
            <InteractivePlatformPreview
              activeTab={previewTab}
              onTabChange={setPreviewTab}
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
              className="group flex flex-col justify-between rounded-2xl border border-orange-200/70 bg-[#FFFBF7]/75 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#EA580C]/45 hover:bg-white hover:shadow-md hover:shadow-orange-950/[0.04]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-timer text-xs font-bold text-[#64748B]">01</span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#EA580C]" />
                </div>

                {/* Micro-animated preview: CAT timer + fill bar */}
                <div
                  aria-hidden="true"
                  className="mt-3 rounded-xl border border-slate-200/80 bg-white p-2.5"
                >
                  <div className="flex items-center justify-between text-[10px] font-semibold">
                    <span className="inline-flex items-center gap-1 font-mono-timer text-[#0F172A]">
                      <Clock className="h-3 w-3 text-[#EA580C]" />
                      {hoveredTrack === '01' ? '99:48' : '100:00'}
                    </span>
                    <span className="font-mono-timer text-[#64748B]">
                      {hoveredTrack === '01' ? '82/110' : '45/110'}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      animate={{ width: hoveredTrack === '01' ? '76%' : '42%' }}
                      transition={{ duration: 0.35, ease: EASE_OUT }}
                      className="h-full rounded-full bg-[#EA580C]"
                    />
                  </div>
                </div>

                <h2 className="mt-3.5 text-base font-bold text-[#0F172A] group-hover:text-[#EA580C]">
                  Simulasi Tryout
                </h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  10 SKD (110 soal) · 6 SKB pakai timer otomatis.
                </p>
              </div>
              <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C]">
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
              className="group flex flex-col justify-between rounded-2xl border border-orange-200/70 bg-[#FFFBF7]/75 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#EA580C]/45 hover:bg-white hover:shadow-md hover:shadow-orange-950/[0.04]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-timer text-xs font-bold text-[#64748B]">02</span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#EA580C]" />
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
                        y: hoveredTrack === '02' ? -2 : 0,
                        backgroundColor:
                          hoveredTrack === '02' && idx % 2 === 0
                            ? '#EA580C'
                            : hoveredTrack === '02' && idx === 3
                              ? '#1E293B'
                              : '#F1F5F9',
                        color:
                          hoveredTrack === '02' && (idx % 2 === 0 || idx === 3)
                            ? '#FFFFFF'
                            : '#334155',
                      }}
                      transition={{
                        duration: 0.22,
                        delay: hoveredTrack === '02' ? idx * 0.04 : 0,
                      }}
                      className="rounded-md px-2 py-0.5 font-mono-timer text-[10px] font-bold"
                    >
                      {chip}
                    </motion.span>
                  ))}
                </div>

                <h2 className="mt-3.5 text-base font-bold text-[#0F172A] group-hover:text-[#EA580C]">
                  Latihan per Topik
                </h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  Pilih topik SKD atau 198 soal SKB.
                </p>
              </div>
              <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C]">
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
              className="group flex flex-col justify-between rounded-2xl border border-orange-200/70 bg-[#FFFBF7]/75 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#EA580C]/45 hover:bg-white hover:shadow-md hover:shadow-orange-950/[0.04]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-timer text-xs font-bold text-[#64748B]">03</span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#EA580C]" />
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
                          scale: hoveredTrack === '03' ? [1, 1.05, 1] : 1,
                        }}
                        transition={{ duration: 0.25, delay: idx * 0.06 }}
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

                <h2 className="mt-3.5 text-base font-bold text-[#0F172A] group-hover:text-[#EA580C]">
                  Materi &amp; Kuis
                </h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  Ringkasan TWK, TIU, TKP, dan SKB.
                </p>
              </div>
              <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C]">
                Buka Materi
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>
          )}

          {/* Compact Single-Row Passing Grade Strip */}
          <div id="nilai-minimal" className="mt-7 border-t border-orange-200/60 pt-5">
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
                title="Gagal memuat info nilai minimal SKD"
                onRetry={() => void refetchRules()}
                retrying={fetchingRules}
              />
            ) : (
              <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">
                    Nilai Minimal SKD ({activeEditionLabel})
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
                    <span className="font-mono-timer">{twkCfg?.count ?? 30}</span> soal · Min.{' '}
                    <strong className="font-mono-timer text-[#0F172A]">
                      {twkCfg?.passingGrade ?? 65}
                    </strong>
                  </span>
                  <span>
                    <strong className="font-bold text-[#0F172A]">TIU</strong>{' '}
                    <span className="font-mono-timer">{tiuCfg?.count ?? 35}</span> soal · Min.{' '}
                    <strong className="font-mono-timer text-[#0F172A]">
                      {tiuCfg?.passingGrade ?? 80}
                    </strong>
                  </span>
                  <span>
                    <strong className="font-bold text-[#0F172A]">TKP</strong>{' '}
                    <span className="font-mono-timer">{tkpCfg?.count ?? 45}</span> soal · Min.{' '}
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
        </motion.div>
      </section>

      {/* Clean Editorial Light Footer with Peeking Mochi & Encouraging CTA */}
      <footer id="landing-footer" className="relative border-t border-orange-200/70 bg-[#FFFBF7]">
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          {/* Peek-a-Boo Mochi gripping the top border of the footer */}
          <motion.button
            type="button"
            onClick={handleFooterMochiClick}
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.32, ease: EASE_OUT }}
            aria-label="Mochi mengintip di bagian footer, klik untuk menyapa"
            data-mochi-footer-peek="true"
            className="absolute -top-[52px] right-4 z-10 cursor-pointer rounded-t-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] sm:-top-[58px] sm:right-8"
          >
            <MochiCharacter
              variant="peek"
              size="sm"
              mood={footerMochiMood}
              nonce={footerNonce}
              enableConfetti={false}
              enablePurrParticles
            />
          </motion.button>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-lg">
              <BrandLockup layout="horizontal" />
              <p className="mt-3 text-base font-extrabold tracking-tight text-[#0F172A] sm:text-lg">
                Mulai latihan dari sekarang, biar lebih siap pas hari tes nanti.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {user ? (
                <>
                  <Link
                    to="/simulasi"
                    onMouseEnter={() => {
                      prefetchRoute('/simulasi');
                      setFooterCtaHover(true);
                    }}
                    onMouseLeave={() => setFooterCtaHover(false)}
                    onFocus={() => {
                      prefetchRoute('/simulasi');
                      setFooterCtaHover(true);
                    }}
                    onBlur={() => setFooterCtaHover(false)}
                    className="skd-tap inline-flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-5 py-3 text-sm font-bold text-white shadow-xs hover:bg-[#C2410C]"
                  >
                    <span>Pilih Paket Tryout</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/history"
                    onMouseEnter={() => prefetchRoute('/history')}
                    onFocus={() => prefetchRoute('/history')}
                    className="skd-tap inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
                  >
                    Buka Riwayat
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to={registerLink}
                    onMouseEnter={() => {
                      prefetchRoute('/auth');
                      setFooterCtaHover(true);
                    }}
                    onMouseLeave={() => setFooterCtaHover(false)}
                    onFocus={() => {
                      prefetchRoute('/auth');
                      setFooterCtaHover(true);
                    }}
                    onBlur={() => setFooterCtaHover(false)}
                    className="skd-tap inline-flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-5 py-3 text-sm font-bold text-white shadow-xs hover:bg-[#C2410C]"
                  >
                    <span>Daftar Gratis &amp; Mulai</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to={loginLink}
                    onMouseEnter={() => prefetchRoute('/auth')}
                    onFocus={() => prefetchRoute('/auth')}
                    className="skd-tap inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
                  >
                    Masuk
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-3 border-t border-slate-200/90 pt-5 text-xs text-[#64748B] sm:flex-row sm:items-center">
            <p>© 2026 skd cpns · Simulasi CAT SKD &amp; SKB CPNS.</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium">
              {user ? (
                <>
                  <Link to="/materi" className="hover:text-[#0F172A]">
                    Materi
                  </Link>
                  <Link to="/simulasi" className="hover:text-[#0F172A]">
                    Simulasi
                  </Link>
                  <Link to="/drill" className="hover:text-[#0F172A]">
                    Latihan
                  </Link>
                  <Link to="/history" className="hover:text-[#0F172A]">
                    Riwayat
                  </Link>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => jumpToLandingSection('coba-soal')}
                    className="cursor-pointer hover:text-[#0F172A]"
                  >
                    Coba Soal
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToLandingSection('pratinjau-cat')}
                    className="cursor-pointer hover:text-[#0F172A]"
                  >
                    Lihat Tampilan
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToLandingSection('penilaian')}
                    className="cursor-pointer hover:text-[#0F172A]"
                  >
                    Nilai Minimal
                  </button>
                  <Link to={loginLink} className="font-semibold text-[#EA580C] hover:underline">
                    Masuk
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </footer>

      {/* "Mochi Ikut Jalan" Floating Scroll Companion (auto-hides in Hero & Footer) */}
      <MochiScrollCompanion isAuthenticated={Boolean(user)} />
    </div>
    </MotionConfig>
  );
}
