import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { ArrowUp, X } from 'lucide-react';
import { MochiCharacter, type MochiMood } from '../mascot/MochiCharacter';
import { EASE_OUT } from '../ui/MotionPrimitives';

interface MochiScrollCompanionProps {
  isAuthenticated: boolean;
}

type ScrollStage = 'top' | 'mid' | 'nilai' | 'bottom';

/**
 * Lightweight 60fps "Mochi Ikut Jalan" floating scroll companion for LandingPage.
 *
 * - Appears immediately as soon as the user starts scrolling (scrollY > 12px) and
 *   stays visible all the way to 100%, hiding cleanly again at the very top (scrollY <= 8px).
 * - Uses concise contextual stages across the page and resets manual dismiss (`×`)
 *   when returning to the top.
 * - Velocity-reactive tilt & bob run strictly on GPU MotionValues (0 React re-renders/px).
 */
export function MochiScrollCompanion({ isAuthenticated }: MochiScrollCompanionProps) {
  const [hasScrolled, setHasScrolled] = useState(false);
  const [stage, setStage] = useState<ScrollStage>('top');
  const [dismissed, setDismissed] = useState(false);
  const [purring, setPurring] = useState(false);
  const [nonce, setNonce] = useState(0);
  const purrTimerRef = useRef<number | null>(null);

  const { scrollY, scrollYProgress } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 180,
    damping: 24,
    mass: 0.35,
  });
  const scrollTilt = useTransform(smoothVelocity, [-1200, 0, 1200], [7, 0, -7]);
  const scrollBobY = useTransform(smoothVelocity, [-1200, 0, 1200], [-6, 0, 6]);

  const updateFromScroll = useCallback((y: number, progress: number) => {
    if (y <= 8) {
      setHasScrolled((prev) => (prev ? false : prev));
      setDismissed((prev) => (prev ? false : prev));
    } else if (y > 12) {
      setHasScrolled((prev) => (prev ? prev : true));
    }

    const nextStage: ScrollStage =
      progress >= 0.92
        ? 'bottom'
        : progress >= 0.75
          ? 'nilai'
          : progress >= 0.38
            ? 'mid'
            : 'top';
    setStage((prev) => (prev === nextStage ? prev : nextStage));
  }, []);

  useMotionValueEvent(scrollY, 'change', (latestY) => {
    updateFromScroll(latestY, scrollYProgress.get());
  });

  useMotionValueEvent(scrollYProgress, 'change', (latestProgress) => {
    updateFromScroll(scrollY.get(), latestProgress);
  });

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      updateFromScroll(scrollY.get(), scrollYProgress.get());
    });
    return () => window.cancelAnimationFrame(raf);
  }, [scrollY, scrollYProgress, updateFromScroll]);

  useEffect(() => {
    return () => {
      if (purrTimerRef.current) window.clearTimeout(purrTimerRef.current);
    };
  }, []);

  const visible = !dismissed && hasScrolled;

  const handleMochiClick = () => {
    setPurring(true);
    setNonce((n) => n + 1);
    if (purrTimerRef.current) window.clearTimeout(purrTimerRef.current);
    purrTimerRef.current = window.setTimeout(() => setPurring(false), 1600);
  };

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const bubbleMessage = purring
    ? 'Hehe, Mochi nemenin kamu scroll!'
    : stage === 'bottom'
      ? isAuthenticated
        ? 'Siap tryout? Yuk balik ke atas!'
        : 'Sudah sampai bawah! Balik atas?'
      : stage === 'nilai'
        ? 'Catat nilai minimal 2026 ya!'
        : stage === 'mid'
          ? isAuthenticated
            ? 'Mau tryout, latihan, atau materi?'
            : 'Coba klik 4 tab di atas, yuk!'
          : isAuthenticated
            ? 'Lanjut scroll buat lihat menu cepat!'
            : 'Scroll terus buat lihat tampilannya!';

  const mochiMood: MochiMood = purring
    ? 'purr'
    : stage === 'bottom' || stage === 'top'
      ? 'wave'
      : stage === 'nilai'
        ? 'focus'
        : 'curious';

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          key="mochi-scroll-companion"
          data-mochi-scroll-companion="true"
          data-scroll-stage={stage}
          aria-label="Mochi menemani scroll halaman"
          initial={{ opacity: 0, y: 20, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.94 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
          className="fixed bottom-3 right-3 z-30 flex max-w-[calc(100vw-24px)] items-end gap-1.5 sm:bottom-5 sm:right-5 sm:gap-2"
        >
          {/* Compact Contextual Bubble + Scroll-to-Top + Dismiss */}
          <div className="flex items-center gap-1.5 rounded-2xl border border-orange-200/90 bg-white/95 py-1.5 pl-2.5 pr-1.5 shadow-lg shadow-orange-950/[0.08] backdrop-blur-xs sm:py-2 sm:pl-3 sm:pr-2">
            <div className="min-w-0">
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#EA580C]">
                Mochi
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={bubbleMessage}
                  initial={{ opacity: 0.25, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0.25 }}
                  transition={{ duration: 0.14, ease: EASE_OUT }}
                  className="max-w-[148px] text-[11px] font-medium leading-snug text-slate-700 sm:max-w-[175px] sm:text-xs"
                >
                  {bubbleMessage}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="flex shrink-0 items-center gap-1 border-l border-orange-100 pl-1.5">
              <button
                type="button"
                onClick={handleScrollTop}
                title="Kembali ke atas"
                aria-label="Kembali ke atas"
                className="skd-tap inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-orange-50 text-[#EA580C] hover:bg-orange-100"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDismissed(true)}
                title="Sembunyikan Mochi"
                aria-label="Sembunyikan Mochi"
                className="skd-tap inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Velocity-Responsive Floating Mini-Mochi */}
          <motion.button
            type="button"
            onClick={handleMochiClick}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.94 }}
            style={{ rotate: scrollTilt, y: scrollBobY }}
            aria-label="Klik Mochi yang menemani scroll"
            className="shrink-0 cursor-pointer rounded-2xl border border-orange-200/80 bg-white/95 p-1 shadow-lg shadow-orange-950/[0.08] backdrop-blur-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
          >
            <MochiCharacter
              size="xs"
              mood={mochiMood}
              nonce={nonce}
              enableConfetti={false}
              enablePurrParticles
            />
          </motion.button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
