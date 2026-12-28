import { Link } from 'react-router-dom';
import { BookOpen, Compass, Home } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
          <Compass className="h-6 w-6" />
        </div>
        <div className="mt-4 font-mono-timer text-xs font-extrabold uppercase tracking-wider text-indigo-600">
          Error 404
        </div>
        <h1 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
          Tautan yang Anda buka mungkin sudah berpindah atau tidak tersedia.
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
