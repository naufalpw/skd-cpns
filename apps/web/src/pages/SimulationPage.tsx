import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  ExternalLink,
  History,
  Info,
  Layers,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import { isSafeExternalHttpUrl, type SkbAgencyId } from '@skd/shared';
import { apiFetch, getFriendlyErrorMessage } from '../api/client';
import type { SkbPackagesResponse, TryoutPackagesResponse } from '../api/types';
import { CustomSelect } from '../components/ui/CustomSelect';
import { SkeletonBlock, SlidingPill } from '../components/ui/MotionPrimitives';
import { QueryErrorBanner } from '../components/ui/QueryErrorBanner';
import { useAuth } from '../context/AuthContext';

const LEGACY_SKB_SESSION_KEY = 'skb-simulation-v1';

interface LegacySkbAttempt {
  agency: SkbAgencyId;
  position: string;
  deadline?: number;
  answers: Record<string, number>;
  doubtful?: string[];
  index?: number;
  submitted?: boolean;
}

function readLegacySkbAttempt(): LegacySkbAttempt | null {
  try {
    const raw = sessionStorage.getItem(LEGACY_SKB_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LegacySkbAttempt>;
    if (
      (parsed.agency === 'kemenkum' || parsed.agency === 'koperasi') &&
      typeof parsed.position === 'string' &&
      parsed.position.length > 0 &&
      parsed.answers &&
      typeof parsed.answers === 'object'
    ) {
      return {
        agency: parsed.agency,
        position: parsed.position,
        deadline: typeof parsed.deadline === 'number' ? parsed.deadline : undefined,
        answers: parsed.answers,
        doubtful: Array.isArray(parsed.doubtful) ? parsed.doubtful : [],
        index: typeof parsed.index === 'number' ? parsed.index : 0,
        submitted: Boolean(parsed.submitted),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function formatRemainingShort(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}d`;
}

export function SimulationPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const activeType = searchParams.get('type') === 'skb' ? 'skb' : 'skd';
  const [legacyAttempt, setLegacyAttempt] = useState<LegacySkbAttempt | null>(() =>
    readLegacySkbAttempt(),
  );
  const [startError, setStartError] = useState<string | null>(null);
  const [startingCode, setStartingCode] = useState<string | null>(null);

  const setTab = (nextType: 'skd' | 'skb') => {
    const next = new URLSearchParams(searchParams);
    if (nextType === 'skd') {
      next.delete('type');
    } else {
      next.set('type', 'skb');
    }
    setSearchParams(next, { replace: true });
    setStartError(null);
  };

  // Fetch SKD structured tryout packages (TO 1..10)
  const {
    data: skdData,
    isLoading: loadingSkd,
    error: skdError,
    refetch: refetchSkd,
    isFetching: fetchingSkd,
  } = useQuery({
    queryKey: ['tryout-packages', user?.id ?? 'guest'],
    queryFn: () => apiFetch<TryoutPackagesResponse>('/api/v1/tryout-packages'),
  });

  // Fetch SKB agencies, positions, and packages (TO 1..3 per position)
  const {
    data: skbData,
    isLoading: loadingSkb,
    error: skbError,
    refetch: refetchSkb,
    isFetching: fetchingSkb,
  } = useQuery({
    queryKey: ['skb-packages', user?.id ?? 'guest'],
    queryFn: () => apiFetch<SkbPackagesResponse>('/api/v1/skb/packages'),
  });

  const agencies = skbData?.agencies ?? [];
  const requestedAgency = searchParams.get('agency');
  const selectedAgency = useMemo(
    () => agencies.find((a) => a.id === requestedAgency) ?? agencies[0] ?? null,
    [agencies, requestedAgency],
  );
  const requestedPosition = searchParams.get('position');
  const selectedPosition = useMemo(
    () =>
      selectedAgency?.positions.find((p) => p.id === requestedPosition) ??
      selectedAgency?.positions[0] ??
      null,
    [selectedAgency, requestedPosition],
  );

  useEffect(() => {
    setLegacyAttempt(readLegacySkbAttempt());
  }, [activeType, user?.id]);

  const startSkbMutation = useMutation({
    mutationFn: (payload: { agencyId: SkbAgencyId; positionId: string; packageCode: string }) => {
      setStartError(null);
      setStartingCode(payload.packageCode);
      return apiFetch<{ sessionId: string }>('/api/v1/skb/sessions', {
        method: 'POST',
        json: payload,
      });
    },
    onSuccess: (res) => {
      setStartingCode(null);
      void queryClient.invalidateQueries({ queryKey: ['skb-packages'] });
      void queryClient.invalidateQueries({ queryKey: ['me', 'skb-sessions'] });
      navigate(`/simulasi/skb/${res.sessionId}`);
    },
    onError: (err) => {
      setStartingCode(null);
      setStartError(getFriendlyErrorMessage(err, 'Gagal memulai simulasi SKB. Silakan coba lagi.'));
    },
  });

  const importLegacyMutation = useMutation({
    mutationFn: (attempt: LegacySkbAttempt) =>
      apiFetch<{ sessionId: string; redirectTo: string }>('/api/v1/skb/sessions/import-legacy', {
        method: 'POST',
        json: {
          agencyId: attempt.agency,
          positionId: attempt.position,
          answers: attempt.answers,
          doubtful: attempt.doubtful ?? [],
          index: attempt.index ?? 0,
          deadline: attempt.deadline,
          submitted: Boolean(attempt.submitted),
        },
      }),
    onSuccess: (res) => {
      try {
        sessionStorage.removeItem(LEGACY_SKB_SESSION_KEY);
      } catch {
        // Ignore blocked storage
      }
      setLegacyAttempt(null);
      void queryClient.invalidateQueries({ queryKey: ['skb-packages'] });
      void queryClient.invalidateQueries({ queryKey: ['me', 'skb-sessions'] });
      navigate(res.redirectTo);
    },
    onError: (err) => {
      setStartError(
        getFriendlyErrorMessage(err, 'Gagal memindahkan sesi SKB lama ke akun Anda.'),
      );
    },
  });

  const dismissLegacyAttempt = () => {
    try {
      sessionStorage.removeItem(LEGACY_SKB_SESSION_KEY);
    } catch {
      // Ignore blocked storage
    }
    setLegacyAttempt(null);
  };

  const updateSkbSelection = (values: { agency?: string; position?: string | null }) => {
    const next = new URLSearchParams(searchParams);
    next.set('type', 'skb');
    if (values.agency !== undefined) next.set('agency', values.agency);
    if (values.position === null) next.delete('position');
    else if (values.position !== undefined) next.set('position', values.position);
    setSearchParams(next, { replace: true });
    setStartError(null);
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header & Track Switcher */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Simulasi Ujian</h1>
          <p className="mt-1 text-sm text-slate-600">
            Pilih paket tryout bertimer untuk SKD (Seleksi Kompetensi Dasar) atau SKB (Seleksi Kompetensi Bidang).
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Pilih jenis simulasi"
          className="grid w-full grid-cols-2 rounded-xl bg-slate-100 p-1 sm:w-72"
        >
          {(
            [
              { id: 'skd', label: 'Simulasi SKD' },
              { id: 'skb', label: 'Simulasi SKB' },
            ] as const
          ).map((tab) => {
            const active = activeType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(tab.id)}
                className={`skd-tap relative isolate rounded-lg px-4 py-2.5 text-sm font-bold transition ${
                  active ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {active && (
                  <SlidingPill
                    layoutId="simulasi-type-pill"
                    className="absolute inset-0 z-0 rounded-lg bg-white shadow-xs"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== TAB 1: SIMULASI SKD ==================== */}
      {activeType === 'skd' && (
        <div className="space-y-6">
          {/* Quick Tryout Banner (No Login Required) */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-sky-50/70 p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
            <div className="min-w-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                <Zap className="h-3.5 w-3.5" />
                Tanpa Akun · Mulai &lt; 30 Detik
              </div>
              <h2 className="text-lg font-extrabold text-slate-900">Simulasi Singkat SKD</h2>
              <p className="text-sm text-slate-600">
                15 soal acak (TWK, TIU, TKP) · 15 menit. Cocok untuk mencoba tampilan CAT langsung tanpa daftar.
              </p>
            </div>
            <Link
              to="/briefing/mini_tryout"
              className="skd-tap inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-800"
            >
              Mulai Simulasi Singkat
              <ArrowRight className="h-4 w-4" />
            </Link>
          </section>

          {/* Structured SKD Full Tryout Packages (TO 1..10) */}
          <section className="space-y-4">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Paket Tryout SKD Penuh ({skdData?.editionLabel ?? 'CPNS 2026'})
                </h2>
                <p className="text-xs text-slate-600 sm:text-sm">
                  10 paket terpisah dengan 110 soal unik per paket (TWK 30 · TIU 35 · TKP 45 · 100 menit).
                </p>
              </div>
              {!user && (
                <Link
                  to="/auth?next=%2Fsimulasi"
                  className="inline-flex items-center gap-1.5 self-start rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Perlu masuk akun untuk mengerjakan
                </Link>
              )}
            </div>

            {skdError && !skdData && (
              <QueryErrorBanner
                error={skdError}
                title="Gagal memuat daftar Paket Tryout SKD"
                onRetry={() => void refetchSkd()}
                retrying={fetchingSkd}
              />
            )}

            {loadingSkd && !skdData ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonBlock key={i} className="h-52 w-full rounded-2xl" />
                ))}
              </div>
            ) : skdData && skdData.packages.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  Daftar paket tryout belum tersedia. Anda tetap dapat memulai simulasi penuh standar.
                </p>
                <Link
                  to="/briefing/full_cat"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white"
                >
                  Buka Simulasi Penuh
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(skdData?.packages ?? []).map((pkg) => {
                  const prog = pkg.userProgress;
                  const hasActive = Boolean(prog?.activeSessionId);
                  const hasCompleted = Boolean(prog && prog.attemptCount > 0);
                  const passed = prog?.passedBest === true;

                  return (
                    <article
                      key={pkg.id}
                      className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition hover:border-indigo-300 ${
                        hasActive ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-extrabold text-white">
                            <Layers className="h-3.5 w-3.5" />
                            {pkg.title}
                          </span>

                          {hasActive ? (
                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                              Sedang Berjalan
                            </span>
                          ) : hasCompleted ? (
                            passed ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                                <CheckCircle2 className="h-3 w-3" />
                                Lulus
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200">
                                <XCircle className="h-3 w-3" />
                                Belum Lulus
                              </span>
                            )
                          ) : (
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                              Belum Dikerjakan
                            </span>
                          )}
                        </div>

                        <p className="mt-3 text-xs leading-relaxed text-slate-600">
                          {pkg.description ?? 'Paket simulasi SKD penuh 110 soal.'}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-700">
                          <span className="rounded-md bg-slate-100 px-2 py-1">
                            {pkg.totalQuestions} soal
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-1">
                            {pkg.durationMinutes} menit
                          </span>
                          <span className="rounded-md bg-indigo-50 px-2 py-1 text-indigo-800">
                            TWK {pkg.composition.TWK.count} · TIU {pkg.composition.TIU.count} · TKP{' '}
                            {pkg.composition.TKP.count}
                          </span>
                        </div>

                        {hasCompleted && prog && (
                          <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                            <span className="inline-flex items-center gap-1 text-slate-600">
                              <Award className="h-3.5 w-3.5 text-amber-600" />
                              Skor terbaik:{' '}
                              <strong className="font-mono-timer text-slate-900">
                                {prog.bestScore ?? 0}
                              </strong>
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {prog.attemptCount}× selesai
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                        {!user ? (
                          <Link
                            to={`/auth?next=${encodeURIComponent(`/briefing/full_cat?package=${pkg.id}`)}`}
                            className="skd-tap inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-800"
                          >
                            <Lock className="h-3.5 w-3.5" />
                            Masuk untuk Mulai
                          </Link>
                        ) : hasActive && prog?.activeSessionId ? (
                          <Link
                            to={`/exam/${prog.activeSessionId}`}
                            className="skd-tap inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            Lanjutkan Simulasi
                          </Link>
                        ) : (
                          <>
                            <Link
                              to={`/briefing/full_cat?package=${encodeURIComponent(pkg.id)}`}
                              className="skd-tap inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-800"
                            >
                              {hasCompleted ? (
                                <>
                                  <RotateCcw className="h-3.5 w-3.5" />
                                  Ulangi
                                </>
                              ) : (
                                <>
                                  <Play className="h-3.5 w-3.5 fill-current" />
                                  Mulai Tryout
                                </>
                              )}
                            </Link>
                            {prog?.lastSessionId && (
                              <Link
                                to={`/exam/${prog.lastSessionId}/result`}
                                className="skd-tap inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                Hasil
                              </Link>
                            )}
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== TAB 2: SIMULASI SKB ==================== */}
      {activeType === 'skb' && (
        <div className="space-y-5">
          {/* Active SKB Server Sessions Banner */}
          {user && (skbData?.activeSessions.length ?? 0) > 0 && (
            <section className="space-y-2.5 rounded-2xl border border-amber-300 bg-amber-50/80 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
                <Clock className="h-4 w-4 text-amber-700" />
                Sesi Simulasi SKB Sedang Berjalan
              </div>
              <div className="space-y-2">
                {skbData!.activeSessions.map((act) => (
                  <div
                    key={act.sessionId}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-white p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900">
                        {act.packageTitle} · {act.positionLabel}
                      </div>
                      <div className="text-xs text-slate-600">
                        {act.agencyName} · Sisa waktu ±{formatRemainingShort(act.remainingSeconds)}
                      </div>
                    </div>
                    <Link
                      to={`/simulasi/skb/${act.sessionId}`}
                      className="skd-tap inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Lanjutkan Simulasi
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Legacy Browser sessionStorage Recovery Banner */}
          {legacyAttempt && (
            <section className="rounded-2xl border border-sky-200 bg-sky-50/80 p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="min-w-0 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-sky-950">
                    <History className="h-4 w-4 text-sky-700" />
                    Ditemukan Sesi SKB Lokal Sebelumnya
                  </div>
                  <p className="text-xs text-sky-900">
                    Ada {Object.keys(legacyAttempt.answers).length} jawaban tersimpan di browser ini dari versi sebelumnya. Pindahkan ke akun server agar pekerjaan Anda tidak hilang.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {user ? (
                    <button
                      type="button"
                      disabled={importLegacyMutation.isPending}
                      onClick={() => importLegacyMutation.mutate(legacyAttempt)}
                      className="skd-tap inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-60"
                    >
                      {importLegacyMutation.isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ArrowRight className="h-3.5 w-3.5" />
                      )}
                      Pindahkan ke Akun
                    </button>
                  ) : (
                    <Link
                      to="/auth?next=%2Fsimulasi%3Ftype%3Dskb"
                      className="skd-tap inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-800"
                    >
                      Masuk untuk Memulihkan
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={dismissLegacyAttempt}
                    className="rounded-xl border border-sky-300 bg-white px-3 py-2 text-xs font-semibold text-sky-900 hover:bg-sky-100"
                  >
                    Abaikan
                  </button>
                </div>
              </div>
            </section>
          )}

          {skbError && !skbData && (
            <QueryErrorBanner
              error={skbError}
              title="Gagal memuat daftar paket Simulasi SKB"
              onRetry={() => void refetchSkb()}
              retrying={fetchingSkb}
            />
          )}

          {loadingSkb && !skbData ? (
            <div className="space-y-4">
              <SkeletonBlock className="h-36 w-full rounded-2xl" />
              <div className="grid gap-4 md:grid-cols-3">
                <SkeletonBlock className="h-56 w-full rounded-2xl" />
                <SkeletonBlock className="h-56 w-full rounded-2xl" />
                <SkeletonBlock className="h-56 w-full rounded-2xl" />
              </div>
            </div>
          ) : selectedAgency && selectedPosition ? (
            <>
              {/* Agency & Position Selector Card */}
              <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Pilih Instansi & Formasi SKB
                    </h2>
                    <p className="text-xs text-slate-600">
                      Seluruh kelompok materi dalam satu formasi digabung dalam satu ujian simulasi bertimer server.
                    </p>
                  </div>
                  {!user && (
                    <Link
                      to="/auth?next=%2Fsimulasi%3Ftype%3Dskb"
                      className="inline-flex items-center gap-1.5 self-start rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Perlu masuk akun untuk memulai
                    </Link>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                      Instansi
                    </label>
                    <CustomSelect
                      value={selectedAgency.id}
                      onChange={(val) => updateSkbSelection({ agency: val, position: null })}
                      options={agencies.map((a) => ({ value: a.id, label: a.fullName }))}
                      ariaLabel="Pilih instansi SKB"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                      Formasi Jabatan
                    </label>
                    <CustomSelect
                      value={selectedPosition.id}
                      onChange={(val) => updateSkbSelection({ position: val })}
                      options={selectedAgency.positions.map((p) => ({
                        value: p.id,
                        label: p.positionLabel,
                      }))}
                      ariaLabel="Pilih formasi jabatan SKB"
                    />
                  </div>
                </div>

                {/* Compact Source & Status Acuan */}
                <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-3.5 text-xs text-amber-950">
                  <div className="flex items-start gap-2">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold leading-relaxed">
                        {selectedPosition.mandatoryStatusBanner}
                      </p>
                      <p className="mt-1 text-[11px] text-amber-900/90">
                        {skbData?.durationNote} Diperiksa per {selectedPosition.asOf}.
                      </p>
                      <details className="mt-2">
                        <summary className="cursor-pointer font-bold text-indigo-800 hover:underline">
                          Lihat rincian sumber & status acuan ({selectedPosition.sources.length})
                        </summary>
                        <ul className="mt-2 space-y-1.5 border-t border-amber-200/70 pt-2">
                          {selectedPosition.sources.map((src) => (
                            <li key={src.id} className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-700 ring-1 ring-amber-200">
                                {src.verificationStatus === 'verified'
                                  ? 'Terverifikasi'
                                  : src.verificationStatus === 'historical'
                                    ? 'Acuan Historis'
                                    : 'Perlu Verifikasi'}
                              </span>
                              {isSafeExternalHttpUrl(src.url) ? (
                                <a
                                  href={src.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-indigo-800 hover:underline"
                                >
                                  {src.title}
                                  <ExternalLink className="h-3 w-3 shrink-0" />
                                </a>
                              ) : (
                                <span className="font-semibold">{src.title}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </details>
                    </div>
                  </div>
                </div>

                {startError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{startError}</span>
                  </div>
                )}
              </section>

              {/* SKB Tryout Package Cards (TO 1, TO 2, TO 3) */}
              {selectedPosition.packages.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                  <Briefcase className="mx-auto h-9 w-9 text-slate-400" />
                  <h3 className="mt-3 text-base font-bold text-slate-900">
                    Soal Simulasi Belum Tersedia
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Formasi ini belum memiliki paket soal simulasi. Silakan pilih formasi lain atau pelajari materinya terlebih dahulu.
                  </p>
                  <button
                    type="button"
                    disabled
                    className="mt-4 cursor-not-allowed rounded-xl bg-slate-200 px-5 py-2.5 text-sm font-bold text-slate-500"
                  >
                    Mulai Simulasi (Belum Tersedia)
                  </button>
                </div>
              ) : (
                <section className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        Paket Tryout SKB · {selectedPosition.positionLabel}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {selectedPosition.packages.length} paket berbeda tanpa soal berulang — seluruhnya mengacu kisi-kisi jabatan.
                      </p>
                    </div>
                    <Link
                      to={`/materi?learn=skb&agency=${encodeURIComponent(selectedAgency.id)}&position=${encodeURIComponent(selectedPosition.id)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:underline"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Pelajari Materi Formasi Ini
                    </Link>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    {selectedPosition.packages.map((pkg) => {
                      const prog = pkg.userProgress;
                      const hasActive = Boolean(prog?.activeSessionId);
                      const hasCompleted = Boolean(prog && prog.attemptCount > 0);
                      const isStarting = startSkbMutation.isPending && startingCode === pkg.code;
                      const emptyPack = pkg.totalQuestions === 0;

                      return (
                        <article
                          key={pkg.code}
                          className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition hover:border-indigo-300 ${
                            hasActive ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-900 px-2.5 py-1 text-xs font-extrabold text-white">
                                <Sparkles className="h-3.5 w-3.5" />
                                {pkg.title}
                              </span>
                              {hasActive ? (
                                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                                  Berlangsung
                                </span>
                              ) : hasCompleted ? (
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                                  {prog!.attemptCount}× Selesai
                                </span>
                              ) : (
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                                  Baru
                                </span>
                              )}
                            </div>

                            <div className="mt-2.5 text-xs font-bold text-indigo-700">
                              {pkg.themeLabel}
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                              {pkg.description}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-700">
                              <span className="rounded-md bg-slate-100 px-2 py-1">
                                {pkg.totalQuestions} soal
                              </span>
                              <span className="rounded-md bg-slate-100 px-2 py-1">
                                {pkg.durationMinutes} menit
                              </span>
                              <span className="rounded-md bg-sky-50 px-2 py-1 text-sky-800">
                                Timer Server
                              </span>
                            </div>

                            {hasCompleted && prog && (
                              <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                                <span className="text-slate-600">Skor latihan terbaik</span>
                                <strong className="font-mono-timer text-slate-900">
                                  {prog.bestCorrect ?? 0}/{pkg.totalQuestions} ({prog.bestPercent ?? 0}%)
                                </strong>
                              </div>
                            )}
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                            {emptyPack ? (
                              <button
                                type="button"
                                disabled
                                className="w-full cursor-not-allowed rounded-xl bg-slate-200 px-4 py-2.5 text-xs font-bold text-slate-500"
                              >
                                Belum Ada Soal
                              </button>
                            ) : !user ? (
                              <Link
                                to={`/auth?next=${encodeURIComponent(`/simulasi?type=skb&agency=${selectedAgency.id}&position=${selectedPosition.id}`)}`}
                                className="skd-tap inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-800"
                              >
                                <Lock className="h-3.5 w-3.5" />
                                Masuk untuk Mulai
                              </Link>
                            ) : hasActive && prog?.activeSessionId ? (
                              <Link
                                to={`/simulasi/skb/${prog.activeSessionId}`}
                                className="skd-tap inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                              >
                                <Play className="h-3.5 w-3.5 fill-current" />
                                Lanjutkan Simulasi
                              </Link>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  disabled={startSkbMutation.isPending}
                                  onClick={() =>
                                    startSkbMutation.mutate({
                                      agencyId: selectedAgency.id,
                                      positionId: selectedPosition.id,
                                      packageCode: pkg.code,
                                    })
                                  }
                                  className="skd-tap inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-60"
                                >
                                  {isStarting ? (
                                    <>
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                      Menyiapkan...
                                    </>
                                  ) : hasCompleted ? (
                                    <>
                                      <RotateCcw className="h-3.5 w-3.5" />
                                      Ulangi
                                    </>
                                  ) : (
                                    <>
                                      <Play className="h-3.5 w-3.5 fill-current" />
                                      Mulai Simulasi
                                    </>
                                  )}
                                </button>
                                {prog?.lastSessionId && (
                                  <Link
                                    to={`/simulasi/skb/${prog.lastSessionId}/result`}
                                    className="skd-tap inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                  >
                                    Hasil
                                  </Link>
                                )}
                              </>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                    <span>
                      Jawaban & sisa waktu simulasi SKB disimpan di server sehingga dapat dilanjutkan setelah muat ulang atau berpindah perangkat. Hasil diberi label <strong>Skor Latihan</strong>.
                    </span>
                  </div>
                </section>
              )}
            </>
          ) : null}
        </div>
      )}
    </main>
  );
}
