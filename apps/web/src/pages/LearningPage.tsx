import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Briefcase,
  CheckCircle2,
  CheckSquare,
  Cloud,
  CloudOff,
  ExternalLink,
  RotateCcw,
  ShieldAlert,
  Square,
  XCircle,
} from 'lucide-react';
import { isSafeExternalHttpUrl, type CanonicalLabel } from '@skd/shared';
import { apiFetch } from '../api/client';
import type { StudyProgressResponse, TaxonomyResponse } from '../api/types';
import { AnimatedModal } from '../components/ui/MotionPrimitives';
import { RichContent } from '../components/ui/RichContent';
import { useAuth } from '../context/AuthContext';
import { SKD_EXTRA_SUBMATERIAL_QUIZZES } from '../data/skd-submaterial-quizzes';
import { SKD_STUDY_MODULES, type StudyExampleItem } from '../data/study-modules-skd';
import { SKB_AGENCIES } from '../data/study-modules-skb';
import { usePracticeProgress } from '../hooks/usePracticeProgress';
import { SkbMiniQuizSection, StudyHubPage } from './StudyHubPage';

const LOCAL_CHECKLIST_KEY = 'skd_study_progress_v1';

function readLocalChecklist(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_CHECKLIST_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeLocalChecklist(keys: string[]): void {
  try {
    localStorage.setItem(LOCAL_CHECKLIST_KEY, JSON.stringify(keys));
  } catch {
    // Ignore blocked storage
  }
}

export function LearningPage() {
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Preserve 100% compatibility with legacy StudyHub URLs (?tab=..., ?topic=..., ?section=...)
  const isLegacyRoute =
    [...params.keys()].some(
      (key) => !['learn', 'category', 'agency', 'position', 'module', 'quiz'].includes(key),
    ) ||
    (!params.has('learn') && params.toString() !== '');

  if (isLegacyRoute) {
    return <StudyHubPage />;
  }

  const [localKeys, setLocalKeys] = useState<string[]>(() => readLocalChecklist());

  const { data: serverChecklist } = useQuery({
    queryKey: ['me', 'study-progress'],
    queryFn: () => apiFetch<StudyProgressResponse>('/api/v1/me/study-progress'),
    enabled: Boolean(user),
    staleTime: 60_000,
  });

  const completedSet = useMemo(() => {
    const set = new Set<string>(localKeys);
    for (const k of serverChecklist?.completedKeys ?? []) set.add(k);
    return set;
  }, [localKeys, serverChecklist]);

  const toggleChecklistMutation = useMutation({
    mutationFn: ({ itemKey, completed }: { itemKey: string; completed: boolean }) =>
      apiFetch<StudyProgressResponse>('/api/v1/me/study-progress', {
        method: 'PUT',
        json: { itemKey, completed },
      }),
    onSuccess: (res) => {
      writeLocalChecklist(res.completedKeys);
      setLocalKeys(res.completedKeys);
      queryClient.setQueryData(['me', 'study-progress'], res);
    },
  });

  const toggleChecklistItem = (itemKey: string) => {
    const nextCompleted = !completedSet.has(itemKey);
    const nextSet = new Set(completedSet);
    if (nextCompleted) nextSet.add(itemKey);
    else nextSet.delete(itemKey);
    const nextArr = Array.from(nextSet);
    setLocalKeys(nextArr);
    writeLocalChecklist(nextArr);
    if (user) {
      toggleChecklistMutation.mutate({ itemKey, completed: nextCompleted });
    }
  };

  const track = params.get('learn');
  const agency = SKB_AGENCIES.find((item) => item.id === params.get('agency'));
  const position = agency?.positions.find((item) => item.id === params.get('position'));
  const category = params.get('category');
  const skdModules = SKD_STUDY_MODULES.filter((item) => item.category === category);
  const skdModule = skdModules.find((item) => item.id === params.get('module'));
  const skbModule = position?.modules.find((item) => item.id === params.get('module'));

  const change = (values: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(values).forEach(([key, value]) => {
      if (value === null) next.delete(key);
      else next.set(key, value);
    });
    setParams(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const cardClass =
    'skd-tap flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-indigo-400 hover:bg-indigo-50/30 sm:p-5';
  const backLinkClass =
    'inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:underline';

  return (
    <main className="mx-auto max-w-4xl space-y-5 px-3.5 py-6 sm:px-6 sm:py-8">
      {/* Step 0: Choose Track (SKD vs SKB) */}
      {!track && (
        <>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Materi Belajar</h1>
            <p className="mt-1 text-sm text-slate-600">
              Pelajari ringkasan bertahap dari materi, submateri, pembahasan, lalu kuis submateri.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <button type="button" className={cardClass} onClick={() => change({ learn: 'skd' })}>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                  <BookOpen className="h-3.5 w-3.5" />
                  SKD
                </div>
                <div className="text-base font-extrabold text-slate-900">Materi SKD CPNS</div>
                <p className="text-xs text-slate-600">
                  TWK (Wawasan Kebangsaan), TIU (Intelegensia Umum), dan TKP (Karakteristik Pribadi) · 14 submateri + 42 soal kuis.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-slate-400" />
            </button>

            <button type="button" className={cardClass} onClick={() => change({ learn: 'skb' })}>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 rounded-md bg-sky-50 px-2 py-0.5 text-xs font-bold text-sky-800">
                  <Briefcase className="h-3.5 w-3.5" />
                  SKB
                </div>
                <div className="text-base font-extrabold text-slate-900">Materi SKB CPNS</div>
                <p className="text-xs text-slate-600">
                  Kompetensi jabatan Kemenkum (Pranata Komputer) dan Kemenkop (APK APBN) beserta rujukan sumber.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-slate-400" />
            </button>
          </div>
        </>
      )}

      {/* ==================== SKD FLOW ==================== */}
      {track === 'skd' && !category && (
        <>
          <button type="button" className={backLinkClass} onClick={() => setParams({})}>
            <ArrowLeft className="h-3.5 w-3.5" />
            Semua Materi
          </button>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Pilih Kategori SKD</h1>
            <p className="mt-1 text-sm text-slate-600">
              SKD (Seleksi Kompetensi Dasar) terdiri dari tiga kelompok uji utama berikut.
            </p>
          </div>
          <div className="space-y-3">
            {(
              [
                {
                  id: 'TWK',
                  label: 'Tes Wawasan Kebangsaan',
                  desc: 'Nasionalisme, Integritas, Bela Negara, Empat Pilar, dan Bahasa Indonesia (5 submateri).',
                },
                {
                  id: 'TIU',
                  label: 'Tes Intelegensia Umum',
                  desc: 'Kemampuan Verbal, Numerik, dan Figural (3 submateri).',
                },
                {
                  id: 'TKP',
                  label: 'Tes Karakteristik Pribadi',
                  desc: 'Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme, dan Anti Radikalisme (6 submateri).',
                },
              ] as const
            ).map((cat) => {
              const mods = SKD_STUDY_MODULES.filter((m) => m.category === cat.id);
              const totalChecks = mods.reduce((acc, m) => acc + m.checklist.length, 0);
              const doneChecks = mods.reduce(
                (acc, m) => acc + m.checklist.filter((c) => completedSet.has(c.key)).length,
                0,
              );
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={cardClass}
                  onClick={() => change({ category: cat.id })}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-indigo-700 px-2 py-0.5 text-xs font-extrabold text-white">
                        {cat.id}
                      </span>
                      <span className="text-base font-extrabold text-slate-900">{cat.label}</span>
                    </div>
                    <p className="text-xs text-slate-600">{cat.desc}</p>
                    <div className="text-[11px] font-semibold text-indigo-700">
                      Progres checklist: {doneChecks}/{totalChecks} selesai
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-slate-400" />
                </button>
              );
            })}
          </div>
          <Link
            to="/materi?tab=skd"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-700"
          >
            Lihat ringkasan lengkap & strategi CAT di halaman hub →
          </Link>
        </>
      )}

      {track === 'skd' && category && !skdModule && (
        <>
          <button type="button" className={backLinkClass} onClick={() => change({ category: null })}>
            <ArrowLeft className="h-3.5 w-3.5" />
            Kategori SKD
          </button>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Submateri {category}</h1>
            <p className="mt-1 text-sm text-slate-600">
              Pilih satu submateri untuk membaca pembahasan ringkas dan mengerjakan kuis 3 soal.
            </p>
          </div>
          <div className="space-y-3">
            {skdModules.map((item, idx) => {
              const done = item.checklist.filter((c) => completedSet.has(c.key)).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={cardClass}
                  onClick={() => change({ module: item.id })}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-xs font-bold text-indigo-700">
                      Submateri {idx + 1} · {item.examQuota2026}
                    </div>
                    <div className="text-base font-extrabold text-slate-900">{item.title}</div>
                    <p className="text-xs text-slate-600">{item.tagline}</p>
                    <div className="text-[11px] font-semibold text-slate-500">
                      Checklist: {done}/{item.checklist.length} · 3 soal kuis submateri
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-slate-400" />
                </button>
              );
            })}
          </div>
        </>
      )}

      {skdModule && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              className={backLinkClass}
              onClick={() => change({ module: null })}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Daftar Submateri {skdModule.category}
            </button>
            <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-800">
              {skdModule.examQuota2026}
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{skdModule.title}</h1>
            <p className="mt-1 text-sm text-slate-600">{skdModule.tagline}</p>
          </div>

          {/* Focused Short Summary Sections */}
          <div className="space-y-4">
            {skdModule.summarySections.map((section) => (
              <section
                key={section.heading}
                className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
              >
                <h2 className="text-base font-extrabold text-slate-900">{section.heading}</h2>
                <div className="text-sm leading-relaxed text-slate-700">
                  <RichContent content={section.body} />
                </div>
              </section>
            ))}
          </div>

          {/* Study Checklist (Synced to user_study_progress) */}
          <section className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <h2 className="text-sm font-extrabold text-slate-900">Checklist Penguasaan Submateri</h2>
            <div className="space-y-2">
              {skdModule.checklist.map((item) => {
                const checked = completedSet.has(item.key);
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleChecklistItem(item.key)}
                    className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-xs transition sm:text-sm ${
                      checked
                        ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                        : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-indigo-300'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span className={checked ? 'line-through opacity-80' : ''}>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3-Question Submaterial Quiz (Synced to account + local recovery) */}
          <SkdSubmaterialQuizSection
            moduleId={skdModule.id}
            moduleTitle={skdModule.title}
            subTopicCode={skdModule.subTopicCode}
            items={[
              skdModule.guidedExample,
              ...(SKD_EXTRA_SUBMATERIAL_QUIZZES[skdModule.id] ?? []),
            ]}
          />

          {/* Bottom Back / Next Submaterial Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => change({ module: null })}
              className="skd-tap inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Daftar
            </button>

            {skdModules.indexOf(skdModule) < skdModules.length - 1 && (
              <button
                type="button"
                onClick={() =>
                  change({ module: skdModules[skdModules.indexOf(skdModule) + 1]!.id })
                }
                className="skd-tap inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-800"
              >
                Submateri Berikutnya
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </>
      )}

      {/* ==================== SKB FLOW ==================== */}
      {track === 'skb' && !agency && (
        <>
          <button type="button" className={backLinkClass} onClick={() => setParams({})}>
            <ArrowLeft className="h-3.5 w-3.5" />
            Semua Materi
          </button>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Pilih Instansi SKB</h1>
            <p className="mt-1 text-sm text-slate-600">
              SKB (Seleksi Kompetensi Bidang) menyesuaikan kompetensi jabatan pada instansi tujuan.
            </p>
          </div>
          <div className="space-y-3">
            {SKB_AGENCIES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={cardClass}
                onClick={() =>
                  change({
                    agency: item.id,
                    position: item.positions.length === 1 ? item.positions[0]!.id : null,
                  })
                }
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-base font-extrabold text-slate-900">{item.fullName}</div>
                  <p className="text-xs text-slate-600">
                    Formasi utama: {item.positions.map((p) => p.positionLabel).join(', ')}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-slate-400" />
              </button>
            ))}
          </div>
        </>
      )}

      {track === 'skb' && agency && !position && (
        <>
          <button type="button" className={backLinkClass} onClick={() => change({ agency: null })}>
            <ArrowLeft className="h-3.5 w-3.5" />
            Daftar Instansi
          </button>
          <h1 className="text-2xl font-extrabold text-slate-900">Pilih Formasi · {agency.shortName}</h1>
          <div className="space-y-3">
            {agency.positions.map((item) => (
              <button
                key={item.id}
                type="button"
                className={cardClass}
                onClick={() => change({ position: item.id })}
              >
                <div className="space-y-1">
                  <div className="text-base font-extrabold text-slate-900">{item.positionLabel}</div>
                  <p className="text-xs text-slate-600">
                    {item.modules.length} submateri kompetensi jabatan · {item.miniQuiz.length} soal latihan orisinal
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-slate-400" />
              </button>
            ))}
          </div>
        </>
      )}

      {track === 'skb' && agency && position && !skbModule && (
        <>
          <button
            type="button"
            className={backLinkClass}
            onClick={() =>
              change(
                agency.positions.length > 1
                  ? { position: null }
                  : { agency: null, position: null },
              )
            }
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {agency.positions.length > 1 ? 'Daftar Formasi' : 'Daftar Instansi'}
          </button>

          <div>
            <div className="text-xs font-bold text-indigo-700">{agency.fullName}</div>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">{position.positionLabel}</h1>
            <p className="mt-1 text-sm text-slate-600">
              Seluruh kelompok submateri berikut adalah bagian dari satu kompetensi jabatan utuh.
            </p>
          </div>

          {/* Collapsible Source & Historical Status Banner */}
          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 text-xs text-amber-950">
            <div className="flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{position.mandatoryStatusBanner}</p>
                <details className="mt-2">
                  <summary className="cursor-pointer font-bold text-indigo-800 hover:underline">
                    Lihat sumber & status acuan ({position.sources.length}) · diperiksa {position.asOf}
                  </summary>
                  <ul className="mt-2 space-y-1.5 border-t border-amber-200/70 pt-2">
                    {position.sources.map((src) => (
                      <li key={src.id} className="flex flex-wrap items-center gap-x-2">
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
                          <span>{src.title}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </details>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {position.modules.map((item, idx) => {
              const qCount = position.miniQuiz.filter((q) => q.moduleId === item.id).length;
              const doneChecks = item.checklist.filter((c) => completedSet.has(c.key)).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={cardClass}
                  onClick={() => change({ module: item.id })}
                >
                  <div className="min-w-0 space-y-1">
                    {item.syllabusGroup && (
                      <div className="text-[11px] font-bold text-indigo-700">
                        Submateri {idx + 1} · {item.syllabusGroup}
                      </div>
                    )}
                    <div className="text-base font-extrabold text-slate-900">{item.title}</div>
                    <div className="text-xs text-slate-500">
                      Checklist: {doneChecks}/{item.checklist.length} · {qCount} soal kuis submateri
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-slate-400" />
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <span className="text-slate-600">
              Ingin melihat statistik kesiapan lengkap atau materi pengayaan instansi (opsional)?
            </span>
            <Link
              className="font-bold text-indigo-700 hover:underline"
              to={`/materi?tab=skb&agency=${encodeURIComponent(agency.id)}&position=${encodeURIComponent(position.id)}`}
            >
              Buka tampilan lengkap & pengayaan →
            </Link>
          </div>
        </>
      )}

      {track === 'skb' && agency && position && skbModule && (
        <>
          <button
            type="button"
            className={backLinkClass}
            onClick={() => change({ module: null, quiz: null })}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Daftar Submateri {position.positionLabel}
          </button>

          <div>
            {skbModule.syllabusGroup && (
              <div className="text-xs font-bold text-indigo-700">{skbModule.syllabusGroup}</div>
            )}
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">{skbModule.title}</h1>
          </div>

          <div className="space-y-4">
            {skbModule.summarySections.map((section) => (
              <section
                key={section.heading}
                className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
              >
                <h2 className="text-base font-extrabold text-slate-900">{section.heading}</h2>
                <div className="text-sm leading-relaxed text-slate-700">
                  <RichContent content={section.body} />
                </div>
              </section>
            ))}
          </div>

          {/* Checklist */}
          <section className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <h2 className="text-sm font-extrabold text-slate-900">Checklist Submateri</h2>
            <div className="space-y-2">
              {skbModule.checklist.map((item) => {
                const checked = completedSet.has(item.key);
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleChecklistItem(item.key)}
                    className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-xs transition sm:text-sm ${
                      checked
                        ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                        : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-indigo-300'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span className={checked ? 'line-through opacity-80' : ''}>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Submaterial Quiz After Explanation */}
          {position.miniQuiz.some((item) => item.moduleId === skbModule.id) && (
            <section className="space-y-3">
              {params.has('quiz') ? (
                <SkbMiniQuizSection
                  quizId={`${position.id}-${skbModule.id}`}
                  scopeKey={`skb:primary:${position.id}`}
                  title={`Kuis Submateri · ${skbModule.title}`}
                  subtitle="Soal khusus submateri ini. Jawaban tersimpan otomatis ke progres latihan Anda."
                  modules={[skbModule]}
                  questions={position.miniQuiz.filter((item) => item.moduleId === skbModule.id)}
                  moduleFilter={null}
                  onSelectModuleFilter={() => {}}
                  onJumpToModule={() => change({ quiz: null })}
                />
              ) : (
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 sm:flex-row sm:items-center sm:p-5">
                  <div>
                    <h2 className="text-base font-extrabold text-indigo-950">
                      Coba Kuis Submateri Ini
                    </h2>
                    <p className="mt-0.5 text-xs text-indigo-900/80">
                      {position.miniQuiz.filter((item) => item.moduleId === skbModule.id).length}{' '}
                      soal latihan orisinal lengkap dengan pembahasan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => change({ quiz: '1' })}
                    className="skd-tap inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-800"
                  >
                    <BookOpenCheck className="h-4 w-4" />
                    Mulai Kuis Submateri
                  </button>
                </div>
              )}
            </section>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => change({ module: null, quiz: null })}
              className="skd-tap inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Daftar
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/drill?tab=skb&agency=${encodeURIComponent(agency.id)}&position=${encodeURIComponent(position.id)}&module=${encodeURIComponent(skbModule.id)}`}
                className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100"
              >
                Latihan Tambahan
              </Link>
              {position.modules.indexOf(skbModule) < position.modules.length - 1 && (
                <button
                  type="button"
                  onClick={() =>
                    change({
                      module: position.modules[position.modules.indexOf(skbModule) + 1]!.id,
                      quiz: null,
                    })
                  }
                  className="skd-tap inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-800"
                >
                  Submateri Berikutnya
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </main>
  );
}

function SkdPracticeLink({ code }: { code: string }) {
  const { data } = useQuery({
    queryKey: ['taxonomy'],
    queryFn: () => apiFetch<TaxonomyResponse>('/api/v1/taxonomy'),
  });
  const topic = data?.subTopics.find((item) => item.code === code && item.publishedCount > 0);
  if (!topic) return null;
  return (
    <Link
      className="skd-tap inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
      to={`/drill?subTopicId=${encodeURIComponent(topic.id)}`}
    >
      <BookOpenCheck className="h-3.5 w-3.5" />
      Latihan Soal Bank SKD untuk Materi Ini ({topic.publishedCount} soal)
      <ArrowRight className="h-3.5 w-3.5" />
    </Link>
  );
}

function SkdSubmaterialQuizSection({
  moduleId,
  moduleTitle,
  subTopicCode,
  items,
}: {
  moduleId: string;
  moduleTitle: string;
  subTopicCode: string;
  items: StudyExampleItem[];
}) {
  const { user } = useAuth();
  const scopeKey = `skd:quiz:${moduleId}`;
  const itemKeys = useMemo(() => items.map((_, i) => `q${i + 1}`), [items]);
  const { answers, setAnswer, resetAnswers, syncStatus, syncError } = usePracticeProgress(
    scopeKey,
    itemKeys,
  );
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const answeredCount = itemKeys.filter((k) => typeof answers[k] === 'string').length;
  const correctCount = itemKeys.filter((k, idx) => answers[k] === items[idx]?.bestLabel).length;

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await resetAnswers();
      setResetOpen(false);
    } finally {
      setResetting(false);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 sm:p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-extrabold text-indigo-950">
            Kuis Submateri · {moduleTitle} ({items.length} Soal)
          </h2>
          <p className="mt-0.5 text-xs text-indigo-900/80">
            Pilih jawaban untuk melihat kunci dan pembahasan runtut.
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            {user ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-emerald-800 ring-1 ring-emerald-200">
                {syncStatus === 'error' ? (
                  <CloudOff className="h-3 w-3 text-rose-600" />
                ) : (
                  <Cloud className="h-3 w-3 text-emerald-600" />
                )}
                {syncStatus === 'saving'
                  ? 'Menyimpan ke akun...'
                  : syncStatus === 'error'
                    ? 'Sinkronisasi tertunda'
                    : 'Tersinkron ke akun'}
              </span>
            ) : (
              <span className="rounded-md bg-white px-2 py-0.5 text-slate-600 ring-1 ring-slate-200">
                Tersimpan di browser ini
              </span>
            )}
            {syncError && <span className="text-rose-700">{syncError}</span>}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="rounded-xl bg-white px-3 py-1.5 text-center ring-1 ring-indigo-200">
            <div className="font-mono-timer text-sm font-extrabold text-indigo-800">
              {correctCount}/{items.length}
            </div>
            <div className="text-[10px] font-semibold text-slate-500">Benar</div>
          </div>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="skd-tap inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ulang Kuis
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {items.map((example, idx) => {
          const qKey = `q${idx + 1}`;
          const picked = typeof answers[qKey] === 'string' ? (answers[qKey] as CanonicalLabel) : null;
          const isCorrect = picked === example.bestLabel;

          return (
            <article
              key={qKey}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-extrabold text-white">
                  Soal {idx + 1} dari {items.length}
                </span>
                {picked && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      isCorrect
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Tepat
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" /> Belum Tepat
                      </>
                    )}
                  </span>
                )}
              </div>

              <div className="text-sm leading-relaxed text-slate-900">
                <RichContent content={example.question} />
              </div>

              <div className="space-y-2">
                {example.options.map((opt) => {
                  const isSelected = picked === opt.label;
                  const isBest = opt.label === example.bestLabel;
                  let cls =
                    'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40';
                  if (picked && isBest) {
                    cls = 'border-emerald-400 bg-emerald-100/80 font-semibold text-emerald-950';
                  } else if (picked && isSelected && !isBest) {
                    cls = 'border-rose-300 bg-rose-100/80 text-rose-950';
                  }

                  return (
                    <button
                      key={opt.label}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setAnswer(qKey, opt.label)}
                      className={`skd-tap flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs transition sm:text-sm ${cls}`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-extrabold ${
                          picked && isBest
                            ? 'bg-emerald-600 text-white'
                            : picked && isSelected
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {opt.label}
                      </span>
                      <span className="min-w-0 flex-1 pt-0.5">
                        <RichContent content={opt.text} inline />
                      </span>
                    </button>
                  );
                })}
              </div>

              {picked && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5 text-xs leading-relaxed text-slate-800 sm:text-[13px]">
                  <div className="font-bold text-indigo-950">
                    Pembahasan · Jawaban : {example.bestLabel}
                  </div>
                  <div className="mt-1">
                    <RichContent content={example.explanation} />
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="pt-1">
        <SkdPracticeLink code={subTopicCode} />
      </div>

      <AnimatedModal
        open={resetOpen}
        onClose={() => !resetting && setResetOpen(false)}
        ariaLabel="Konfirmasi ulang kuis submateri"
        panelClassName="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <h3 className="text-base font-extrabold text-slate-900">Ulang Kuis Submateri?</h3>
        <p className="mt-2 text-sm text-slate-600">
          Jawaban Anda pada kuis <strong>{moduleTitle}</strong> akan dihapus agar Anda bisa mencoba lagi dari awal.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            disabled={resetting}
            onClick={() => setResetOpen(false)}
            className="skd-tap rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={resetting}
            onClick={() => void handleConfirmReset()}
            className="skd-tap rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {resetting ? 'Mereset...' : 'Ya, Reset Kuis'}
          </button>
        </div>
      </AnimatedModal>
    </section>
  );
}
