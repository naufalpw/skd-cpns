import {
  motion,
  useMotionTemplate,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';

interface DynamicHeroBackdropProps {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  normX: MotionValue<number>;
  normY: MotionValue<number>;
  pointerActive: MotionValue<number>;
}

/**
 * 60fps pointer- and scroll-reactive warm orange dot-grid + decoupled parallax
 * CAT geometric & subtle cat paw-print accents matching the Mochi Oren palette.
 */
export function DynamicHeroBackdrop({
  mouseX,
  mouseY,
  normX,
  normY,
  pointerActive,
}: DynamicHeroBackdropProps) {
  const { scrollY } = useScroll();
  const scrollDriftFast = useTransform(scrollY, [0, 720], [0, -54]);
  const scrollDriftSlow = useTransform(scrollY, [0, 720], [0, 36]);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 28, mass: 0.35 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 28, mass: 0.35 });
  const smoothNormX = useSpring(normX, { stiffness: 120, damping: 20, mass: 0.45 });
  const smoothNormY = useSpring(normY, { stiffness: 120, damping: 20, mass: 0.45 });
  const smoothActive = useSpring(pointerActive, { stiffness: 160, damping: 24, mass: 0.4 });

  // Warm Mochi Orange spotlight illuminating the dot grid under the cursor
  const dotMask = useMotionTemplate`radial-gradient(260px circle at ${smoothX}px ${smoothY}px, black 0%, rgba(0, 0, 0, 0.58) 45%, transparent 78%)`;
  const ambientGlow = useMotionTemplate`radial-gradient(420px circle at ${smoothX}px ${smoothY}px, rgba(234, 88, 12, 0.13) 0%, rgba(251, 146, 60, 0.06) 44%, transparent 74%)`;
  const ringX = useTransform(smoothX, (v) => v - 84);
  const ringY = useTransform(smoothY, (v) => v - 84);

  // Depth-layered pointer parallax offsets
  const nearX = useTransform(smoothNormX, [-1, 1], [24, -24]);
  const nearY = useTransform(smoothNormY, [-1, 1], [18, -18]);
  const midX = useTransform(smoothNormX, [-1, 1], [-16, 16]);
  const midY = useTransform(smoothNormY, [-1, 1], [-12, 12]);
  const farX = useTransform(smoothNormX, [-1, 1], [11, -11]);
  const farY = useTransform(smoothNormY, [-1, 1], [9, -9]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Layer 1: Base subtle warm stone dot-grid */}
      <div
        className="absolute inset-0 opacity-75"
        style={{
          backgroundImage: 'radial-gradient(rgba(194, 150, 120, 0.38) 1.2px, transparent 1.2px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Layer 2: Interactive Warm Orange dot spotlight + aura + architectural ring */}
      <motion.div
        data-hero-spotlight="dots"
        className="absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(rgba(234, 88, 12, 0.9) 1.95px, transparent 1.95px)',
          backgroundSize: '24px 24px',
          maskImage: dotMask,
          WebkitMaskImage: dotMask,
          opacity: smoothActive,
        }}
      />
      <motion.div
        data-hero-spotlight="glow"
        className="absolute inset-0"
        style={{
          backgroundImage: ambientGlow,
          opacity: smoothActive,
        }}
      />
      <motion.div
        data-hero-spotlight="ring"
        className="absolute left-0 top-0 h-[168px] w-[168px] rounded-full border border-[#EA580C]/20 bg-[#EA580C]/[0.03]"
        style={{
          x: ringX,
          y: ringY,
          opacity: smoothActive,
        }}
      />

      {/* Soft top/bottom edge fade merging cleanly into warm paper white #FFFBF7 */}
      <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#FFFBF7] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#FFFBF7] to-transparent" />

      {/* Layer 3: Decoupled scroll & pointer parallax accents (CAT shapes + subtle Mochi paw prints) */}
      {/* 1. Top-left warm orange cat paw print */}
      <motion.div style={{ y: scrollDriftFast }} className="absolute left-[2.8%] top-7 hidden lg:block xl:left-[3.5%] xl:top-9">
        <motion.div
          data-parallax-shape="1"
          data-paw-shape="true"
          style={{ x: nearX, y: nearY }}
          className="opacity-65"
        >
          <motion.div
            animate={{ y: [0, -7, 0], rotate: [-14, -6, -14] }}
            transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <circle cx="9" cy="11.5" r="2.8" fill="#FB923C" fillOpacity="0.6" />
              <circle cx="15" cy="8.5" r="3" fill="#EA580C" fillOpacity="0.55" />
              <circle cx="21.5" cy="10.2" r="2.8" fill="#FB923C" fillOpacity="0.6" />
              <circle cx="24.5" cy="15.8" r="2.4" fill="#FB923C" fillOpacity="0.55" />
              <path
                d="M11 19.8 C11 16.4 13.8 14.5 16.4 14.5 C19.2 14.5 21.8 16.6 21.8 19.8 C21.8 22.6 19.4 24 16.4 23.6 C13.4 24 11 22.6 11 19.8 Z"
                fill="#EA580C"
                fillOpacity="0.5"
              />
            </svg>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* 2. Top-center warm tangerine concentric ring */}
      <motion.div style={{ y: scrollDriftSlow }} className="absolute left-[46%] top-7 hidden lg:block">
        <motion.div
          data-parallax-shape="2"
          style={{ x: midX, y: midY }}
          className="opacity-65"
        >
          <motion.div
            animate={{ y: [0, 7, 0], scale: [1, 1.06, 1] }}
            transition={{ duration: 8.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="#EA580C" strokeWidth="2" strokeOpacity="0.65" />
              <circle cx="12" cy="12" r="3.5" fill="#FB923C" fillOpacity="0.72" />
            </svg>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* 3. Right peripheral mini CAT keycap chip */}
      <motion.div style={{ y: scrollDriftFast }} className="absolute right-[2.5%] top-12 hidden xl:block">
        <motion.div
          data-parallax-shape="3"
          style={{ x: farX, y: farY }}
        >
          <motion.div
            animate={{ y: [0, -6, 0], rotate: [5, 0, 5] }}
            transition={{ duration: 8.8, repeat: Infinity, ease: 'easeInOut' }}
            className="flex items-center gap-1 rounded-lg border border-orange-200/80 bg-white/90 px-2 py-1 font-mono-timer text-[10px] font-bold text-slate-500 shadow-xs"
          >
            <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-[#EA580C]/15 text-[#EA580C]">
              A
            </span>
            <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-slate-100 text-slate-500">
              B
            </span>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* 4. Bottom-left warm geometric diamond */}
      <motion.div style={{ y: scrollDriftSlow }} className="absolute bottom-10 left-[2%] hidden md:block">
        <motion.div
          data-parallax-shape="4"
          style={{ x: midX, y: farY }}
          className="opacity-60"
        >
          <motion.div
            animate={{ y: [0, 6, 0], rotate: [0, 14, 0] }}
            transition={{ duration: 7.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <rect
                x="12"
                y="2.5"
                width="13.4"
                height="13.4"
                rx="2.5"
                transform="rotate(45 12 2.5)"
                stroke="#EA580C"
                strokeWidth="2"
                fill="rgba(251, 146, 60, 0.14)"
              />
            </svg>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* 5. Bottom-right warm paw print + subtle checkmark spark */}
      <motion.div style={{ y: scrollDriftFast }} className="absolute bottom-8 right-[3%]">
        <motion.div
          data-parallax-shape="5"
          data-paw-shape="true"
          style={{ x: nearX, y: midY }}
          className="opacity-70"
        >
          <motion.div
            animate={{ y: [0, -6, 0], rotate: [12, 4, 12] }}
            transition={{ duration: 6.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
              <circle cx="9" cy="11.5" r="2.7" fill="#EA580C" fillOpacity="0.52" />
              <circle cx="15" cy="8.5" r="2.9" fill="#FB923C" fillOpacity="0.65" />
              <circle cx="21.5" cy="10.2" r="2.7" fill="#EA580C" fillOpacity="0.52" />
              <circle cx="24.5" cy="15.8" r="2.3" fill="#FB923C" fillOpacity="0.6" />
              <path
                d="M11 19.8 C11 16.4 13.8 14.5 16.4 14.5 C19.2 14.5 21.8 16.6 21.8 19.8 C21.8 22.6 19.4 24 16.4 23.6 C13.4 24 11 22.6 11 19.8 Z"
                fill="#EA580C"
                fillOpacity="0.45"
              />
            </svg>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
