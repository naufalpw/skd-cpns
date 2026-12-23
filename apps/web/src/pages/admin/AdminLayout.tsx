import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Database,
  FileSpreadsheet,
  LayoutDashboard,
  MessageSquareWarning,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { PageTransition, SkeletonBlock, SlidingPill } from '../../components/ui/MotionPrimitives';
import { useAuth } from '../../context/AuthContext';

export function AdminLayout() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-3.5 py-5 sm:px-6 sm:py-6 lg:px-8">
        <div className="grid gap-5 sm:gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <SkeletonBlock className="h-56 w-full rounded-2xl" />
          </aside>
          <section className="space-y-4 lg:col-span-9">
            <SkeletonBlock className="h-10 w-52 rounded-xl" />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonBlock key={i} className="h-24 w-full rounded-2xl" />
              ))}
            </div>
            <SkeletonBlock className="h-56 w-full rounded-2xl" />
          </section>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-2xl border border-amber-200 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-600" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">Khusus Admin</h1>
          <p className="mt-2 text-sm text-slate-600">
            Masuk dengan akun admin untuk mengakses halaman ini.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/auth?next=%2Fadmin"
              className="skd-tap rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white"
            >
              Masuk Admin
            </Link>
            <Link
              to="/"
              className="skd-tap rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700"
            >
              Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const menu = [
    { to: '/admin', end: true, label: 'Ringkasan', icon: LayoutDashboard },
    { to: '/admin/questions', end: false, label: 'Bank Soal', icon: Database },
    { to: '/admin/import', end: false, label: 'Import', icon: FileSpreadsheet },
    { to: '/admin/rules', end: false, label: 'Aturan', icon: Sliders },
    { to: '/admin/reports', end: false, label: 'Laporan', icon: MessageSquareWarning },
  ];

  return (
    <div className="mx-auto max-w-7xl px-3.5 py-5 sm:px-6 sm:py-6 lg:px-8">
      <div className="grid gap-5 sm:gap-6 lg:grid-cols-12">
        <aside className="min-w-0 lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
            <div className="px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 lg:py-2">
              Admin
            </div>
            <nav className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-5 lg:flex lg:flex-col lg:gap-1">
              {menu.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `skd-tap relative isolate flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-xs font-bold sm:px-2 lg:justify-start lg:gap-2.5 lg:px-3.5 ${
                        idx === 0 ? 'col-span-2 sm:col-span-1' : ''
                      } ${
                        isActive
                          ? 'text-white'
                          : 'bg-slate-50/70 text-slate-700 hover:bg-slate-100 lg:bg-transparent'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <SlidingPill
                            layoutId="admin-nav-pill"
                            className="absolute inset-0 z-0 rounded-xl bg-indigo-700 shadow-xs"
                          />
                        )}
                        <Icon className="relative z-10 h-4 w-4 shrink-0" />
                        <span className="relative z-10">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </aside>

        <section className="min-w-0 lg:col-span-9">
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </section>
      </div>
    </div>
  );
}
