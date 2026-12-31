import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Home } from 'lucide-react';
import { MochiCharacter } from '../components/mascot/MochiCharacter';

export function NotFoundPage() {
  const [purr, setPurr] = useState(false);
  const [nonce, setNonce] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleMochiClick = () => {
    setPurr(true);
    setNonce((n) => n + 1);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setPurr(false), 1500);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <button
          type="button"
          onClick={handleMochiClick}
          aria-label="Mochi bingung mencari halaman, klik untuk menyapa"
          className="mx-auto inline-flex cursor-pointer items-center justify-center rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
        >
          <MochiCharacter
            size="lg"
            mood={purr ? 'purr' : 'confused'}
            nonce={nonce}
            enableConfetti={false}
            enablePurrParticles
          />
        </button>
        <div className="mt-3 font-mono-timer text-xs font-extrabold uppercase tracking-wider text-indigo-600">
          Error 404
        </div>
        <h1 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
          Halaman Nggak Ketemu
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
          Link yang kamu buka mungkin sudah pindah atau memang nggak ada.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Link
            to="/"
            className="skd-tap inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-800 sm:text-sm"
          >
            <Home className="h-4 w-4 shrink-0" />
            Ke Beranda
          </Link>
          <Link
            to="/materi"
            className="skd-tap inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:text-sm"
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            Buka Materi
          </Link>
        </div>
      </div>
    </div>
  );
}
