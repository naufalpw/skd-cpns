import { AnimatePresence, motion } from 'motion/react';
import { MochiCharacter, type MochiMood } from '../mascot/MochiCharacter';
import { EASE_OUT } from '../ui/MotionPrimitives';

export type MascotMood = Extract<
  MochiMood,
  'idle' | 'curious' | 'celebrate' | 'encourage' | 'oops' | 'poked' | 'purr'
>;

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

/**
 * Interactive Landing Hero companion powered by Mochi Oren (flat 2D orange tabby
 * cat wearing an Electric Blue CAT lanyard). Syncs live with InteractiveSampleCard
 * and supports the 5-click "Elus / Purr" visual Easter egg.
 */
export function BrandMascot({
  reaction,
  streak,
  onPoke,
}: BrandMascotProps) {
  const { mood, message, nonce } = reaction;
  const isPurr = mood === 'purr';

  return (
    <div className="flex items-center gap-3.5 sm:gap-4">
      <motion.button
        type="button"
        onClick={onPoke}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        transition={{ duration: 0.16, ease: EASE_OUT }}
        aria-label="Mochi, maskot kucing oren skd cpns — klik buat lihat tips CAT"
        className="group relative shrink-0 cursor-pointer rounded-2xl p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] focus-visible:ring-offset-2"
      >
        <MochiCharacter
          mood={mood}
          nonce={nonce}
          size="md"
          variant="full"
          enableConfetti
          enablePurrParticles
        />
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
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#EA580C]">
              <span>Mochi</span>
            </span>
            {isPurr ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-[#E11D48]">
                Mochi senang
              </span>
            ) : streak >= 2 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FF4A4A]/10 px-2 py-0.5 font-mono-timer text-[10px] font-extrabold text-[#E11D48]">
                {streak} benar beruntun
              </span>
            ) : (
              <span className="text-[10px] font-medium text-slate-400">Klik buat tips</span>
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
