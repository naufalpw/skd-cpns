import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { EASE_OUT } from '../ui/MotionPrimitives';

export type MochiMood =
  | 'idle'
  | 'curious'
  | 'celebrate'
  | 'encourage'
  | 'oops'
  | 'poked'
  | 'purr'
  | 'coverEyes'
  | 'wave'
  | 'focus'
  | 'confused';

export type MochiSize = 'xs' | 'sm' | 'md' | 'lg';
export type MochiVariant = 'full' | 'peek';

export interface MochiCharacterProps {
  mood?: MochiMood;
  nonce?: number;
  size?: MochiSize;
  variant?: MochiVariant;
  trackPointer?: boolean;
  enableConfetti?: boolean;
  enablePurrParticles?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<MochiVariant, Record<MochiSize, string>> = {
  full: {
    xs: 'h-[58px] w-[60px]',
    sm: 'h-[76px] w-[78px] sm:h-[82px] sm:w-[84px]',
    md: 'h-[86px] w-[88px] sm:h-[96px] sm:w-[98px]',
    lg: 'h-[112px] w-[116px] sm:h-[124px] sm:w-[128px]',
  },
  peek: {
    xs: 'h-[44px] w-[74px]',
    sm: 'h-[58px] w-[96px] sm:h-[64px] sm:w-[106px]',
    md: 'h-[68px] w-[114px]',
    lg: 'h-[80px] w-[134px]',
  },
};

const CONFETTI_PIECES: ReadonlyArray<{
  dx: number;
  dy: number;
  rot: number;
  color: string;
  shape: 'rect' | 'circle' | 'tri';
}> = [
  { dx: -46, dy: -36, rot: -120, color: '#EA580C', shape: 'rect' },
  { dx: -28, dy: -50, rot: 95, color: '#FB923C', shape: 'circle' },
  { dx: -10, dy: -56, rot: -65, color: '#10B981', shape: 'tri' },
  { dx: 12, dy: -54, rot: 140, color: '#F59E0B', shape: 'rect' },
  { dx: 30, dy: -48, rot: -90, color: '#1E293B', shape: 'circle' },
  { dx: 48, dy: -34, rot: 110, color: '#EA580C', shape: 'tri' },
  { dx: -52, dy: -10, rot: -150, color: '#10B981', shape: 'circle' },
  { dx: 52, dy: -8, rot: 135, color: '#F59E0B', shape: 'rect' },
  { dx: -36, dy: 14, rot: 75, color: '#FB923C', shape: 'rect' },
  { dx: 38, dy: 16, rot: -85, color: '#EA580C', shape: 'tri' },
  { dx: -18, dy: -36, rot: 45, color: '#F59E0B', shape: 'circle' },
  { dx: 20, dy: -34, rot: -45, color: '#10B981', shape: 'rect' },
];

const PURR_PARTICLES: ReadonlyArray<{
  dx: number;
  dy: number;
  delay: number;
  kind: 'heart' | 'sparkle';
  color: string;
}> = [
  { dx: -32, dy: -48, delay: 0, kind: 'heart', color: '#FF4A4A' },
  { dx: 30, dy: -52, delay: 0.08, kind: 'heart', color: '#FB7185' },
  { dx: 0, dy: -60, delay: 0.14, kind: 'sparkle', color: '#F59E0B' },
  { dx: -44, dy: -28, delay: 0.18, kind: 'sparkle', color: '#EA580C' },
  { dx: 44, dy: -30, delay: 0.22, kind: 'sparkle', color: '#F59E0B' },
  { dx: -14, dy: -54, delay: 0.26, kind: 'heart', color: '#FF4A4A' },
];

/**
 * Handcrafted flat 2D geometric vector mascot ("Mochi Oren") — a friendly orange
 * Indonesian tabby cat wearing an Electric Blue CAT participant lanyard with the
 * signature Coral Red checkmark badge.
 *
 * Scoped inside `<MotionConfig reducedMotion="never">` so pointer eye-tracking,
 * natural in-place blinks, ear twitches, password paw-covering, and celebrations
 * remain lively across Windows laptops with OS reduced-motion preferences.
 */
export function MochiCharacter({
  mood = 'idle',
  nonce = 0,
  size = 'md',
  variant = 'full',
  trackPointer = true,
  enableConfetti = true,
  enablePurrParticles = true,
  className = '',
}: MochiCharacterProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [blinking, setBlinking] = useState(false);

  const lookX = useMotionValue(0);
  const lookY = useMotionValue(0);

  const springX = useSpring(lookX, { stiffness: 260, damping: 22, mass: 0.35 });
  const springY = useSpring(lookY, { stiffness: 260, damping: 22, mass: 0.35 });

  // 2.5D head-turning parallax (outer tilt, face shift, and pupil glide)
  const headTilt = useTransform(springX, [-1, 1], [-4.8, 4.8]);
  const headShiftX = useTransform(springX, [-1, 1], [-2.8, 2.8]);
  const headShiftY = useTransform(springY, [-1, 1], [-2.0, 2.0]);
  const faceX = useTransform(springX, [-1, 1], [-2.5, 2.5]);
  const faceY = useTransform(springY, [-1, 1], [-1.8, 1.8]);
  const pupilX = useTransform(springX, [-1, 1], [-4.2, 4.2]);
  const pupilY = useTransform(springY, [-1, 1], [-3.0, 3.0]);

  const isCoveringEyes = mood === 'coverEyes';

  // Global viewport pointer tracking relative to Mochi's own face center (0 React re-renders)
  useEffect(() => {
    if (!trackPointer || isCoveringEyes) {
      lookX.set(0);
      lookY.set(0);
      return;
    }

    const handlePointerMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < 1) {
        lookX.set(0);
        lookY.set(0);
        return;
      }

      const radius = 240;
      const mag = Math.min(1, dist / radius);
      lookX.set((dx / dist) * mag);
      lookY.set((dy / dist) * mag);
    };

    const handlePointerReset = () => {
      lookX.set(0);
      lookY.set(0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerReset);
    window.addEventListener('blur', handlePointerReset);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerReset);
      window.removeEventListener('blur', handlePointerReset);
    };
  }, [trackPointer, isCoveringEyes, lookX, lookY]);

  // Natural in-place "-" blink every ~4.1s
  useEffect(() => {
    let blinkTimeout: number | undefined;
    const interval = window.setInterval(() => {
      setBlinking(true);
      blinkTimeout = window.setTimeout(() => setBlinking(false), 145);
    }, 4100);
    return () => {
      window.clearInterval(interval);
      if (blinkTimeout) window.clearTimeout(blinkTimeout);
    };
  }, []);

  const isCelebrate = mood === 'celebrate';
  const isPurr = mood === 'purr';
  const isCurious = mood === 'curious';
  const isOops = mood === 'oops';
  const isEncourage = mood === 'encourage';
  const isPoked = mood === 'poked';
  const isWave = mood === 'wave';
  const isFocus = mood === 'focus';
  const isConfused = mood === 'confused';
  const isPeek = variant === 'peek';

  const bodyAnimate = isCelebrate
    ? { y: [0, -12, 0, -5, 0], rotate: [0, -5, 5, -2, 0], scale: [1, 1.06, 0.97, 1] }
    : isPurr
      ? { scaleX: [1, 1.06, 0.97, 1.04, 1], scaleY: [1, 0.95, 1.04, 0.98, 1], y: [0, -4, 0] }
      : isOops
        ? { x: [0, -5, 5, -3, 2, 0], rotate: [0, -4, 4, -2, 0] }
        : isPoked
          ? { scaleX: [1, 1.12, 0.93, 1.04, 1], scaleY: [1, 0.88, 1.08, 0.97, 1], y: [0, 3, -7, 0] }
          : isEncourage
            ? { y: [0, -5, 0], rotate: [0, 3.5, 0] }
            : isWave
              ? { y: [0, -4, 0], rotate: [0, -2.5, 2.5, 0] }
              : isConfused
                ? { rotate: [0, -8, -5, -8], y: [0, -2, 0] }
                : isFocus
                  ? { y: [0, -2.5, 0], scale: 1.01 }
                  : isCurious
                    ? { rotate: 3.5, x: 2.5, y: -1.5 }
                    : isCoveringEyes
                      ? { y: 1.5, rotate: 0, x: 0 }
                      : { y: [0, isPeek ? -2.2 : -3.2, 0], rotate: 0, x: 0 };

  const bodyTransition = isCelebrate
    ? { duration: 0.58, ease: EASE_OUT }
    : isPurr
      ? { duration: 0.68, ease: EASE_OUT }
      : isOops
        ? { duration: 0.42, ease: EASE_OUT }
        : isPoked
          ? { duration: 0.44, ease: EASE_OUT }
          : isEncourage
            ? { duration: 0.36, ease: EASE_OUT }
            : isWave
              ? { duration: 0.55, ease: EASE_OUT }
              : isConfused
                ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' as const }
                : isCurious || isCoveringEyes
                  ? { duration: 0.22, ease: EASE_OUT }
                  : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' as const };

  const showRosyCheeks = isCelebrate || isPurr || isEncourage || isPoked || isWave;
  const viewBox = isPeek ? '0 4 140 82' : '0 0 140 136';

  return (
    <MotionConfig reducedMotion="never">
      <div
        ref={containerRef}
        data-mochi-character="true"
        data-mochi-mood={mood}
        data-mochi-variant={variant}
        className={`relative select-none ${SIZE_CLASSES[variant][size]} ${className}`}
      >
        {/* Confetti Burst on Celebrate */}
        <AnimatePresence>
          {enableConfetti && isCelebrate && (
            <div
              key={`mochi-confetti-${nonce}`}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 z-20"
            >
              {CONFETTI_PIECES.map((p, idx) => (
                <motion.span
                  key={idx}
                  initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
                  animate={{ x: p.dx, y: p.dy, scale: 1, opacity: 0, rotate: p.rot }}
                  transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute block"
                  style={{
                    width: p.shape === 'rect' ? 7 : 6,
                    height: p.shape === 'rect' ? 4.5 : 6,
                    borderRadius: p.shape === 'circle' ? 999 : p.shape === 'rect' ? 1.5 : 0,
                    backgroundColor: p.shape === 'tri' ? 'transparent' : p.color,
                    borderLeft: p.shape === 'tri' ? '4px solid transparent' : undefined,
                    borderRight: p.shape === 'tri' ? '4px solid transparent' : undefined,
                    borderBottom: p.shape === 'tri' ? `7px solid ${p.color}` : undefined,
                  }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* Silent Visual Hearts & Sparkles on Purr Easter Egg */}
        <AnimatePresence>
          {enablePurrParticles && isPurr && (
            <div
              key={`mochi-purr-${nonce}`}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/3 z-20"
            >
              {PURR_PARTICLES.map((p, idx) => (
                <motion.svg
                  key={idx}
                  viewBox="0 0 16 16"
                  initial={{ x: 0, y: 4, scale: 0.35, opacity: 0 }}
                  animate={{ x: p.dx, y: p.dy, scale: [0.4, 1.1, 0.9], opacity: [0, 1, 0] }}
                  transition={{ duration: 0.95, delay: p.delay, ease: EASE_OUT }}
                  className="absolute h-3.5 w-3.5"
                >
                  {p.kind === 'heart' ? (
                    <path
                      d="M8 14 C8 14 2 9.8 2 5.6 C2 3.6 3.5 2.2 5.3 2.2 C6.5 2.2 7.5 2.9 8 3.9 C8.5 2.9 9.5 2.2 10.7 2.2 C12.5 2.2 14 3.6 14 5.6 C14 9.8 8 14 8 14 Z"
                      fill={p.color}
                    />
                  ) : (
                    <path
                      d="M8 1 L9.7 6.3 L15 8 L9.7 9.7 L8 15 L6.3 9.7 L1 8 L6.3 6.3 Z"
                      fill={p.color}
                    />
                  )}
                </motion.svg>
              ))}
            </div>
          )}
        </AnimatePresence>

        <svg
          viewBox={viewBox}
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          {/* Ground shadow (full variant only) */}
          {!isPeek && (
            <motion.ellipse
              cx="70"
              cy="125"
              rx="32"
              ry="5.2"
              fill="#0F172A"
              animate={
                isCelebrate
                  ? { scaleX: [1, 0.72, 1], opacity: [0.12, 0.05, 0.12] }
                  : { scaleX: [1, 0.94, 1], opacity: [0.11, 0.08, 0.11] }
              }
              transition={
                isCelebrate
                  ? { duration: 0.58, ease: EASE_OUT }
                  : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{ transformOrigin: '70px 125px' }}
            />
          )}

          {/* Outer Group: Smooth 60fps pointer tilt & subtle follow */}
          <motion.g
            data-mascot-tilt="true"
            style={{
              transformOrigin: '70px 72px',
              rotate: isCoveringEyes ? 0 : headTilt,
              x: isCoveringEyes ? 0 : headShiftX,
              y: isCoveringEyes ? 0 : headShiftY,
            }}
          >
            {/* Inner Group: Mood, bounce, celebrate, and breathing animations */}
            <motion.g
              key={`${mood}-${mood === 'idle' || mood === 'curious' || mood === 'coverEyes' || mood === 'focus' || mood === 'confused' ? 'steady' : nonce}`}
              animate={bodyAnimate}
              transition={bodyTransition}
              style={{ transformOrigin: '70px 72px' }}
            >
              {/* ==================== BACK LAYER: CURLED TABBY TAIL ==================== */}
              {!isPeek && (
                <motion.g
                  animate={
                    isCelebrate || isPurr || isWave
                      ? { rotate: [0, 14, -10, 12, 0] }
                      : isOops
                        ? { rotate: -8 }
                        : { rotate: [0, 7, -3, 0] }
                  }
                  transition={
                    isCelebrate || isPurr || isWave
                      ? { duration: 0.58, ease: EASE_OUT }
                      : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
                  }
                  style={{ transformOrigin: '96px 108px' }}
                >
                  <path
                    d="M96 108 C117 109, 128 94, 122 78 C120 72, 113 75, 115 81 C118 90, 110 99, 96 100"
                    fill="none"
                    stroke="#C2410C"
                    strokeWidth="13.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M96 108 C117 109, 128 94, 122 78 C120 72, 113 75, 115 81 C118 90, 110 99, 96 100"
                    fill="none"
                    stroke="#FB923C"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  {/* Cute tabby stripes on tail */}
                  <path
                    d="M115 95 L122 97"
                    stroke="#EA580C"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M118 85 L125 84"
                    stroke="#EA580C"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="117.5" cy="77.5" r="3.5" fill="#FFF7ED" />
                </motion.g>
              )}

              {/* ==================== TORSO + ELECTRIC BLUE CAT LANYARD ==================== */}
              {!isPeek && (
                <g>
                  {/* Chubby Orange Torso */}
                  <rect
                    x="39"
                    y="81"
                    width="62"
                    height="39"
                    rx="20"
                    fill="#FB923C"
                    stroke="#C2410C"
                    strokeWidth="2"
                  />
                  {/* Warm Cream Belly Patch */}
                  <ellipse cx="70" cy="105" rx="20" ry="13" fill="#FFF7ED" />

                  {/* Dark Charcoal Participant Lanyard Ribbon */}
                  <path
                    d="M50 85 L70 101 L90 85"
                    fill="none"
                    stroke="#1E293B"
                    strokeWidth="4.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Tiny Metallic Lanyard Clip */}
                  <rect x="67.5" y="97.5" width="5" height="4" rx="1.2" fill="#94A3B8" />
                  {/* Mini CAT ID Card with Signature Warm Orange Checkmark */}
                  <rect
                    x="60.5"
                    y="100.5"
                    width="19"
                    height="15.5"
                    rx="4"
                    fill="#FFFFFF"
                    stroke="#1E293B"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M65.8 108.4 L68.8 111.3 L74.6 105.2"
                    fill="none"
                    stroke="#EA580C"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              )}

              {/* ==================== EXPRESSIVE CAT EARS ==================== */}
              {/* Left Ear */}
              <motion.g
                animate={
                  isCurious
                    ? { rotate: -7 }
                    : isPoked || isPurr || isCelebrate
                      ? { rotate: [0, -10, 4, -6, 0] }
                      : isOops || isConfused
                        ? { rotate: -10 }
                        : { rotate: [0, -2.5, 0] }
                }
                transition={
                  isPoked || isPurr || isCelebrate
                    ? { duration: 0.48, ease: EASE_OUT }
                    : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
                }
                style={{ transformOrigin: '45px 38px' }}
              >
                <path
                  d="M32 46 L35 16 Q37 11 42 15 L60 31 Z"
                  fill="#FB923C"
                  stroke="#C2410C"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path d="M38 40 L39.5 22 L52 32 Z" fill="#FDA4AF" />
              </motion.g>

              {/* Right Ear */}
              <motion.g
                animate={
                  isCurious
                    ? { rotate: 11 }
                    : isPoked || isPurr || isCelebrate
                      ? { rotate: [0, 12, -4, 8, 0] }
                      : isConfused
                        ? { rotate: 12 }
                        : isOops
                          ? { rotate: 9 }
                          : { rotate: [0, 2.5, 0] }
                }
                transition={
                  isPoked || isPurr || isCelebrate
                    ? { duration: 0.48, ease: EASE_OUT }
                    : { duration: 4.0, repeat: Infinity, ease: 'easeInOut' }
                }
                style={{ transformOrigin: '95px 38px' }}
              >
                <path
                  d="M108 46 L105 16 Q103 11 98 15 L80 31 Z"
                  fill="#FB923C"
                  stroke="#C2410C"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path d="M102 40 L100.5 22 L88 32 Z" fill="#FDA4AF" />
              </motion.g>

              {/* ==================== HEAD + TABBY MARKINGS ==================== */}
              <rect
                x="28"
                y="27"
                width="84"
                height="63"
                rx="30"
                fill="#FB923C"
                stroke="#C2410C"
                strokeWidth="2"
              />
              {/* Crisp soft light-orange top highlight */}
              <path
                d="M44 33 Q70 28 96 33"
                fill="none"
                stroke="#FED7AA"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeOpacity="0.65"
              />
              {/* 3 Classic Tabby Forehead Stripes */}
              <rect x="67.5" y="28.5" width="5" height="10.5" rx="2.5" fill="#EA580C" />
              <rect
                x="58"
                y="29.5"
                width="4.4"
                height="8.5"
                rx="2.2"
                fill="#EA580C"
                transform="rotate(-12 60 33)"
              />
              <rect
                x="77.6"
                y="29.5"
                width="4.4"
                height="8.5"
                rx="2.2"
                fill="#EA580C"
                transform="rotate(12 80 33)"
              />
              {/* Cheek Tabby Stripes */}
              <g stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round">
                <line x1="30.5" y1="57" x2="38" y2="58.5" />
                <line x1="31.5" y1="64" x2="38.5" y2="64" />
                <line x1="109.5" y1="57" x2="102" y2="58.5" />
                <line x1="108.5" y1="64" x2="101.5" y2="64" />
              </g>

              {/* ==================== 2.5D SHIFTING FACE FEATURES ==================== */}
              <motion.g
                data-mascot-face="true"
                style={{
                  x: isCoveringEyes ? 0 : faceX,
                  y: isCoveringEyes ? 0 : faceY,
                }}
              >
                {/* Soft Cream Muzzle Patch */}
                <ellipse cx="70" cy="73.5" rx="22" ry="13.5" fill="#FFF7ED" />

                {/* Rosy Coral Cheeks */}
                <ellipse
                  cx="45"
                  cy="70"
                  rx="6"
                  ry="3.2"
                  fill="#FF4A4A"
                  fillOpacity={showRosyCheeks ? 0.42 : 0.16}
                />
                <ellipse
                  cx="95"
                  cy="70"
                  rx="6"
                  ry="3.2"
                  fill="#FF4A4A"
                  fillOpacity={showRosyCheeks ? 0.42 : 0.16}
                />

                {/* Crisp Cat Whiskers */}
                <g
                  stroke="#7C2D12"
                  strokeOpacity="0.45"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                >
                  <line x1="23" y1="63" x2="38" y2="65.5" />
                  <line x1="24" y1="70.5" x2="38" y2="70" />
                  <line x1="117" y1="63" x2="102" y2="65.5" />
                  <line x1="116" y1="70.5" x2="102" y2="70" />
                </g>

                {/* Eyes Layer */}
                {isCelebrate || isPurr ? (
                  /* Joyful smiling arc eyes (^ ^) */
                  <g
                    stroke="#0F172A"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    fill="none"
                  >
                    <path d="M45 59 Q52 50 59 59" />
                    <path d="M81 59 Q88 50 95 59" />
                  </g>
                ) : (
                  /* Cursor-tracked pupils + natural in-place "-" blink (fixed cx/cy) */
                  <motion.g
                    data-mascot-pupils="true"
                    style={{
                      x: isCoveringEyes ? 0 : pupilX,
                      y: isCoveringEyes ? 0 : pupilY,
                    }}
                  >
                    {/* Left Eye */}
                    <motion.ellipse
                      cx="52"
                      cy="57"
                      fill="#0F172A"
                      initial={false}
                      animate={{
                        rx: blinking ? 6.5 : isConfused ? 5.0 : 5.6,
                        ry: blinking ? 1.25 : isConfused ? 4.8 : 6.4,
                      }}
                      transition={{ duration: 0.085, ease: 'easeInOut' }}
                    />
                    <motion.circle
                      cx="54"
                      cy="54.6"
                      r="1.95"
                      fill="#FFFFFF"
                      initial={false}
                      animate={{ opacity: blinking ? 0 : 1 }}
                      transition={{ duration: 0.06 }}
                    />
                    <motion.circle
                      cx="50.4"
                      cy="59.4"
                      r="0.9"
                      fill="#FFFFFF"
                      initial={false}
                      animate={{ opacity: blinking ? 0 : 0.85 }}
                      transition={{ duration: 0.06 }}
                    />

                    {/* Right Eye */}
                    <motion.ellipse
                      cx="88"
                      cy="57"
                      fill="#0F172A"
                      initial={false}
                      animate={{
                        rx: blinking ? 6.5 : isConfused ? 6.2 : 5.6,
                        ry: blinking ? 1.25 : isConfused ? 7.0 : 6.4,
                      }}
                      transition={{ duration: 0.085, ease: 'easeInOut' }}
                    />
                    <motion.circle
                      cx="90"
                      cy="54.6"
                      r="1.95"
                      fill="#FFFFFF"
                      initial={false}
                      animate={{ opacity: blinking ? 0 : 1 }}
                      transition={{ duration: 0.06 }}
                    />
                    <motion.circle
                      cx="86.4"
                      cy="59.4"
                      r="0.9"
                      fill="#FFFFFF"
                      initial={false}
                      animate={{ opacity: blinking ? 0 : 0.85 }}
                      transition={{ duration: 0.06 }}
                    />

                    {/* Determined Brows on Focus */}
                    {isFocus && (
                      <g stroke="#7C2D12" strokeWidth="2.4" strokeLinecap="round">
                        <line x1="45" y1="47.5" x2="57" y2="50" />
                        <line x1="95" y1="47.5" x2="83" y2="50" />
                      </g>
                    )}

                    {/* Empathetic Tilted Brows on Oops / Encourage */}
                    {(isOops || isEncourage) && (
                      <g stroke="#7C2D12" strokeWidth="2.3" strokeLinecap="round">
                        <line x1="45" y1="50" x2="56" y2="47.5" />
                        <line x1="95" y1="50" x2="84" y2="47.5" />
                      </g>
                    )}

                    {/* Asymmetric Brows on Confused (404) */}
                    {isConfused && (
                      <g stroke="#7C2D12" strokeWidth="2.3" strokeLinecap="round" fill="none">
                        <line x1="45" y1="49.5" x2="57" y2="49.5" />
                        <path d="M81 46 Q88 41.5 95 46.5" />
                      </g>
                    )}
                  </motion.g>
                )}

                {/* Tiny Cute Coral Nose */}
                <path
                  d="M66.2 66.4 Q70 65.2 73.8 66.4 L70 70.6 Z"
                  fill="#FB7185"
                />

                {/* Expressive Cat Mouth */}
                {isCelebrate || isPoked || isWave ? (
                  <path
                    d="M61 73 Q70 83.5 79 73 Z"
                    fill="#FF4A4A"
                    stroke="#0F172A"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                ) : isPurr ? (
                  <path
                    d="M60 73 Q65 79.5 70 73 Q75 79.5 80 73"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                ) : isOops || isConfused ? (
                  <ellipse
                    cx="70"
                    cy="76.5"
                    rx="3.3"
                    ry="4"
                    fill="#FF4A4A"
                    fillOpacity="0.22"
                    stroke="#0F172A"
                    strokeWidth="2.3"
                  />
                ) : (
                  <path
                    d="M62 72.8 Q66 77.6 70 72.8 Q74 77.6 78 72.8"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                )}
              </motion.g>

              {/* ==================== FRONT LAYER: EXPRESSIVE PAWS ==================== */}
              {isPeek ? (
                /* Peek-a-Boo Paws Gripping Card Edge (Footer) */
                <>
                  <motion.g
                    animate={
                      isPurr || isPoked
                        ? { y: [0, -3, 0] }
                        : { y: 0 }
                    }
                    transition={{ duration: 0.42, ease: EASE_OUT }}
                  >
                    <rect
                      x="32"
                      y="69"
                      width="20"
                      height="15"
                      rx="7.5"
                      fill="#FFF7ED"
                      stroke="#C2410C"
                      strokeWidth="2"
                    />
                    <circle cx="38.5" cy="76.5" r="1.6" fill="#FDA4AF" />
                    <circle cx="42.5" cy="75.5" r="1.6" fill="#FDA4AF" />
                    <circle cx="46.5" cy="76.5" r="1.6" fill="#FDA4AF" />
                  </motion.g>

                  <motion.g
                    animate={
                      isWave
                        ? { x: 8, y: -22, rotate: [10, 32, 4, 30, 12] }
                        : isPurr || isPoked
                          ? { y: [0, -6, 0], rotate: [0, 14, 0] }
                          : { x: 0, y: 0, rotate: 0 }
                    }
                    transition={{ duration: isWave ? 0.65 : 0.42, ease: EASE_OUT }}
                    style={{ transformOrigin: '98px 76px' }}
                  >
                    <rect
                      x="88"
                      y="69"
                      width="20"
                      height="15"
                      rx="7.5"
                      fill="#FFF7ED"
                      stroke="#C2410C"
                      strokeWidth="2"
                    />
                    <circle cx="94.5" cy="76.5" r="1.6" fill="#FDA4AF" />
                    <circle cx="98.5" cy="75.5" r="1.6" fill="#FDA4AF" />
                    <circle cx="102.5" cy="76.5" r="1.6" fill="#FDA4AF" />
                  </motion.g>
                </>
              ) : (
                /* Full Variant Paws (smoothly rise to cover eyes on Password focus!) */
                <>
                  {/* Left Paw */}
                  <motion.g
                    data-mochi-paw="left"
                    initial={false}
                    animate={
                      isCoveringEyes
                        ? { x: 9, y: -39, rotate: 16 }
                        : isCelebrate
                          ? { x: -4, y: -20, rotate: -26 }
                          : isPoked || isPurr
                            ? { x: 2, y: -8, rotate: 10 }
                            : isEncourage
                              ? { x: 2, y: -10, rotate: 8 }
                              : { x: 0, y: 0, rotate: 0 }
                    }
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    style={{ transformOrigin: '43px 97px' }}
                  >
                    <ellipse
                      cx="43"
                      cy="97"
                      rx="10.5"
                      ry="12.5"
                      fill="#FFF7ED"
                      stroke="#C2410C"
                      strokeWidth="2"
                    />
                    {/* Cute pink toe-bean pads */}
                    <circle cx="39.5" cy="92.5" r="1.8" fill="#FDA4AF" />
                    <circle cx="43.5" cy="91.2" r="1.8" fill="#FDA4AF" />
                    <circle cx="47.2" cy="93.2" r="1.8" fill="#FDA4AF" />
                    <ellipse cx="43.2" cy="98.5" rx="3.4" ry="2.6" fill="#FDA4AF" />
                  </motion.g>

                  {/* Right Paw */}
                  <motion.g
                    data-mochi-paw="right"
                    initial={false}
                    animate={
                      isCoveringEyes
                        ? { x: -9, y: -39, rotate: -16 }
                        : isWave
                          ? { x: 10, y: -28, rotate: [12, 36, 4, 34, 14] }
                          : isCelebrate
                            ? { x: 4, y: -20, rotate: 26 }
                            : isPoked || isPurr
                              ? { x: -2, y: -8, rotate: -10 }
                              : isCurious
                                ? { x: 4, y: -6, rotate: 14 }
                                : { x: 0, y: 0, rotate: 0 }
                    }
                    transition={
                      isWave
                        ? { duration: 0.65, ease: EASE_OUT }
                        : { type: 'spring', stiffness: 320, damping: 22 }
                    }
                    style={{ transformOrigin: '97px 97px' }}
                  >
                    <ellipse
                      cx="97"
                      cy="97"
                      rx="10.5"
                      ry="12.5"
                      fill="#FFF7ED"
                      stroke="#C2410C"
                      strokeWidth="2"
                    />
                    {/* Cute pink toe-bean pads */}
                    <circle cx="92.8" cy="93.2" r="1.8" fill="#FDA4AF" />
                    <circle cx="96.5" cy="91.2" r="1.8" fill="#FDA4AF" />
                    <circle cx="100.5" cy="92.5" r="1.8" fill="#FDA4AF" />
                    <ellipse cx="96.8" cy="98.5" rx="3.4" ry="2.6" fill="#FDA4AF" />
                  </motion.g>
                </>
              )}

              {/* Confused Floating Question Mark Badge (404 page) */}
              {isConfused && (
                <motion.g
                  animate={{ y: [0, -5, 0], rotate: [-4, 6, -4] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '116px 24px' }}
                >
                  <circle cx="116" cy="24" r="10.5" fill="#EA580C" />
                  <text
                    x="116"
                    y="28.5"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="13.5"
                    fontWeight="800"
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                  >
                    ?
                  </text>
                </motion.g>
              )}
            </motion.g>
          </motion.g>
        </svg>
      </div>
    </MotionConfig>
  );
}
