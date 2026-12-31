import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { EASE_OUT } from '../ui/MotionPrimitives';

export type MascotMood = 'idle' | 'curious' | 'celebrate' | 'encourage' | 'oops' | 'poked';

export interface MascotReactionState {
  mood: MascotMood;
  message: string;
  nonce: number;
}

interface BrandMascotProps {
  reaction: MascotReactionState;
  streak: number;
  onPoke: () => void;
}

const CONFETTI_PIECES: ReadonlyArray<{
  dx: number;
  dy: number;
  rot: number;
  color: string;
  shape: 'rect' | 'circle' | 'tri';
}> = [
  { dx: -44, dy: -36, rot: -120, color: '#FF4A4A', shape: 'rect' },
  { dx: -28, dy: -48, rot: 95, color: '#2563EB', shape: 'circle' },
  { dx: -10, dy: -54, rot: -65, color: '#10B981', shape: 'tri' },
  { dx: 12, dy: -52, rot: 140, color: '#F59E0B', shape: 'rect' },
  { dx: 30, dy: -46, rot: -90, color: '#FF4A4A', shape: 'circle' },
  { dx: 46, dy: -34, rot: 110, color: '#2563EB', shape: 'tri' },
  { dx: -50, dy: -12, rot: -150, color: '#10B981', shape: 'circle' },
  { dx: 50, dy: -10, rot: 135, color: '#F59E0B', shape: 'rect' },
  { dx: -36, dy: 14, rot: 75, color: '#2563EB', shape: 'rect' },
  { dx: 38, dy: 16, rot: -85, color: '#FF4A4A', shape: 'tri' },
  { dx: -18, dy: -34, rot: 45, color: '#F59E0B', shape: 'circle' },
  { dx: 20, dy: -32, rot: -45, color: '#10B981', shape: 'rect' },
];

/**
 * Handcrafted flat 2D geometric SVG brand mascot ("Cekki") inspired by the
 * Electric Blue squircle + Coral Red checkmark logo.
 * Computes eye, visor, and subtle body-tilt vectors directly from Cekki's own
 * bounding box across the whole viewport at 60fps via MotionValues (zero re-renders).
 */
