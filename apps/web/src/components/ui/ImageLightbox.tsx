import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { DUR_FAST, EASE_OUT } from './MotionPrimitives';

interface ImageLightboxProps {
  open?: boolean;
  src: string;
  alt: string;
  onClose: () => void;
}

export function ImageLightbox({ open = true, src, alt, onClose }: ImageLightboxProps) {
  const [scale, setScale] = useState(1.25);

  useEffect(() => {
    if (open) setScale(1.25);
  }, [open, src]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') setScale((s) => Math.min(3, s + 0.25));
      if (e.key === '-') setScale((s) => Math.max(0.75, s - 0.25));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && src && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DUR_FAST, ease: EASE_OUT }}
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/85 p-3 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Perbesar gambar soal figural"
          onClick={onClose}
        >
          <div
            className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 pb-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0 flex-1 truncate text-xs font-medium text-slate-200 sm:text-sm">
              {alt}
            </div>
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(0.75, s - 0.25))}
                className="skd-tap rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20 sm:p-2"
                title="Perkecil"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-10 text-center text-[11px] font-mono-timer sm:min-w-12 sm:text-xs">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setScale((s) => Math.min(3, s + 0.25))}
                className="skd-tap rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20 sm:p-2"
                title="Perbesar"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setScale(1)}
                className="skd-tap rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20 sm:p-2"
                title="Reset zoom"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="skd-tap ml-1 rounded-lg bg-white/15 p-1.5 text-white hover:bg-white/25 sm:ml-2 sm:p-2"
                title="Tutup (Esc)"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            className="skd-scroll-subtle flex flex-1 items-center justify-center overflow-auto rounded-2xl bg-white/5 p-3 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.img
              src={src}
              alt={alt}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              style={{ transformOrigin: 'center center' }}
              className="max-h-[75vh] max-w-full rounded-xl bg-white p-2 shadow-2xl sm:p-3"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
