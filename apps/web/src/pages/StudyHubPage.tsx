import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Clock,
  Cloud,
  CloudOff,
  Compass,
  Eye,
  EyeOff,
  Info,
  Lightbulb,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Square,
  XCircle,
} from 'lucide-react';
import type { Category } from '@skd/shared';
import { apiFetch } from '../api/client';
import type { StudyProgressResponse, TaxonomyResponse } from '../api/types';
import { EASE_OUT, SlidingPill } from '../components/ui/MotionPrimitives';
import { RichContent } from '../components/ui/RichContent';
import { useAuth } from '../context/AuthContext';
import {
  BERAKHLAK_OVERVIEW,
  CAT_STRATEGY_TIPS,
  SKD_STUDY_MODULES,
  type SkdStudyModule,
} from '../data/study-modules-skd';
import { SKB_AGENCIES, type SkbAgencyTrack, type SkbQuizQuestion } from '../data/study-modules-skb';

const LOCAL_STORAGE_KEY = 'skd_study_progress_v1';

type MainTab = 'skd' | 'skb';
type SkdFilter = 'ALL' | Category | 'TIPS';
type SkbSubMode = 'modules' | 'quiz';

function readLocalProgress(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === 'string' && x.length >= 3);
  } catch {
    return [];
  }
}

function writeLocalProgress(keys: string[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(keys));
  } catch {
    // Ignore quota errors
  }
}

function categoryBadgeClass(cat: Category): string {
  if (cat === 'TWK') return 'bg-blue-50 text-blue-700 ring-1 ring-blue-200/80';
  if (cat === 'TIU') return 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80';
  return 'bg-violet-50 text-violet-700 ring-1 ring-violet-200/80';
}