export function BrandMascot({
  reaction,
  streak,
  onPoke,
}: BrandMascotProps) {
  const mascotRef = useRef<HTMLDivElement | null>(null);
  const [blinking, setBlinking] = useState(false);

  const lookX = useMotionValue(0);
  const lookY = useMotionValue(0);

  const springX = useSpring(lookX, { stiffness: 260, damping: 22, mass: 0.35 });
  const springY = useSpring(lookY, { stiffness: 260, damping: 22, mass: 0.35 });

  // 2.5D head-turning effect: outer body tilts & shifts slightly, white visor shifts,
  // and pupils glide further inside the visor without ever clipping the edges.
  const bodyTilt = useTransform(springX, [-1, 1], [-5.5, 5.5]);
  const bodyShiftX = useTransform(springX, [-1, 1], [-3.2, 3.2]);
  const bodyShiftY = useTransform(springY, [-1, 1], [-2.2, 2.2]);
  const faceX = useTransform(springX, [-1, 1], [-2.6, 2.6]);
  const faceY = useTransform(springY, [-1, 1], [-1.8, 1.8]);
  const pupilX = useTransform(springX, [-1, 1], [-5.0, 5.0]);
  const pupilY = useTransform(springY, [-1, 1], [-3.6, 3.6]);

  // Track pointer globally relative to Cekki's own face center
  useEffect(() => {
    const handlePointerMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const el = mascotRef.current;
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

      const radius = 220;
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
  }, [lookX, lookY]);

  // Periodic natural blink every ~4.1 seconds
  useEffect(() => {
    let blinkTimeout: number | undefined;
    const interval = window.setInterval(() => {
      setBlinking(true);
      blinkTimeout = window.setTimeout(() => setBlinking(false), 150);
    }, 4100);
    return () => {
      window.clearInterval(interval);
      if (blinkTimeout) window.clearTimeout(blinkTimeout);
    };
  }, []);

  const { mood, message, nonce } = reaction;
  const isCelebrate = mood === 'celebrate';
  const isCurious = mood === 'curious';
  const isOops = mood === 'oops';
  const isEncourage = mood === 'encourage';
  const isPoked = mood === 'poked';

  // Inner mood/breathing animation (decoupled from outer cursor tilt/shift group)
  const bodyAnimate = isCelebrate
    ? { y: [0, -13, 0, -5, 0], rotate: [0, -6, 6, -2, 0], scale: [1, 1.07, 0.97, 1] }
    : isOops
      ? { x: [0, -5, 5, -3, 2, 0], rotate: [0, -4, 4, -2, 0] }
      : isPoked
        ? { scaleX: [1, 1.13, 0.93, 1.04, 1], scaleY: [1, 0.87, 1.09, 0.97, 1], y: [0, 3, -8, 0] }
        : isEncourage
          ? { y: [0, -6, 0], rotate: [0, 4, 0] }
          : isCurious
            ? { rotate: 4, x: 3, y: -2 }
            : { y: [0, -3.5, 0], rotate: 0, x: 0 };

  const bodyTransition = isCelebrate
    ? { duration: 0.58, ease: EASE_OUT }
    : isOops
      ? { duration: 0.42, ease: EASE_OUT }
      : isPoked
        ? { duration: 0.44, ease: EASE_OUT }
        : isEncourage
          ? { duration: 0.36, ease: EASE_OUT }
          : isCurious
            ? { duration: 0.2, ease: EASE_OUT }
            : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' as const };

  return (
    <div className="flex items-center gap-3.5 sm:gap-4">
      {/* Interactive Clickable Mascot Character */}
      <motion.button
        type="button"
        onClick={onPoke}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ duration: 0.16, ease: EASE_OUT }}
        aria-label="Maskot interaktif skd cpns, klik untuk melihat tips CAT singkat"
        className="group relative shrink-0 cursor-pointer rounded-2xl p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
      >
        {/* Crisp Vector Confetti Burst on Celebrate */}
        <AnimatePresence>
          {isCelebrate && (
            <div
              key={`confetti-${nonce}`}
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

        <div ref={mascotRef} className="relative h-[78px] w-[78px] sm:h-[88px] sm:w-[88px]">
          <svg
            viewBox="0 0 128 128"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            {/* Ground shadow softens when mascot jumps */}
            <motion.ellipse
              cx="64"
              cy="115"
              rx="28"
              ry="5.5"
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
              style={{ transformOrigin: '64px 115px' }}
            />

            {/* Outer Group: Smooth 60fps pointer tilt & subtle follow (never overwritten by mood) */}
            <motion.g
              data-mascot-tilt="true"
              style={{
                transformOrigin: '64px 76px',
                rotate: bodyTilt,
                x: bodyShiftX,
                y: bodyShiftY,
              }}
            >
              {/* Inner Group: Mood, bounce, celebrate, and breathing animations */}
              <motion.g
                key={`${mood}-${mood === 'idle' || mood === 'curious' ? 'steady' : nonce}`}
                animate={bodyAnimate}
                transition={bodyTransition}
                style={{ transformOrigin: '64px 76px' }}
              >
                {/* Left side hand/ear */}
                <motion.rect
                  x="11"
                  y="62"
                  width="13"
                  height="24"
                  rx="6.5"
                  fill="#1D4ED8"
                  animate={
                    isCelebrate
                      ? { rotate: [0, -34, 8, -24, 0], y: [0, -8, 0] }
                      : isPoked
                        ? { rotate: [0, -25, 10, 0] }
                        : { rotate: 0, y: 0 }
                  }
                  transition={{ duration: 0.5 }}
                  style={{ transformOrigin: '22px 74px' }}
                />

                {/* Right side hand/ear (waves & peeks toward question card) */}
                <motion.rect
                  x="104"
                  y="62"
                  width="13"
                  height="24"
                  rx="6.5"
                  fill="#1D4ED8"
                  animate={
                    isCelebrate || isPoked
                      ? { rotate: [0, 38, -10, 28, 0], y: [0, -9, 0] }
                      : isCurious
                        ? { rotate: 18, y: -3 }
                        : { rotate: 0, y: 0 }
                  }
                  transition={{ duration: 0.45 }}
                  style={{ transformOrigin: '106px 74px' }}
                />

                {/* Main Electric Blue Squircle Body (echoing skd cpns app icon) */}
                <rect
                  x="20"
                  y="26"
                  width="88"
                  height="82"
                  rx="26"
                  fill="#2563EB"
                />
                {/* Subtle crisp inner rim highlight */}
                <rect
                  x="24"
                  y="30"
                  width="80"
                  height="74"
                  rx="22"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.2"
                  strokeWidth="2"
                />

                {/* Signature Coral Red Checkmark Crest sprouting from top-right */}
                <motion.g
                  animate={
                    isCelebrate || isPoked
                      ? { rotate: [0, 14, -10, 6, 0], scale: [1, 1.14, 1] }
                      : { rotate: [0, 3.5, 0] }
                  }
                  transition={
                    isCelebrate || isPoked
                      ? { duration: 0.52, ease: EASE_OUT }
                      : { duration: 3.8, repeat: Infinity, ease: 'easeInOut' }
                  }
                  style={{ transformOrigin: '84px 32px' }}
                >
                  <path
                    d="M72 28 L82 37 L107 11"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="12.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M72 28 L82 37 L107 11"
                    fill="none"
                    stroke="#FF4A4A"
                    strokeWidth="7.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </motion.g>

                {/* 2.5D Shifting Face Visor + Features */}
                <motion.g
                  data-mascot-face="true"
                  style={{ x: faceX, y: faceY }}
                >
                  {/* Crisp White Face Visor */}
                  <rect
                    x="31"
                    y="45"
                    width="66"
                    height="48"
                    rx="17"
                    fill="#FFFFFF"
                  />

                  {/* Rosy coral cheeks when happy or encouraged */}
                  {(isCelebrate || isEncourage || isPoked) && (
                    <>
                      <ellipse cx="42" cy="77" rx="5" ry="3" fill="#FF4A4A" fillOpacity="0.26" />
                      <ellipse cx="86" cy="77" rx="5" ry="3" fill="#FF4A4A" fillOpacity="0.26" />
                    </>
                  )}

                  {/* Eyes Layer */}
                  {isCelebrate ? (
                    /* Joyful smiling arc eyes (^ ^) */
                    <g stroke="#0F172A" strokeWidth="3.6" strokeLinecap="round" fill="none">
                      <path d="M43 67 Q49.5 59 56 67" />
                      <path d="M72 67 Q78.5 59 85 67" />
                    </g>
                  ) : (
                    /* Cursor-tracked pupils + natural in-place "-" blink (fixed cx/cy) */
                    <motion.g
                      data-mascot-pupils="true"
                      style={{ x: pupilX, y: pupilY }}
                    >
                      {/* Left eye: smoothly flattens in place to "-" at exact cy=65.5 */}
                      <motion.ellipse
                        cx="49.5"
                        cy="65.5"
                        fill="#0F172A"
                        initial={false}
                        animate={{
                          rx: blinking ? 6.2 : 5.2,
                          ry: blinking ? 1.25 : 6.2,
                        }}
                        transition={{ duration: 0.085, ease: 'easeInOut' }}
                      />
                      <motion.circle
                        cx="51.4"
                        cy="63.3"
                        r="1.8"
                        fill="#FFFFFF"
                        initial={false}
                        animate={{ opacity: blinking ? 0 : 1 }}
                        transition={{ duration: 0.06 }}
                      />

                      {/* Right eye: smoothly flattens in place to "-" at exact cy=65.5 */}
                      <motion.ellipse
                        cx="78.5"
                        cy="65.5"
                        fill="#0F172A"
                        initial={false}
                        animate={{
                          rx: blinking ? 6.2 : 5.2,
                          ry: blinking ? 1.25 : 6.2,
                        }}
                        transition={{ duration: 0.085, ease: 'easeInOut' }}
                      />
                      <motion.circle
                        cx="80.4"
                        cy="63.3"
                        r="1.8"
                        fill="#FFFFFF"
                        initial={false}
                        animate={{ opacity: blinking ? 0 : 1 }}
                        transition={{ duration: 0.06 }}
                      />

                      {/* Empathetic tilted brows when oops */}
                      {isOops && (
                        <g stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round">
                          <line x1="44" y1="57" x2="53" y2="55" />
                          <line x1="84" y1="57" x2="75" y2="55" />
                        </g>
                      )}
                    </motion.g>
                  )}

                  {/* Expressive Mouth */}
                  {isCelebrate || isPoked ? (
                    <path
                      d="M55 77 Q64 87 73 77 Z"
                      fill="#FF4A4A"
                      stroke="#0F172A"
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                    />
                  ) : isOops ? (
                    <circle
                      cx="64"
                      cy="80"
                      r="3.8"
                      fill="none"
                      stroke="#0F172A"
                      strokeWidth="2.6"
                    />
                  ) : isCurious ? (
                    <path
                      d="M59 80 Q64 82 69 79"
                      fill="none"
                      stroke="#0F172A"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                  ) : (
                    <path
                      d="M56 78 Q64 84.5 72 78"
                      fill="none"
                      stroke="#0F172A"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  )}
                </motion.g>
              </motion.g>
            </motion.g>
          </svg>
        </div>
      </motion.button>

      {/* Reactive Speech Bubble */}
      <div className="relative min-w-0 flex-1">
        <div
          aria-hidden="true"
          className="absolute -left-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 border-b border-l border-slate-200 bg-white"
        />
        <div
          aria-live="polite"
          className="relative rounded-2xl border border-slate-200 bg-white/95 px-3.5 py-2.5 shadow-xs backdrop-blur-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2563EB]">
              Cekki · Teman CAT
            </span>
            {streak >= 2 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FF4A4A]/10 px-2 py-0.5 font-mono-timer text-[10px] font-extrabold text-[#E11D48]">
                {streak} benar beruntun
              </span>
            ) : (
              <span className="text-[10px] font-medium text-slate-400">Ketuk aku untuk tips</span>
            )}
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={`${mood}-${nonce}-${message}`}
              initial={{ opacity: 0.25, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0.25 }}
              transition={{ duration: 0.14, ease: EASE_OUT }}
              className="mt-1 text-xs leading-snug text-[#334155]"
            >
              {message}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
