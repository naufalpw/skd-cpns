import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'motion/react';
import {
  Award,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  Calculator,
  ClipboardCheck,
  LogIn,
  LogOut,
  Menu,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { prefetchRoute } from '../../utils/lazyWithRetry';
import { BrandLockup } from '../ui/BrandLogo';
import { EASE_OUT, SkeletonBlock, SlidingPill } from '../ui/MotionPrimitives';

const GUEST_SECTION_LINKS = [
  { id: 'coba-soal', label: 'Coba Soal', icon: Sparkles },
  { id: 'pratinjau-cat', label: 'Lihat Tampilan', icon: MonitorPlay },
  { id: 'penilaian', label: 'Nilai Minimal', icon: Calculator },
] as const;

function NavbarScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scrollProgressScale = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <MotionConfig reducedMotion="never">
      <motion.div
        aria-hidden="true"
        data-scroll-progress="true"
        style={{ scaleX: scrollProgressScale }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] origin-left bg-gradient-to-r from-[#FB923C] via-[#EA580C] to-[#F97316]"
      />
    </MotionConfig>
  );
}

export function Navbar() {
  const { user, isLoading: authLoading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Hide global navbar during active distraction-free CAT/SKB exam workspace
  if (
    /^\/exam\/[^/]+$/.test(location.pathname) ||
    /^\/simulasi\/skb\/[^/]+$/.test(location.pathname)
  ) {
    return null;
  }

  const workspaceLinks = [
    { to: '/', label: 'Beranda', icon: Award, matchPrefix: '/' },
    { to: '/materi', label: 'Materi', icon: BookOpen, matchPrefix: '/materi' },
    {
      to: '/simulasi',
      label: 'Simulasi',
      icon: ClipboardCheck,
      matchPrefix: '/simulasi',
    },
    { to: '/drill', label: 'Latihan', icon: BookOpenCheck, matchPrefix: '/drill' },
    { to: '/history', label: 'Riwayat', icon: BarChart3, matchPrefix: '/history' },
  ];

  const isActive = (prefix: string) => {
    if (prefix === '/') return location.pathname === '/';
    if (prefix === '/simulasi') {
      return (
        location.pathname.startsWith('/simulasi') || location.pathname.startsWith('/briefing')
      );
    }
    return location.pathname.startsWith(prefix);
  };

  const handleGuestSectionClick = (sectionId: (typeof GUEST_SECTION_LINKS)[number]['id']) => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      window.dispatchEvent(new CustomEvent('skd-landing-jump', { detail: sectionId }));
      const targetId = sectionId === 'penilaian' ? 'pratinjau-cat' : sectionId;
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    navigate('/', { replace: true });
    await logout();
  };

  const showWorkspaceNav = Boolean(user);
  const isLandingPage = location.pathname === '/';

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        <Link to="/" className="skd-tap shrink-0" aria-label="Beranda skd cpns Simulasi CAT">
          <BrandLockup layout="horizontal" />
        </Link>

        {/* Desktop & Tablet Nav */}
        <nav className="hidden items-center gap-0.5 md:flex lg:gap-1" aria-label="Navigasi utama">
          {authLoading ? (
            <div className="flex items-center gap-2">
              <SkeletonBlock className="h-8 w-20 rounded-lg" />
              <SkeletonBlock className="h-8 w-24 rounded-lg" />
              <SkeletonBlock className="h-8 w-20 rounded-lg" />
            </div>
          ) : showWorkspaceNav ? (
            <>
              {workspaceLinks.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.matchPrefix);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onMouseEnter={() => prefetchRoute(item.to)}
                    onFocus={() => prefetchRoute(item.to)}
                    className={`skd-tap relative isolate inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium lg:gap-2 lg:px-3.5 lg:text-sm ${
                      active
                        ? 'text-indigo-700'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                    }`}
                  >
                    {active && (
                      <SlidingPill
                        layoutId="navbar-active-pill"
                        className="absolute inset-0 z-0 rounded-lg bg-indigo-50"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4 shrink-0" />
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onMouseEnter={() => prefetchRoute('/admin')}
                  onFocus={() => prefetchRoute('/admin')}
                  className={`skd-tap relative isolate inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium lg:gap-2 lg:px-3.5 lg:text-sm ${
                    isActive('/admin')
                      ? 'text-amber-800'
                      : 'text-amber-700 hover:bg-amber-50/70'
                  }`}
                >
                  {isActive('/admin') && (
                    <SlidingPill
                      layoutId="navbar-active-pill"
                      className="absolute inset-0 z-0 rounded-lg bg-amber-50"
                    />
                  )}
                  <ShieldCheck className="relative z-10 h-4 w-4 shrink-0" />
                  <span className="relative z-10">Admin</span>
                </Link>
              )}
            </>
          ) : (
            /* Clean Guest Landing Navigation */
            GUEST_SECTION_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleGuestSectionClick(item.id)}
                  className="skd-tap inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-[13px] font-medium text-slate-600 transition hover:bg-slate-100/80 hover:text-[#0F172A] lg:gap-2 lg:px-3.5 lg:text-sm"
                >
                  <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>{item.label}</span>
                </button>
              );
            })
          )}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 md:flex lg:gap-2.5">
          {authLoading ? (
            <div className="flex items-center gap-2">
              <SkeletonBlock className="h-9 w-24 rounded-lg" />
            </div>
          ) : user ? (
            <motion.div
              initial={{ opacity: 0.25 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="flex items-center gap-2 lg:gap-3"
            >
              <div className="min-w-0 text-right leading-tight">
                <div className="max-w-[96px] truncate text-xs font-semibold text-slate-900 lg:max-w-[180px] lg:text-sm">
                  {user.name}
                </div>
                <div className="text-[11px] text-slate-500 lg:text-xs">
                  {user.role === 'admin' ? 'Admin' : 'Peserta'}
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="skd-tap inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 lg:px-3"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                Keluar
              </button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0.25 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="flex items-center gap-2"
            >
              <Link
                to="/auth"
                onMouseEnter={() => prefetchRoute('/auth')}
                onFocus={() => prefetchRoute('/auth')}
                className="skd-tap inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 lg:px-3.5 lg:text-sm"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0" />
                Masuk
              </Link>
              <Link
                to="/auth?tab=register"
                onMouseEnter={() => prefetchRoute('/auth')}
                onFocus={() => prefetchRoute('/auth')}
                className="skd-tap inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#EA580C] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#C2410C] lg:px-4 lg:text-sm"
              >
                <UserPlus className="h-3.5 w-3.5 shrink-0" />
                Daftar Gratis
              </Link>
            </motion.div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="skd-tap inline-flex shrink-0 items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Buka menu navigasi"
        >
          <AnimatePresence mode="wait" initial={false}>
            {mobileOpen ? (
              <motion.span
                key="close"
                initial={{ opacity: 0, rotate: -60 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 60 }}
                transition={{ duration: 0.12 }}
                className="inline-flex"
              >
                <X className="h-5 w-5" />
              </motion.span>
            ) : (
              <motion.span
                key="menu"
                initial={{ opacity: 0, rotate: 60 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: -60 }}
                transition={{ duration: 0.12 }}
                className="inline-flex"
              >
                <Menu className="h-5 w-5" />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="overflow-hidden border-t border-slate-200 bg-white md:hidden"
          >
            <div className="flex max-h-[calc(100dvh-4rem)] flex-col gap-1 overflow-y-auto px-4 py-3">
              {showWorkspaceNav ? (
                <>
                  {workspaceLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className={`skd-tap flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                          isActive(item.matchPrefix)
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    );
                  })}
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="skd-tap flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-amber-800 hover:bg-amber-50"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Admin
                    </Link>
                  )}
                </>
              ) : (
                GUEST_SECTION_LINKS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleGuestSectionClick(item.id)}
                      className="skd-tap flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <Icon className="h-4 w-4 text-slate-500" />
                      {item.label}
                    </button>
                  );
                })
              )}

              <div className="mt-2 border-t border-slate-100 pt-2">
                {authLoading ? (
                  <SkeletonBlock className="h-10 w-full rounded-lg" />
                ) : user ? (
                  <div className="flex items-center justify-between gap-3 px-3 py-1">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-slate-900">
                        {user.name}
                      </div>
                      <div className="truncate text-xs text-slate-500">{user.email}</div>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="skd-tap inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Keluar
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/auth"
                      onClick={() => setMobileOpen(false)}
                      className="skd-tap flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700"
                    >
                      <LogIn className="h-4 w-4" />
                      Masuk
                    </Link>
                    <Link
                      to="/auth?tab=register"
                      onClick={() => setMobileOpen(false)}
                      className="skd-tap flex items-center justify-center gap-1.5 rounded-lg bg-[#EA580C] px-3 py-2.5 text-sm font-semibold text-white"
                    >
                      <UserPlus className="h-4 w-4" />
                      Daftar
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll progress line physically anchored to the bottom edge of Navbar on '/' */}
      {isLandingPage && <NavbarScrollProgress />}
    </header>
    {/* Matching flow spacer so content never sits underneath fixed 64px Navbar */}
    <div aria-hidden="true" className="h-16 w-full shrink-0" />
    </>
  );
}