function SkdModuleCard({
  mod,
  expanded,
  onToggleExpand,
  completedSet,
  onToggleCheck,
  drillTargetUrl,
}: {
  mod: SkdStudyModule;
  expanded: boolean;
  onToggleExpand: () => void;
  completedSet: Set<string>;
  onToggleCheck: (itemKey: string) => void;
  drillTargetUrl: string;
}) {
  const [selectedExampleOpt, setSelectedExampleOpt] = useState<string | null>(null);
  const [revealExample, setRevealExample] = useState(false);

  const doneCount = mod.checklist.filter((c) => completedSet.has(c.key)).length;
  const totalCount = mod.checklist.length;
  const allDone = doneCount === totalCount && totalCount > 0;

  return (
    <article
      id={`study-mod-${mod.subTopicCode}`}
      className={`scroll-mt-20 overflow-hidden rounded-2xl border bg-white shadow-xs transition-colors ${
        expanded ? 'border-indigo-300' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={expanded}
        className="flex w-full items-start justify-between gap-3 p-4 text-left sm:items-center sm:p-5"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span
              className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold ${categoryBadgeClass(
                mod.category,
              )}`}
            >
              {mod.category}
            </span>
            <span className="text-[11px] font-medium text-slate-500">{mod.examQuota2026}</span>
            {mod.editionNote && (
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                {mod.editionNote}
              </span>
            )}
          </div>
          <h3 className="mt-1.5 break-words text-base font-extrabold text-slate-900 sm:text-lg">
            {mod.title}
          </h3>
          <p className="mt-0.5 break-words text-xs leading-relaxed text-slate-600">
            {mod.tagline}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 pt-0.5 sm:pt-0">
          <span
            className={`whitespace-nowrap rounded-full px-2.5 py-1 font-mono-timer text-[11px] font-bold ${
              allDone
                ? 'bg-emerald-100 text-emerald-800'
                : doneCount > 0
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'bg-slate-100 text-slate-600'
            }`}
          >
            {doneCount}/{totalCount}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
              expanded ? 'rotate-180 text-indigo-600' : ''
            }`}
          />
        </div>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="overflow-hidden border-t border-slate-100"
          >
            <div className="space-y-5 p-4 sm:p-6">
              {/* Summary Sections */}
              <div className="space-y-4">
                {mod.summarySections.map((sec) => (
                  <div
                    key={sec.heading}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 sm:p-4"
                  >
                    <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-800 sm:text-[13px]">
                      {sec.heading}
                    </h4>
                    <div className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-[13.5px]">
                      <RichContent content={sec.body} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Tips */}
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-3.5 sm:p-4">
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-900">
                  <Lightbulb className="h-4 w-4 shrink-0 text-amber-600" />
                  Trik Cepat & Poin Kunci
                </div>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-amber-950 sm:text-[13px]">
                  {mod.quickTips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                      <span className="min-w-0 flex-1">
                        <RichContent content={tip} inline />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interactive Checklist */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
                    Checklist Kisi-Kisi ({doneCount}/{totalCount})
                  </h4>
                  {allDone && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Tuntas
                    </span>
                  )}
                </div>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {mod.checklist.map((item) => {
                    const checked = completedSet.has(item.key);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => onToggleCheck(item.key)}
                        className={`skd-tap flex items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs sm:p-3 ${
                          checked
                            ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/30'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        ) : (
                          <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        )}
                        <span
                          className={`min-w-0 flex-1 break-words leading-snug ${
                            checked ? 'font-semibold' : ''
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Guided Example */}
              <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-indigo-900">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                    Contoh Soal Terpandu
                  </span>
                  <button
                    type="button"
                    onClick={() => setRevealExample((v) => !v)}
                    className="skd-tap inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50"
                  >
                    {revealExample ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Sembunyikan
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Lihat Pembahasan
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-2.5 text-xs font-medium leading-relaxed text-slate-900 sm:text-[13.5px]">
                  <RichContent content={mod.guidedExample.question} />
                </div>

                <div className="mt-3 space-y-1.5">
                  {mod.guidedExample.options.map((opt) => {
                    const isPicked = selectedExampleOpt === opt.label;
                    const isBest = opt.label === mod.guidedExample.bestLabel;
                    const showResult = revealExample || selectedExampleOpt !== null;
                    let cls =
                      'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40';
                    if (showResult && isBest) {
                      cls = 'border-emerald-400 bg-emerald-100/80 text-emerald-950 font-semibold';
                    } else if (showResult && isPicked && !isBest) {
                      cls = 'border-rose-300 bg-rose-100/80 text-rose-950';
                    }
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          setSelectedExampleOpt(opt.label);
                          setRevealExample(true);
                        }}
                        className={`skd-tap flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs sm:text-[13px] ${cls}`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-extrabold ${
                            showResult && isBest
                              ? 'bg-emerald-600 text-white'
                              : showResult && isPicked
                                ? 'bg-rose-600 text-white'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {opt.label}
                        </span>
                        <span className="min-w-0 flex-1 break-words">
                          <RichContent content={opt.text} inline />
                        </span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence initial={false}>
                  {revealExample && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.16, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 rounded-xl border border-emerald-200 bg-white p-3 text-xs leading-relaxed text-slate-700">
                        <div className="font-bold text-emerald-800">
                          Jawaban: {mod.guidedExample.bestLabel}
                        </div>
                        <div className="mt-1">
                          <RichContent content={mod.guidedExample.explanation} />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer Action */}
              <div className="flex flex-col items-stretch justify-between gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                <span className="text-[11px] text-slate-500">
                  Siap menguji pemahaman pada sub-topik <strong>{mod.title}</strong>?
                </span>
                <Link
                  to={drillTargetUrl}
                  className="skd-tap inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-800"
                >
                  <BookOpenCheck className="h-3.5 w-3.5 shrink-0" />
                  Latih Materi Ini
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

function SkbMiniQuizSection({
  agency,
}: {
  agency: SkbAgencyTrack;
}) {
  const [answers, setAnswers] = useState<Record<string, SkbQuizQuestion['correctLabel']>>({});

  useEffect(() => {
    setAnswers({});
  }, [agency.id]);

  const answeredCount = Object.keys(answers).length;
  const correctCount = agency.miniQuiz.filter((q) => answers[q.id] === q.correctLabel).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-sm font-extrabold text-indigo-950">
            Mini-Kuis SKB {agency.shortName} ({agency.miniQuiz.length} Soal)
          </div>
          <p className="mt-0.5 text-xs text-indigo-900/80">
            Pilih jawaban untuk melihat kunci & pembahasan langsung. Skor kuis ini lokal dan tidak
            memengaruhi riwayat SKD.
          </p>
        </div>
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <div className="rounded-xl bg-white px-3.5 py-2 text-center ring-1 ring-indigo-200">
            <div className="font-mono-timer text-base font-extrabold text-indigo-800">
              {correctCount}/{agency.miniQuiz.length}
            </div>
            <div className="text-[10px] font-semibold text-slate-500">
              Benar ({answeredCount} diisi)
            </div>
          </div>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="skd-tap inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ulangi
            </button>
          )}
        </div>
      </div>

      {agency.miniQuiz.map((q, idx) => {
        const picked = answers[q.id];
        const isAnswered = Boolean(picked);
        const isCorrect = picked === q.correctLabel;

        return (
          <article
            key={q.id}
            className={`rounded-2xl border bg-white p-4 shadow-xs sm:p-5 ${
              !isAnswered
                ? 'border-slate-200'
                : isCorrect
                  ? 'border-emerald-300'
                  : 'border-rose-300'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-extrabold text-white">
                  No. {idx + 1}
                </span>
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-800">
                  {q.topicTitle}
                </span>
              </div>
              {isAnswered && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    isCorrect
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Benar
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" /> Belum Tepat
                    </>
                  )}
                </span>
              )}
            </div>

            <div className="mt-3 text-sm font-medium leading-relaxed text-slate-900">
              <RichContent content={q.stem} />
            </div>

            <div className="mt-3.5 space-y-2">
              {q.options.map((opt) => {
                const isPicked = picked === opt.label;
                const isBest = opt.label === q.correctLabel;
                let style =
                  'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40';
                if (isAnswered && isBest) {
                  style = 'border-emerald-400 bg-emerald-100/80 text-emerald-950 font-semibold';
                } else if (isAnswered && isPicked && !isBest) {
                  style = 'border-rose-300 bg-rose-100/80 text-rose-950';
                }

                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({
                        ...prev,
                        [q.id]: opt.label,
                      }))
                    }
                    className={`skd-tap flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs sm:text-sm ${style}`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-extrabold ${
                        isAnswered && isBest
                          ? 'bg-emerald-600 text-white'
                          : isAnswered && isPicked
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {opt.label}
                    </span>
                    <span className="min-w-0 flex-1 break-words pt-0.5">
                      <RichContent content={opt.text} inline />
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence initial={false}>
              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                  className="overflow-hidden"
                >
                  <div className="mt-3.5 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5 text-xs leading-relaxed text-slate-800 sm:text-[13px]">
                    <div className="font-bold text-indigo-950">
                      Pembahasan • Jawaban: {q.correctLabel}
                    </div>
                    <div className="mt-1">
                      <RichContent content={q.explanation} />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </article>
        );
      })}
    </div>
  );
}

