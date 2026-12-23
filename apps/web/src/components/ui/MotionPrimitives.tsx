import type { ReactNode } from 'react';
import { AnimatePresence, motion, type Transition } from 'motion/react';

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SPRING_PILL: Transition = {
  type: 'spring',
  stiffness: 460,
  damping: 36,
  mass: 0.7,
};

export const DUR_FAST = 0.14;
export const DUR_BASE = 0.2;

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

/**
 * Lightweight enter-only route wrapper.
 * Avoids `mode="wait"` so clicking links never creates an empty/blank flash.
 */
export function PageTransition({ children, className }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0.18, y: 7 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DUR_BASE, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SlidingPillProps {
  layoutId: string;
  className: string;
  transition?: Transition;
}

export function SlidingPill({
  layoutId,
  className,
  transition = SPRING_PILL,
}: SlidingPillProps) {
  return (
    <motion.span
      aria-hidden="true"
      layoutId={layoutId}
      transition={transition}
      className={className}
    />
  );
}

interface AnimatedModalProps {
  open: boolean;
  onClose?: () => void;
  zIndexClass?: string;
  overlayClassName?: string;
  panelClassName?: string;
  role?: 'dialog' | 'alertdialog';
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  children: ReactNode;
}

/**
 * Reusable modal backdrop + dialog card with smooth enter and exit animations.
 */
export function AnimatedModal({
  open,
  onClose,
  zIndexClass = 'z-50',
  overlayClassName = 'bg-slate-950/60 p-3 sm:p-4',
  panelClassName = 'w-full max-w-md rounded-2xl bg-white shadow-2xl',
  role = 'dialog',
  ariaLabelledBy,
  ariaDescribedBy,
  children,
}: AnimatedModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DUR_FAST, ease: EASE_OUT }}
          className={`fixed inset-0 flex items-center justify-center backdrop-blur-xs ${zIndexClass} ${overlayClassName}`}
          role={role}
          aria-modal="true"
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className={panelClassName}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface AnimatedDrawerProps {
  open: boolean;
  onClose: () => void;
  zIndexClass?: string;
  overlayClassName?: string;
  panelClassName?: string;
  children: ReactNode;
}

/**
 * Right slide-over drawer with smooth backdrop fade and exit animation.
 */
export function AnimatedDrawer({
  open,
  onClose,
  zIndexClass = 'z-50',
  overlayClassName = 'bg-slate-950/50 lg:hidden',
  panelClassName = 'flex h-full w-80 max-w-[90vw] flex-col bg-white p-4 shadow-2xl sm:w-96 sm:p-5',
  children,
}: AnimatedDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: DUR_FAST, ease: EASE_OUT }}
          className={`fixed inset-0 flex justify-end backdrop-blur-xs ${zIndexClass} ${overlayClassName}`}
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: EASE_OUT }}
            className={panelClassName}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface SkeletonBlockProps {
  className?: string;
}

export function SkeletonBlock({ className = '' }: SkeletonBlockProps) {
  return <div aria-hidden="true" className={`skd-shimmer rounded-lg ${className}`} />;
}
