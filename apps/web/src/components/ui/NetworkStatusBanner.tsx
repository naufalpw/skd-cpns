import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { WifiOff } from 'lucide-react';
import { EASE_OUT } from './MotionPrimitives';

export function NetworkStatusBanner() {
  const location = useLocation();
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine === false : false,
  );

  useEffect(() => {
    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  // CatExamPage already displays its own compact offline badge inside the sticky exam header.
  const isActiveExam = /^\/exam\/[^/]+$/.test(location.pathname);

  return (
    <AnimatePresence initial={false}>
      {isOffline && !isActiveExam && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          className="overflow-hidden border-b border-amber-200 bg-amber-50"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-xs font-semibold text-amber-950">
            <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-700" />
            <span>Internet kamu lagi putus. Tenang, nanti otomatis tersambung lagi pas online.</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
