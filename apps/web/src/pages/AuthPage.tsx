import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, Info, LogIn, UserPlus } from 'lucide-react';
import { getFriendlyErrorMessage } from '../api/client';
import { MochiCharacter, type MochiMood } from '../components/mascot/MochiCharacter';
import { BrandLockup } from '../components/ui/BrandLogo';
import { EASE_OUT, SlidingPill } from '../components/ui/MotionPrimitives';
import { useAuth } from '../context/AuthContext';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isLoading: authLoading, login, register } = useAuth();

  const requestedTab = searchParams.get('tab') === 'register' ? 'register' : 'login';
  const authRequiredNotice = searchParams.get('reason') === 'auth_required';

  const [tab, setTab] = useState<'login' | 'register'>(requestedTab);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState<'none' | 'text' | 'password'>('none');
  const [mochiPurr, setMochiPurr] = useState(false);
  const [mochiNonce, setMochiNonce] = useState(0);
  const purrTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setTab(requestedTab);
  }, [requestedTab]);

  useEffect(() => {
    return () => {
      if (purrTimerRef.current) window.clearTimeout(purrTimerRef.current);
    };
  }, []);

  const authMochiMood: MochiMood =
    focusedField === 'password'
      ? 'coverEyes'
      : mochiPurr
        ? 'purr'
        : error
          ? 'oops'
          : focusedField === 'text'
            ? 'curious'
            : 'idle';

  const handleAuthMochiClick = () => {
    if (focusedField === 'password') return;
    setMochiPurr(true);
    setMochiNonce((n) => n + 1);
    if (purrTimerRef.current) window.clearTimeout(purrTimerRef.current);
    purrTimerRef.current = window.setTimeout(() => setMochiPurr(false), 1400);
  };

  const rawNext = searchParams.get('next') || '/';
  // Strictly allow only same-origin relative paths (blocks protocol-relative //evil.com)
  const nextUrl = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/';

  if (!authLoading && user) {
    const destination =
      nextUrl === '/' ? (user.role === 'admin' ? '/admin' : '/simulasi') : nextUrl;
    return <Navigate to={destination} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (tab === 'login') {
        const user = await login({ email, password });
        if (nextUrl === '/' && user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate(nextUrl);
        }
      } else {
        await register({ name, email, password });
        navigate(nextUrl);
      }
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Ada kendala nih. Coba lagi sebentar ya.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-3.5 py-8 sm:px-4 sm:py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/50 sm:p-7">
        <div className="flex flex-col items-center text-center">
          <BrandLockup layout="horizontal" />
          <motion.button
            type="button"
            onClick={handleAuthMochiClick}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Mochi menemani kamu masuk atau daftar"
            className="mt-4 cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
          >
            <MochiCharacter
              size="md"
              mood={authMochiMood}
              nonce={mochiNonce}
              enableConfetti={false}
              enablePurrParticles
            />
          </motion.button>
          <div className="mt-1 min-h-[1.125rem] text-[11px] font-medium text-slate-500" aria-live="polite">
            {focusedField === 'password' ? (
              <span className="font-semibold text-[#EA580C]">
                Mochi tutup mata dulu biar password kamu aman.
              </span>
            ) : mochiPurr ? (
              <span className="font-semibold text-[#EA580C]">
                Hehe, semangat belajarnya ya!
              </span>
            ) : (
              <span>Buka tryout SKD, SKB, materi, dan riwayat skor kamu.</span>
            )}
          </div>
          <h1 className="mt-2.5 text-lg font-extrabold text-slate-900">
            {tab === 'login' ? 'Masuk' : 'Daftar Gratis'}
          </h1>
        </div>

        {authRequiredNotice && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50/90 px-3.5 py-2.5 text-xs text-orange-950">
            <Info className="h-4 w-4 shrink-0 text-[#EA580C]" />
            <span>Masuk atau daftar dulu ya buat buka halaman ini.</span>
          </div>
        )}

        {/* Tabs */}
        <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError(null);
            }}
            className={`skd-tap relative isolate rounded-lg py-2 text-xs font-bold ${
              tab === 'login' ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab === 'login' && (
              <SlidingPill
                layoutId="auth-tab-pill"
                className="absolute inset-0 z-0 rounded-lg bg-white shadow-sm"
              />
            )}
            <span className="relative z-10">Masuk</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setError(null);
            }}
            className={`skd-tap relative isolate rounded-lg py-2 text-xs font-bold ${
              tab === 'register' ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab === 'register' && (
              <SlidingPill
                layoutId="auth-tab-pill"
                className="absolute inset-0 z-0 rounded-lg bg-white shadow-sm"
              />
            )}
            <span className="relative z-10">Daftar</span>
          </button>
        </div>

        <AnimatePresence initial={false}>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="overflow-hidden"
            >
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <AnimatePresence initial={false}>
            {tab === 'register' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
                className="overflow-hidden"
              >
                <div className="pb-1">
                  <label className="block text-xs font-semibold text-slate-700" htmlFor="name">
                    Nama Lengkap
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onFocus={() => setFocusedField('text')}
                    onBlur={() => setFocusedField('none')}
                    placeholder="Nama lengkap"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label className="block text-xs font-semibold text-slate-700" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={() => setFocusedField('text')}
              onBlur={() => setFocusedField('none')}
              placeholder="nama@email.com"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={tab === 'register' ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField('none')}
              placeholder={tab === 'register' ? 'Min. 8 karakter' : 'Password'}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="skd-tap flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-800 disabled:opacity-60"
          >
            {tab === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {submitting ? 'Memproses...' : tab === 'login' ? 'Masuk' : 'Daftar'}
          </button>
        </form>
      </div>
    </div>
  );
}