export function StudyHubPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab: MainTab = searchParams.get('tab') === 'skb' ? 'skb' : 'skd';
  const initialAgency: SkbAgencyTrack['id'] =
    searchParams.get('agency') === 'koperasi' ? 'koperasi' : 'kemenkum';
  const initialTopic = searchParams.get('topic');

  const [mainTab, setMainTab] = useState<MainTab>(initialTab);
  const [skdFilter, setSkdFilter] = useState<SkdFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(
    initialTopic && SKD_STUDY_MODULES.some((m) => m.subTopicCode === initialTopic)
      ? initialTopic
      : SKD_STUDY_MODULES[0]?.id ?? null,
  );
  const [showBerakhlak, setShowBerakhlak] = useState(false);

  const [selectedAgencyId, setSelectedAgencyId] = useState<SkbAgencyTrack['id']>(initialAgency);
  const [skbSubMode, setSkbSubMode] = useState<SkbSubMode>('modules');
  const [expandedSkbModId, setExpandedSkbModId] = useState<string | null>(
    SKB_AGENCIES.find((a) => a.id === initialAgency)?.modules[0]?.id ?? null,
  );

  // Local state initialized immediately from localStorage (zero flash)
  const [localKeys, setLocalKeys] = useState<string[]>(() => readLocalProgress());
  const mergedForUserRef = useRef<string | null>(null);

  // Taxonomy lookup so "Latih Materi Ini" links directly to exact subTopicId
  const { data: taxonomy } = useQuery({
    queryKey: ['taxonomy', 'ALL'],
    queryFn: () => apiFetch<TaxonomyResponse>('/api/v1/taxonomy'),
  });

  const subTopicIdByCode = useMemo(() => {
    const map = new Map<string, string>();
    for (const st of taxonomy?.subTopics ?? []) {
      map.set(st.code, st.id);
    }
    return map;
  }, [taxonomy]);

  // Remote study progress (authenticated users)
  const {
    data: remoteProgress,
    error: progressLoadError,
    refetch: refetchProgress,
  } = useQuery({
    queryKey: ['me', 'study-progress'],
    queryFn: () => apiFetch<StudyProgressResponse>('/api/v1/me/study-progress'),
    enabled: Boolean(user),
  });

  const syncMutation = useMutation({
    mutationFn: (payload: { itemKey: string; completed: boolean } | { completedKeys: string[] }) =>
      apiFetch<StudyProgressResponse>('/api/v1/me/study-progress', {
        method: 'PUT',
        json: payload,
      }),
    onSuccess: (res) => {
      queryClient.setQueryData(['me', 'study-progress'], res);
      setLocalKeys(res.completedKeys);
      writeLocalProgress(res.completedKeys);
    },
  });

  // Auto-merge guest localStorage checklist into Neon account once upon login
  useEffect(() => {
    if (!user || !remoteProgress) return;
    if (mergedForUserRef.current === user.id) return;
    mergedForUserRef.current = user.id;

    const remoteSet = new Set(remoteProgress.completedKeys);
    const localOnly = localKeys.filter((k) => !remoteSet.has(k));
    if (localOnly.length > 0) {
      syncMutation.mutate({ completedKeys: localOnly });
    } else {
      setLocalKeys(remoteProgress.completedKeys);
      writeLocalProgress(remoteProgress.completedKeys);
    }
  }, [user, remoteProgress, localKeys, syncMutation]);

  // Reset merge guard on logout
  useEffect(() => {
    if (!user) {
      mergedForUserRef.current = null;
    }
  }, [user]);

  // Sync URL ?topic=... deep link smoothly
  useEffect(() => {
    const topicParam = searchParams.get('topic');
    if (topicParam && SKD_STUDY_MODULES.some((m) => m.subTopicCode === topicParam)) {
      setMainTab('skd');
      setSkdFilter('ALL');
      setSearchQuery('');
      setExpandedModuleId(topicParam);
      window.setTimeout(() => {
        document
          .getElementById(`study-mod-${topicParam}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  }, [searchParams]);

  const completedKeys = user && remoteProgress ? remoteProgress.completedKeys : localKeys;
  const completedSet = useMemo(() => new Set(completedKeys), [completedKeys]);

  const handleToggleChecklist = useCallback(
    (itemKey: string) => {
      const nextCompleted = !completedSet.has(itemKey);
      const nextList = nextCompleted
        ? Array.from(new Set([...completedKeys, itemKey])).sort()
        : completedKeys.filter((k) => k !== itemKey);

      // Optimistic local + React Query cache update
      setLocalKeys(nextList);
      writeLocalProgress(nextList);
      if (user) {
        queryClient.setQueryData<StudyProgressResponse>(['me', 'study-progress'], {
          completedKeys: nextList,
        });
        syncMutation.mutate({ itemKey, completed: nextCompleted });
      }
    },
    [completedKeys, completedSet, user, queryClient, syncMutation],
  );

  // Aggregate progress stats
  const skdChecklistKeys = useMemo(
    () => SKD_STUDY_MODULES.flatMap((m) => m.checklist.map((c) => c.key)),
    [],
  );
  const skdDoneCount = skdChecklistKeys.filter((k) => completedSet.has(k)).length;
  const skdPct =
    skdChecklistKeys.length > 0 ? Math.round((skdDoneCount / skdChecklistKeys.length) * 100) : 0;

  const selectedAgency =
    SKB_AGENCIES.find((a) => a.id === selectedAgencyId) ?? SKB_AGENCIES[0]!;
  const skbAgencyKeys = useMemo(
    () => selectedAgency.modules.flatMap((m) => m.checklist.map((c) => c.key)),
    [selectedAgency],
  );
  const skbDoneCount = skbAgencyKeys.filter((k) => completedSet.has(k)).length;
  const skbPct =
    skbAgencyKeys.length > 0 ? Math.round((skbDoneCount / skbAgencyKeys.length) * 100) : 0;

  const filteredSkdModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SKD_STUDY_MODULES.filter((mod) => {
      if (skdFilter !== 'ALL' && skdFilter !== 'TIPS' && mod.category !== skdFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        mod.title,
        mod.tagline,
        mod.category,
        ...mod.summarySections.map((s) => `${s.heading} ${s.body}`),
        ...mod.quickTips,
        ...mod.checklist.map((c) => c.label),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [skdFilter, searchQuery]);

  const buildDrillUrl = (mod: SkdStudyModule) => {
    const subTopicId = subTopicIdByCode.get(mod.subTopicCode);
    const target = subTopicId
      ? `/drill?subTopicId=${encodeURIComponent(subTopicId)}`
      : `/drill?category=${encodeURIComponent(mod.category)}`;
    return user ? target : `/auth?next=${encodeURIComponent(target)}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-3.5 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700">
            <BookOpen className="h-3.5 w-3.5 shrink-0" />
            Pusat Materi CPNS 2026
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Materi Belajar
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
            Ringkasan konsep, rumus cepat, trik skor 5 TKP, checklist kisi-kisi, serta jalur SKB
            khusus.
          </p>
        </div>

        {/* Sync Status Pill */}
        <div className="shrink-0">
          {user ? (
            syncMutation.isError || progressLoadError ? (
              <button
                type="button"
                onClick={() => {
                  if (progressLoadError) void refetchProgress();
                  else syncMutation.mutate({ completedKeys: localKeys });
                }}
                className="skd-tap inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                <CloudOff className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                Gagal sinkron • Coba lagi
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs font-semibold text-emerald-800">
                <Cloud className="h-3.5 w-3.5 shrink-0" />
                {syncMutation.isPending ? 'Menyimpan progres...' : 'Progres tersinkron ke akun'}
              </div>
            )
          ) : (
            <Link
              to="/auth?next=%2Fmateri"
              className="skd-tap inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
            >
              <CloudOff className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>Simpan lokal • Masuk untuk sinkron</span>
            </Link>
          )}
        </div>
      </div>

      {/* Main Track Switcher: SKD vs SKB */}
      <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200 bg-slate-100/90 p-1.5 sm:inline-grid sm:w-auto sm:min-w-[420px]">
        <button
          type="button"
          onClick={() => {
            setMainTab('skd');
            setSearchParams({}, { replace: true });
          }}
          className={`skd-tap relative isolate flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold sm:text-sm ${
            mainTab === 'skd' ? 'text-indigo-800' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {mainTab === 'skd' && (
            <SlidingPill
              layoutId="study-main-tab-pill"
              className="absolute inset-0 z-0 rounded-xl bg-white shadow-xs"
            />
          )}
          <BookOpen className="relative z-10 h-4 w-4 shrink-0" />
          <span className="relative z-10">Materi SKD (14)</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMainTab('skb');
            setSearchParams({ tab: 'skb', agency: selectedAgencyId }, { replace: true });
          }}
          className={`skd-tap relative isolate flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold sm:text-sm ${
            mainTab === 'skb' ? 'text-indigo-800' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {mainTab === 'skb' && (
            <SlidingPill
              layoutId="study-main-tab-pill"
              className="absolute inset-0 z-0 rounded-xl bg-white shadow-xs"
            />
          )}
          <Building2 className="relative z-10 h-4 w-4 shrink-0" />
          <span className="relative z-10">Materi SKB (2 Instansi)</span>
        </button>
      </div>

      {/* ===================== TAB 1: MATERI SKD ===================== */}
      {mainTab === 'skd' && (
        <motion.div
          key="tab-skd"
          initial={{ opacity: 0.25, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          className="mt-5 space-y-5"
        >
          {/* Overall SKD Progress Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Progres Kisi-Kisi SKD (KepmenPANRB 674/2026)
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono-timer text-2xl font-extrabold text-slate-900">
                    {skdPct}%
                  </span>
                  <span className="text-xs text-slate-500">
                    {skdDoneCount} dari {skdChecklistKeys.length} poin selesai
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                {(['TWK', 'TIU', 'TKP'] as const).map((cat) => {
                  const catKeys = SKD_STUDY_MODULES.filter((m) => m.category === cat).flatMap((m) =>
                    m.checklist.map((c) => c.key),
                  );
                  const catDone = catKeys.filter((k) => completedSet.has(k)).length;
                  return (
                    <span
                      key={cat}
                      className={`whitespace-nowrap rounded-lg px-2.5 py-1 font-mono-timer ${categoryBadgeClass(
                        cat,
                      )}`}
                    >
                      {cat} {catDone}/{catKeys.length}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <motion.div
                initial={false}
                animate={{ scaleX: Math.min(1, skdPct / 100) }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full rounded-full bg-indigo-600"
              />
            </div>
          </div>

          {/* Filter Bar + Search */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap">
              {(
                [
                  { key: 'ALL', label: 'Semua (14)' },
                  { key: 'TWK', label: 'TWK (5)' },
                  { key: 'TIU', label: 'TIU (3)' },
                  { key: 'TKP', label: 'TKP (6)' },
                  { key: 'TIPS', label: 'Strategi CAT' },
                ] as const
              ).map((item) => {
                const active = skdFilter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSkdFilter(item.key)}
                    className={`skd-tap relative isolate whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-bold sm:px-3 ${
                      active ? 'text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {active && (
                      <SlidingPill
                        layoutId="study-skd-filter-pill"
                        className="absolute inset-0 z-0 rounded-lg bg-indigo-700"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {skdFilter !== 'TIPS' && (
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari materi, rumus, pasal..."
                  className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-8 text-xs outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            )}
          </div>

          {/* Strategi CAT 100 Menit View */}
          {skdFilter === 'TIPS' ? (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {CAT_STRATEGY_TIPS.map((tip) => (
                  <div
                    key={tip.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
                        {tip.title}
                      </h3>
                      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">
                        <Clock className="h-3 w-3 shrink-0" />
                        {tip.allocation}
                      </span>
                    </div>
                    <div className="mt-3 text-xs leading-relaxed text-slate-700 sm:text-[13.5px]">
                      <RichContent content={tip.body} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-violet-200 bg-white p-4 shadow-xs sm:p-6">
                <h3 className="text-sm font-extrabold text-violet-950 sm:text-base">
                  {BERAKHLAK_OVERVIEW.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600">{BERAKHLAK_OVERVIEW.subtitle}</p>
                <div className="mt-3 text-xs sm:text-sm">
                  <RichContent content={BERAKHLAK_OVERVIEW.tableMarkdown} />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Optional collapsible BerAKHLAK reference when viewing TKP */}
              {skdFilter === 'TKP' && (
                <div className="overflow-hidden rounded-2xl border border-violet-200 bg-violet-50/40">
                  <button
                    type="button"
                    onClick={() => setShowBerakhlak((v) => !v)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-violet-950 sm:text-sm">
                        {BERAKHLAK_OVERVIEW.title}
                      </div>
                      <div className="text-[11px] text-violet-800/80">
                        {BERAKHLAK_OVERVIEW.subtitle}
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-violet-700 transition-transform ${
                        showBerakhlak ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {showBerakhlak && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18, ease: EASE_OUT }}
                        className="overflow-hidden border-t border-violet-200/70 bg-white px-4 py-3 text-xs"
                      >
                        <RichContent content={BERAKHLAK_OVERVIEW.tableMarkdown} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {filteredSkdModules.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                  Tidak ada modul yang cocok dengan kata kunci tersebut.
                </div>
              ) : (
                filteredSkdModules.map((mod) => (
                  <SkdModuleCard
                    key={mod.id}
                    mod={mod}
                    expanded={expandedModuleId === mod.id}
                    onToggleExpand={() =>
                      setExpandedModuleId((cur) => (cur === mod.id ? null : mod.id))
                    }
                    completedSet={completedSet}
                    onToggleCheck={handleToggleChecklist}
                    drillTargetUrl={buildDrillUrl(mod)}
                  />
                ))
              )}
            </div>
          )}
        </motion.div>
      )}

      {/* ===================== TAB 2: MATERI SKB KHUSUS ===================== */}
      {mainTab === 'skb' && (
        <motion.div
          key="tab-skb"
          initial={{ opacity: 0.25, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          className="mt-5 space-y-5"
        >
          {/* Strict Isolation Notice */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-sky-950">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <div>
              <strong>Terpisah dari SKD:</strong> Materi dan mini-kuis SKB di bawah ini berdiri
              sendiri sebagai referensi belajar bidang instansi, sehingga tidak mengubah bank soal,
              nilai ambang batas, maupun riwayat simulasi SKD Anda.
            </div>
          </div>

          {/* Agency Selector */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {SKB_AGENCIES.map((agency) => {
              const active = agency.id === selectedAgency.id;
              const Icon = agency.id === 'kemenkum' ? Scale : Building2;
              const aKeys = agency.modules.flatMap((m) => m.checklist.map((c) => c.key));
              const aDone = aKeys.filter((k) => completedSet.has(k)).length;
              return (
                <button
                  key={agency.id}
                  type="button"
                  onClick={() => {
                    setSelectedAgencyId(agency.id);
                    setExpandedSkbModId(agency.modules[0]?.id ?? null);
                    setSearchParams({ tab: 'skb', agency: agency.id }, { replace: true });
                  }}
                  className={`skd-tap relative isolate rounded-2xl border p-4 text-left ${
                    active
                      ? 'border-indigo-600 text-indigo-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                  }`}
                >
                  {active && (
                    <SlidingPill
                      layoutId="study-skb-agency-pill"
                      className="absolute inset-0 z-0 rounded-2xl bg-indigo-50/75 ring-2 ring-indigo-200"
                    />
                  )}
                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          active
                            ? 'bg-indigo-700 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold sm:text-base">
                          {agency.fullName}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">{agency.subtitle}</p>
                      </div>
                    </div>
                    <span className="shrink-0 whitespace-nowrap rounded-full bg-white px-2.5 py-0.5 font-mono-timer text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200">
                      {aDone}/{aKeys.length}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Agency Overview Banner */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                  {selectedAgency.fullName}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {selectedAgency.disclaimer}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {selectedAgency.commonRoles.map((role) => (
                    <span
                      key={role}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>

              <div className="shrink-0 rounded-xl bg-slate-50 px-4 py-3 text-center ring-1 ring-slate-200/80 sm:min-w-36">
                <div className="font-mono-timer text-2xl font-extrabold text-indigo-700">
                  {skbPct}%
                </div>
                <div className="text-[11px] font-semibold text-slate-500">
                  {skbDoneCount}/{skbAgencyKeys.length} Kisi-Kisi
                </div>
              </div>
            </div>

            <div className="mt-3.5 flex items-start gap-2 rounded-xl bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950 ring-1 ring-amber-200/70">
              <Compass className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{selectedAgency.nonCatNote}</span>
            </div>

            {/* Sub-Mode Switcher: Modul vs Mini-Kuis */}
            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 sm:inline-grid sm:w-auto">
              <button
                type="button"
                onClick={() => setSkbSubMode('modules')}
                className={`skd-tap relative isolate whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold ${
                  skbSubMode === 'modules' ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {skbSubMode === 'modules' && (
                  <SlidingPill
                    layoutId="study-skb-mode-pill"
                    className="absolute inset-0 z-0 rounded-lg bg-white shadow-xs"
                  />
                )}
                <span className="relative z-10">
                  Modul & Kisi-Kisi ({selectedAgency.modules.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSkbSubMode('quiz')}
                className={`skd-tap relative isolate whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold ${
                  skbSubMode === 'quiz' ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {skbSubMode === 'quiz' && (
                  <SlidingPill
                    layoutId="study-skb-mode-pill"
                    className="absolute inset-0 z-0 rounded-lg bg-white shadow-xs"
                  />
                )}
                <span className="relative z-10">
                  Mini-Kuis ({selectedAgency.miniQuiz.length} Soal)
                </span>
              </button>
            </div>
          </div>

          {/* Agency Modules or Mini-Quiz */}
          {skbSubMode === 'modules' ? (
            <div className="space-y-4">
              {selectedAgency.modules.map((mod) => {
                const expanded = expandedSkbModId === mod.id;
                const mDone = mod.checklist.filter((c) => completedSet.has(c.key)).length;
                const mTotal = mod.checklist.length;
                return (
                  <article
                    key={mod.id}
                    className={`overflow-hidden rounded-2xl border bg-white shadow-xs transition-colors ${
                      expanded ? 'border-indigo-300' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedSkbModId((cur) => (cur === mod.id ? null : mod.id))}
                      aria-expanded={expanded}
                      className="flex w-full items-start justify-between gap-3 p-4 text-left sm:items-center sm:p-5"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                          {mod.regulationRef}
                        </span>
                        <h3 className="mt-1.5 break-words text-base font-extrabold text-slate-900 sm:text-lg">
                          {mod.title}
                        </h3>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 font-mono-timer text-[11px] font-bold ${
                            mDone === mTotal
                              ? 'bg-emerald-100 text-emerald-800'
                              : mDone > 0
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {mDone}/{mTotal}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                            expanded ? 'rotate-180 text-indigo-600' : ''
                          }`}
                        />
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {expanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: EASE_OUT }}
                          className="overflow-hidden border-t border-slate-100"
                        >
                          <div className="space-y-4 p-4 sm:p-6">
                            {mod.summarySections.map((sec) => (
                              <div
                                key={sec.heading}
                                className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 sm:p-4"
                              >
                                <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-800 sm:text-[13px]">
                                  {sec.heading}
                                </h4>
                                <div className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-[13.5px]">
                                  <RichContent content={sec.body} />
                                </div>
                              </div>
                            ))}

                            <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-3.5 sm:p-4">
                              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-900">
                                <Lightbulb className="h-4 w-4 shrink-0 text-amber-600" />
                                Poin Penting Ujian
                              </div>
                              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-amber-950 sm:text-[13px]">
                                {mod.keyTakeaways.map((kt, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                                    <span className="min-w-0 flex-1">
                                      <RichContent content={kt} inline />
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
                                Checklist Kisi-Kisi ({mDone}/{mTotal})
                              </h4>
                              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                                {mod.checklist.map((item) => {
                                  const checked = completedSet.has(item.key);
                                  return (
                                    <button
                                      key={item.key}
                                      type="button"
                                      onClick={() => handleToggleChecklist(item.key)}
                                      className={`skd-tap flex items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs sm:p-3 ${
                                        checked
                                          ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                                          : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/30'
                                      }`}
                                    >
                                      {checked ? (
                                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                      ) : (
                                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                                      )}
                                      <span
                                        className={`min-w-0 flex-1 break-words leading-snug ${
                                          checked ? 'font-semibold' : ''
                                        }`}
                                      >
                                        {item.label}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                );
              })}

              <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl bg-slate-900 px-5 py-4 text-white sm:flex-row sm:items-center">
                <div>
                  <div className="text-sm font-bold">
                    Uji pemahaman SKB {selectedAgency.shortName}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-300">
                    Kerjakan {selectedAgency.miniQuiz.length} soal mini-kuis terpisah dengan
                    pembahasan instan.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSkbSubMode('quiz');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="skd-tap inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-900 hover:bg-indigo-50"
                >
                  Buka Mini-Kuis
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <SkbMiniQuizSection agency={selectedAgency} />
          )}
        </motion.div>
      )}
    </div>
  );
}
