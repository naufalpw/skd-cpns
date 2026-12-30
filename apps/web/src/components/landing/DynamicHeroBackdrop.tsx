import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';

interface DynamicHeroBackdropProps {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  normX: MotionValue<number>;
  normY: MotionValue<number>;
}

/**
 * 60fps pointer-reactive blueprint dot-grid + subtle parallax TIU/CAT geometric shapes.
 * Uses MotionValues directly on the style layer (0 React re-renders on pointer move)
 * and automatically honors prefers-reduced-motion.
 */
export function DynamicHeroBackdrop({
  mouseX,
  mouseY,
  normX,
  normY,
}: DynamicHeroBackdropProps) {
  const prefersReducedMotion = useReducedMotion();

  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 28, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 28, mass: 0.4 });
  const smoothNormX = useSpring(normX, { stiffness: 90, damping: 22, mass: 0.5 });
  const smoothNormY = useSpring(normY, { stiffness: 90, damping: 22, mass: 0.5 });

  // Spotlight mask illuminates Electric Blue blueprint dots around the pointer
  const dotMask = useMotionTemplate`radial-gradient(240px circle at ${smoothX}px ${smoothY}px, black 0%, transparent 74%)`;
  const ambientGlow = useMotionTemplate`radial-gradient(360px circle at ${smoothX}px ${smoothY}px, rgba(37, 99, 235, 0.075) 0%, rgba(255, 74, 74, 0.025) 45%, transparent 75%)`;

  // Depth-layered parallax offsets (opposite & subtle so background feels spacious)
  const nearX = useTransform(smoothNormX, [-1, 1], [14, -14]);
  const nearY = useTransform(smoothNormY, [-1, 1], [12, -12]);
  const midX = useTransform(smoothNormX, [-1, 1], [-10, 10]);
  const midY = useTransform(smoothNormY, [-1, 1], [-9, 9]);
  const farX = useTransform(smoothNormX, [-1, 1], [7, -7]);
  const farY = useTransform(smoothNormY, [-1, 1], [6, -6]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Layer 1: Base subtle blueprint dot-grid */}
      <div
        className="absolute inset-0 opacity-75"
        style={{
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.45) 1.2px, transparent 1.2px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Layer 2: Interactive Electric Blue dot highlight following pointer */}
      {!prefersReducedMotion && (
        <>
          <motion.div
            className="absolute inset-0"
            style={{
              backgroundImage: 'radial-gradient(rgba(37, 99, 235, 0.72) 1.55px, transparent 1.55px)',
              backgroundSize: '24px 24px',
              maskImage: dotMask,
              WebkitMaskImage: dotMask,
            }}
          />
          <motion.div
            className="absolute inset-0"
            style={{ backgroundImage: ambientGlow }}
          />
        </>
      )}

      {/* Soft top/bottom edge fade so blueprint merges cleanly into navbar and Section 2 */}
      <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#F8FAFC] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F8FAFC] to-transparent" />

      {/* Layer 3: Subtle peripheral geometric TIU/CAT figural shapes with parallax */}
      {/* 1. Top-left blue outline triangle */}
      <motion.div
        style={prefersReducedMotion ? undefined : { x: nearX, y: nearY }}
        animate={prefersReducedMotion ? undefined : { y: [0, -6, 0], rotate: [-4, 4, -4] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-[3%] top-8 opacity-55 sm:left-[4%] sm:top-10"
      >
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
          <path
            d="M14 4L24.5 22.5H3.5L14 4Z"
            stroke="#2563EB"
            strokeWidth="2.2"
            strokeLinejoin="round"
            fill="rgba(37, 99, 235, 0.08)"
          />
        </svg>
      </motion.div>

      {/* 2. Top-center coral concentric ring */}
      <motion.div
        style={prefersReducedMotion ? undefined : { x: midX, y: midY }}
        animate={prefersReducedMotion ? undefined : { y: [0, 7, 0] }}
        transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-[46%] top-7 hidden opacity-55 lg:block"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke="#FF4A4A" strokeWidth="2" strokeOpacity="0.65" />
          <circle cx="12" cy="12" r="3.5" fill="#FF4A4A" fillOpacity="0.55" />
        </svg>
      </motion.div>

      {/* 3. Right peripheral mini CAT keycap chip */}
      <motion.div
        style={prefersReducedMotion ? undefined : { x: farX, y: farY }}
        animate={prefersReducedMotion ? undefined : { y: [0, -5, 0], rotate: [5, 1, 5] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute right-[2.5%] top-12 hidden items-center gap-1 rounded-lg border border-slate-200/90 bg-white/85 px-2 py-1 font-mono-timer text-[10px] font-bold text-slate-500 shadow-xs xl:flex"
      >
        <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-[#2563EB]/12 text-[#2563EB]">
          A
        </span>
        <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-slate-100 text-slate-500">
          B
        </span>
      </motion.div>

      {/* 4. Bottom-left geometric diamond */}
      <motion.div
        style={prefersReducedMotion ? undefined : { x: midX, y: farY }}
        animate={prefersReducedMotion ? undefined : { y: [0, 6, 0], rotate: [0, 14, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-10 left-[2%] hidden opacity-50 md:block"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <rect
            x="12"
            y="2.5"
            width="13.4"
            height="13.4"
            rx="2.5"
            transform="rotate(45 12 2.5)"
            stroke="#2563EB"
            strokeWidth="2"
            fill="rgba(37, 99, 235, 0.06)"
          />
        </svg>
      </motion.div>

      {/* 5. Bottom-right coral checkmark spark */}
      <motion.div
        style={prefersReducedMotion ? undefined : { x: nearX, y: midY }}
        animate={prefersReducedMotion ? undefined : { y: [0, -6, 0], scale: [1, 1.07, 1] }}
        transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-8 right-[3%] opacity-60"
      >
        <svg width="24" height="24" viewBox="0 0 26 26" fill="none">
          <rect
            x="2"
            y="2"
            width="22"
            height="22"
            rx="6"
            fill="rgba(255, 74, 74, 0.08)"
            stroke="#FF4A4A"
            strokeWidth="1.8"
            strokeOpacity="0.6"
          />
          <path
            d="M8.5 13.3L11.5 16.3L17.8 10"
            stroke="#FF4A4A"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>
    </div>
  );
}
