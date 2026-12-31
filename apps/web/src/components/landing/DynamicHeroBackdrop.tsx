import {
  motion,
  useMotionTemplate,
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
  motionPaused: boolean;
}

/**
 * 60fps pointer-reactive blueprint dot-grid + decoupled parallax TIU/CAT geometric shapes.
 * Outer wrappers handle cursor parallax via MotionValues while inner elements run gentle
 * idle float/rotation so Motion animate props never overwrite pointer-driven style values.
 */
export function DynamicHeroBackdrop({
  mouseX,
  mouseY,
  normX,
  normY,
  pointerActive,
  motionPaused,
}: DynamicHeroBackdropProps) {
  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 28, mass: 0.35 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 28, mass: 0.35 });
  const smoothNormX = useSpring(normX, { stiffness: 120, damping: 20, mass: 0.45 });
  const smoothNormY = useSpring(normY, { stiffness: 120, damping: 20, mass: 0.45 });
  const smoothActive = useSpring(pointerActive, { stiffness: 160, damping: 24, mass: 0.4 });

  // Crisp Electric Blue spotlight illuminating the blueprint grid under the cursor
  const dotMask = useMotionTemplate`radial-gradient(260px circle at ${smoothX}px ${smoothY}px, black 0%, rgba(0, 0, 0, 0.58) 45%, transparent 78%)`;
  const ambientGlow = useMotionTemplate`radial-gradient(420px circle at ${smoothX}px ${smoothY}px, rgba(37, 99, 235, 0.13) 0%, rgba(255, 74, 74, 0.04) 44%, transparent 74%)`;
  const ringX = useTransform(smoothX, (v) => v - 84);
  const ringY = useTransform(smoothY, (v) => v - 84);

  // Depth-layered parallax offsets (clearly perceptible yet balanced on desktop monitors)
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
      {/* Layer 1: Base subtle blueprint dot-grid */}
      <div
        className="absolute inset-0 opacity-75"
        style={{
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.45) 1.2px, transparent 1.2px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Layer 2: Interactive Electric Blue dot spotlight + aura + architectural ring */}
      {!motionPaused && (
        <>
          <motion.div
            data-hero-spotlight="dots"
            className="absolute inset-0"
            style={{
              backgroundImage: 'radial-gradient(rgba(37, 99, 235, 0.94) 1.95px, transparent 1.95px)',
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
            className="absolute left-0 top-0 h-[168px] w-[168px] rounded-full border border-[#2563EB]/20 bg-[#2563EB]/[0.025]"
            style={{
              x: ringX,
              y: ringY,
              opacity: smoothActive,
            }}
          />
        </>
      )}

      {/* Soft top/bottom edge fade so blueprint merges cleanly into navbar and Section 2 */}
      <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#F8FAFC] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F8FAFC] to-transparent" />

      {/* Layer 3: Decoupled parallax (outer) + gentle idle float (inner) TIU/CAT figural shapes */}
      {/* 1. Top-left blue outline triangle */}
      <motion.div
        data-parallax-shape="1"
        style={motionPaused ? undefined : { x: nearX, y: nearY }}
        className="absolute left-[3%] top-6 hidden opacity-65 lg:block xl:left-[3.5%] xl:top-9"
      >
        <motion.div
          animate={motionPaused ? undefined : { y: [0, -7, 0], rotate: [-5, 5, -5] }}
          transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
            <path
              d="M14 4L24.5 22.5H3.5L14 4Z"
              stroke="#2563EB"
              strokeWidth="2.2"
              strokeLinejoin="round"
              fill="rgba(37, 99, 235, 0.1)"
            />
          </svg>
        </motion.div>
      </motion.div>

      {/* 2. Top-center coral concentric ring */}
      <motion.div
        data-parallax-shape="2"
        style={motionPaused ? undefined : { x: midX, y: midY }}
        className="absolute left-[46%] top-7 hidden opacity-65 lg:block"
      >
        <motion.div
          animate={motionPaused ? undefined : { y: [0, 7, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 8.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="#FF4A4A" strokeWidth="2" strokeOpacity="0.72" />
            <circle cx="12" cy="12" r="3.5" fill="#FF4A4A" fillOpacity="0.62" />
          </svg>
        </motion.div>
      </motion.div>

      {/* 3. Right peripheral mini CAT keycap chip */}
      <motion.div
        data-parallax-shape="3"
        style={motionPaused ? undefined : { x: farX, y: farY }}
        className="absolute right-[2.5%] top-12 hidden xl:block"
      >
        <motion.div
          animate={motionPaused ? undefined : { y: [0, -6, 0], rotate: [5, 0, 5] }}
          transition={{ duration: 8.8, repeat: Infinity, ease: 'easeInOut' }}
          className="flex items-center gap-1 rounded-lg border border-slate-200/90 bg-white/90 px-2 py-1 font-mono-timer text-[10px] font-bold text-slate-500 shadow-xs"
        >
          <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-[#2563EB]/12 text-[#2563EB]">
            A
          </span>
          <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-slate-100 text-slate-500">
            B
          </span>
        </motion.div>
      </motion.div>

      {/* 4. Bottom-left geometric diamond */}
      <motion.div
        data-parallax-shape="4"
        style={motionPaused ? undefined : { x: midX, y: farY }}
        className="absolute bottom-10 left-[2%] hidden opacity-60 md:block"
      >
        <motion.div
          animate={motionPaused ? undefined : { y: [0, 6, 0], rotate: [0, 14, 0] }}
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
              stroke="#2563EB"
              strokeWidth="2"
              fill="rgba(37, 99, 235, 0.08)"
            />
          </svg>
        </motion.div>
      </motion.div>

      {/* 5. Bottom-right coral checkmark spark */}
      <motion.div
        data-parallax-shape="5"
        style={motionPaused ? undefined : { x: nearX, y: midY }}
        className="absolute bottom-8 right-[3%] opacity-70"
      >
        <motion.div
          animate={motionPaused ? undefined : { y: [0, -6, 0], scale: [1, 1.07, 1] }}
          transition={{ duration: 6.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <svg width="24" height="24" viewBox="0 0 26 26" fill="none">
            <rect
              x="2"
              y="2"
              width="22"
              height="22"
              rx="6"
              fill="rgba(255, 74, 74, 0.1)"
              stroke="#FF4A4A"
              strokeWidth="1.8"
              strokeOpacity="0.65"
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
      </motion.div>
    </div>
  );
}
