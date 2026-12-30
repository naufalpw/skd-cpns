import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Clock,
  Cloud,
  CloudOff,
  Compass,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Info,
  Lightbulb,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  Shuffle,
  Sparkles,
  Square,
  XCircle,
} from 'lucide-react';
import {
  buildStudyHubSearchParams,
  computeSkbReadinessStats,
  evaluateSkbQuizScore,
  filterSkbModulesByQuery,
  isSafeExternalHttpUrl,
  parseStudyHubSearchParams,
  prepareSkbQuizQuestion,
  type Category,
  type SkbModule,
  type SkbQuizQuestion,
  type SkbSourceVerificationStatus,
} from '@skd/shared';
import { apiFetch } from '../api/client';
import type { StudyProgressResponse, TaxonomyResponse } from '../api/types';
import { AnimatedModal, EASE_OUT, SlidingPill } from '../components/ui/MotionPrimitives';
import { RichContent } from '../components/ui/RichContent';
import { useAuth } from '../context/AuthContext';
import { usePracticeProgress } from '../hooks/usePracticeProgress';
import {
  BERAKHLAK_OVERVIEW,
  CAT_STRATEGY_TIPS,
  SKD_STUDY_MODULES,
  type SkdStudyModule,
} from '../data/study-modules-skd';
import {
  getSkbAgencyById,
  getSkbPositionForAgency,
  SKB_2026_SOURCES_BY_ID,
  SKB_AGENCIES,
  SKB_LEGACY_SUPPORTING_IDS_BY_AGENCY,
  SKB_VALID_POSITION_IDS_BY_AGENCY,
  type SkbAgencyId,
  type SkbResolvedSource,
} from '../data/study-modules-skb';

const LOCAL_STORAGE_KEY = 'skd_study_progress_v1';

type SkdFilter = 'ALL' | Category | 'TIPS';

function sourceStatusBadge(status: SkbSourceVerificationStatus): {
  label: string;
  className: string;
} {
  if (status === 'verified') {
    return {
      label: 'Terverifikasi',
      className: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80',
    };
  }
  if (status === 'historical') {
    return {
      label: 'Historis',
      className: 'bg-amber-50 text-amber-900 ring-1 ring-amber-200/80',
    };
  }
  return {
    label: 'Perlu Verifikasi',
    className: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200/80',
  };
}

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

export function SkbMiniQuizSection({
  quizId,
  scopeKey,
  title,
  subtitle,
  variant = 'primary',
  modules,
  questions,
  moduleFilter,
  onSelectModuleFilter,
  onJumpToModule,
}: {
  quizId: string;
  scopeKey?: string;
  title: string;
  subtitle: string;
  variant?: 'primary' | 'supporting';
  modules: SkbModule[];
  questions: SkbQuizQuestion[];
  moduleFilter: string | null;
  onSelectModuleFilter: (moduleId: string | null) => void;
  onJumpToModule: (moduleId: string) => void;
}) {
  const { user } = useAuth();
  const resolvedScopeKey = useMemo(() => {
    if (scopeKey) return scopeKey;
    const cleaned = quizId.replace(/[^a-z0-9_-]/gi, '-').slice(0, 85);
    return variant === 'supporting' ? `skb:supporting:${cleaned}` : `skb:primary:${cleaned}`;
  }, [scopeKey, quizId, variant]);

  const questionIds = useMemo(() => questions.map((q) => q.id), [questions]);
  const legacyStorageKeys = useMemo(
    () => [
      `skb-quiz-v1:${user?.id ?? 'guest'}:${quizId}`,
      `skb-quiz-v1:guest:${quizId}`,
    ],
    [user?.id, quizId],
  );

  const {
    answers: rawAnswers,
    setAnswer,
    resetAnswers,
    syncStatus,
    syncError,
  } = usePracticeProgress(resolvedScopeKey, questionIds, legacyStorageKeys);

  // Store selected option by originalIndex (0..4) so option shuffling NEVER shifts correctness.
  const answersByOrigIdx = useMemo(() => {
    const out: Record<string, number> = {};
    for (const [qId, val] of Object.entries(rawAnswers)) {
      if (typeof val === 'number' && Number.isInteger(val) && val >= 0 && val < 5) {
        out[qId] = val;
      }
    }
    return out;
  }, [rawAnswers]);

  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [attemptSeed, setAttemptSeed] = useState(1);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const visibleQuestions = useMemo(() => {
    if (!moduleFilter) return questions;
    const matched = questions.filter((q) => q.moduleId === moduleFilter);
    return matched.length > 0 ? matched : questions;
  }, [questions, moduleFilter]);

  const preparedQuestions = useMemo(
    () =>
      visibleQuestions.map((q) =>
        prepareSkbQuizQuestion(q, { shuffle: shuffleOptions, seed: attemptSeed }),
      ),
    [visibleQuestions, shuffleOptions, attemptSeed],
  );

  const scoreSummary = useMemo(
    () => evaluateSkbQuizScore(visibleQuestions, answersByOrigIdx),
    [visibleQuestions, answersByOrigIdx],
  );

  const allTrackScore = useMemo(
    () => evaluateSkbQuizScore(questions, answersByOrigIdx),
    [questions, answersByOrigIdx],
  );

  const activeFilterMod = moduleFilter
    ? modules.find((m) => m.id === moduleFilter) ?? null
    : null;

  const confirmResetQuiz = async () => {
    setResetting(true);
    try {
      await resetAnswers();
      setAttemptSeed((s) => s + 1);
      setResetModalOpen(false);
    } finally {
      setResetting(false);
    }
  };

  const isSupporting = variant === 'supporting';

  return (
    <div className="space-y-4">
      <div
        className={`rounded-2xl border p-4 ${
          isSupporting
            ? 'border-slate-200 bg-slate-50/90'
            : 'border-indigo-200/80 bg-indigo-50/50'
        }`}
      >
        <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <div
              className={`text-sm font-extrabold ${
                isSupporting ? 'text-slate-900' : 'text-indigo-950'
              }`}
            >
              {title} ({visibleQuestions.length} Soal)
            </div>
            <p
              className={`mt-0.5 text-xs ${
                isSupporting ? 'text-slate-600' : 'text-indigo-900/80'
              }`}
            >
              {subtitle}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              {user ? (
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 ${
                    syncStatus === 'error'
                      ? 'bg-rose-100 text-rose-800'
                      : syncStatus === 'saving'
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/70'
                  }`}
                >
                  {syncStatus === 'error' ? (
                    <CloudOff className="h-3 w-3" />
                  ) : (
                    <Cloud className="h-3 w-3" />
                  )}
                  {syncStatus === 'saving'
                    ? 'Menyimpan ke akun...'
                    : syncStatus === 'error'
                      ? 'Sinkronisasi akun tertunda'
                      : 'Tersinkron ke akun'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-slate-600 ring-1 ring-slate-200">
                  {syncStatus === 'memory_only'
                    ? 'Penyimpanan browser dibatasi (sementara)'
                    : 'Tersimpan di browser ini · Masuk untuk sinkron antar perangkat'}
                </span>
              )}
              {syncError && <span className="text-rose-700">{syncError}</span>}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            <div
              className={`rounded-xl bg-white px-3.5 py-2 text-center ring-1 ${
                isSupporting ? 'ring-slate-200' : 'ring-indigo-200'
              }`}
            >
              <div
                className={`font-mono-timer text-base font-extrabold ${
                  isSupporting ? 'text-slate-800' : 'text-indigo-800'
                }`}
              >
                {scoreSummary.correct}/{scoreSummary.total}
              </div>
              <div className="text-[10px] font-semibold text-slate-500">
                Benar ({scoreSummary.answered} diisi
                {scoreSummary.answered > 0 ? ` • ${scoreSummary.percentage}%` : ''})
              </div>
            </div>

            <button
              type="button"
              aria-pressed={shuffleOptions}
              onClick={() => {
                setShuffleOptions((v) => !v);
                setAttemptSeed((s) => s + 1);
              }}
              className={`skd-tap inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 ${
                shuffleOptions
                  ? 'border-indigo-300 bg-white text-indigo-800 hover:bg-indigo-50'
                  : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Shuffle className="h-3.5 w-3.5 shrink-0" />
              Acak Opsi: {shuffleOptions ? 'Aktif' : 'Urut'}
            </button>

            {allTrackScore.answered > 0 && (
              <button
                type="button"
                onClick={() => setResetModalOpen(true)}
                className="skd-tap inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                Ulang Latihan
              </button>
            )}
          </div>
        </div>

        <AnimatedModal
          open={resetModalOpen}
          onClose={() => !resetting && setResetModalOpen(false)}
          ariaLabel="Konfirmasi ulang latihan"
          panelClassName="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        >
          <h3 className="text-base font-extrabold text-slate-900">Ulang Latihan Ini?</h3>
          <p className="mt-2 text-sm text-slate-600">
            Seluruh jawaban Anda ({allTrackScore.answered} soal) pada{' '}
            <strong>{title}</strong> akan dihapus sehingga Anda dapat mengerjakan ulang dari awal.
            {isSupporting
              ? ' Progres kompetensi jabatan tidak terpengaruh.'
              : ' Progres pengayaan instansi dan riwayat SKD tidak terpengaruh.'}
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              disabled={resetting}
              onClick={() => setResetModalOpen(false)}
              className="skd-tap rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={resetting}
              onClick={() => void confirmResetQuiz()}
              className="skd-tap rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {resetting ? 'Mereset...' : 'Ya, Reset Jawaban'}
            </button>
          </div>
        </AnimatedModal>

        {/* Filter by Module */}
        <div
          className={`mt-3.5 border-t pt-3 ${
            isSupporting ? 'border-slate-200/80' : 'border-indigo-200/70'
          }`}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectModuleFilter(null)}
              className={`skd-tap rounded-lg px-2.5 py-1 text-[11px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                !moduleFilter
                  ? 'bg-indigo-700 text-white'
                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-indigo-50'
              }`}
            >
              Semua Modul ({questions.length})
            </button>
            {modules.map((mod, mIdx) => {
              const count = questions.filter((q) => q.moduleId === mod.id).length;
              if (count === 0) return null;
              const active = moduleFilter === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onSelectModuleFilter(active ? null : mod.id)}
                  className={`skd-tap rounded-lg px-2.5 py-1 text-[11px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    active
                      ? 'bg-indigo-700 text-white'
                      : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-indigo-50'
                  }`}
                >
                  M{mIdx + 1}: {mod.title} ({count})
                </button>
              );
            })}
          </div>
          {activeFilterMod && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-indigo-900">
              <span>
                Menampilkan soal khusus modul <strong>{activeFilterMod.title}</strong>.
              </span>
              <button
                type="button"
                onClick={() => onSelectModuleFilter(null)}
                className="font-bold text-indigo-700 underline-offset-2 hover:underline"
              >
                Tampilkan semua {questions.length} soal
              </button>
            </div>
          )}
        </div>

        {/* Question Jump Navigation Strip */}
        <div
          aria-label="Navigasi nomor soal mini-kuis"
          className={`mt-3 flex flex-wrap gap-1.5 border-t pt-3 ${
            isSupporting ? 'border-slate-200/80' : 'border-indigo-200/70'
          }`}
        >
          {preparedQuestions.map((prep, idx) => {
            const picked = answersByOrigIdx[prep.question.id];
            const answered = picked !== undefined;
            const correct = picked === prep.correctOriginalIndex;
            const pillCls = !answered
              ? 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
              : correct
                ? 'border-emerald-300 bg-emerald-100 text-emerald-900'
                : 'border-rose-300 bg-rose-100 text-rose-900';
            return (
              <button
                key={prep.question.id}
                type="button"
                onClick={() => {
                  document
                    .getElementById(`skb-quiz-q-${prep.question.id}`)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`skd-tap flex h-7 min-w-8 items-center justify-center rounded-lg border px-2 font-mono-timer text-[11px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${pillCls}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {preparedQuestions.map((prep, idx) => {
        const q = prep.question;
        const pickedOrigIdx = answersByOrigIdx[q.id];
        const isAnswered = pickedOrigIdx !== undefined;
        const isCorrect = pickedOrigIdx === prep.correctOriginalIndex;

        return (
          <article
            key={q.id}
            id={`skb-quiz-q-${q.id}`}
            className={`scroll-mt-20 rounded-2xl border bg-white p-4 shadow-xs sm:p-5 ${
              !isAnswered
                ? 'border-slate-200'
                : isCorrect
                  ? 'border-emerald-300'
                  : 'border-rose-300'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                <span className="shrink-0 rounded-md bg-slate-900 px-2 py-0.5 text-xs font-extrabold text-white">
                  No. {idx + 1}
                </span>
                <span className="max-w-full rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold leading-snug text-indigo-800">
                  {q.topicTitle}
                </span>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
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
                <button
                  type="button"
                  onClick={() => onJumpToModule(q.moduleId)}
                  className="skd-tap inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <BookOpen className="h-3 w-3 shrink-0" />
                  Lihat Modul Terkait
                </button>
              </div>
            </div>

            <div className="mt-3 text-sm font-medium leading-relaxed text-slate-900">
              <RichContent content={q.stem} />
            </div>

            <div className="mt-3.5 space-y-2">
              {prep.displayOptions.map((opt) => {
                const isPicked = pickedOrigIdx === opt.originalIndex;
                const isBest = opt.originalIndex === prep.correctOriginalIndex;
                let style =
                  'border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40';
                if (isAnswered && isBest) {
                  style = 'border-emerald-400 bg-emerald-100/80 text-emerald-950 font-semibold';
                } else if (isAnswered && isPicked && !isBest) {
                  style = 'border-rose-300 bg-rose-100/80 text-rose-950';
                }

                return (
                  <button
                    key={`${q.id}-${opt.originalIndex}`}
                    type="button"
                    aria-pressed={isPicked}
                    onClick={() => setAnswer(q.id, opt.originalIndex)}
                    className={`skd-tap flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:text-sm ${style}`}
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
                      {opt.displayLabel}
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
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold text-indigo-950">
                        Pembahasan • Jawaban: {prep.correctDisplayLabel}
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500">
                        Modul: {q.moduleTitle}
                      </span>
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

  // Derive active tab/agency/position/section/view directly from URL so reload & Back/Forward stay 100% synced
  const routeState = useMemo(
    () =>
      parseStudyHubSearchParams(
        searchParams,
        SKB_VALID_POSITION_IDS_BY_AGENCY,
        SKB_LEGACY_SUPPORTING_IDS_BY_AGENCY,
      ),
    [searchParams],
  );

  const mainTab = routeState.tab;
  const selectedAgency = useMemo(
    () => getSkbAgencyById(routeState.agencyId),
    [routeState.agencyId],
  );
  const selectedPosition = useMemo(
    () => getSkbPositionForAgency(routeState.agencyId, routeState.positionId),
    [routeState.agencyId, routeState.positionId],
  );
  const supportingMaterial = selectedAgency.supportingMaterial;
  const skbSubMode = routeState.view;

  const [skdFilter, setSkdFilter] = useState<SkdFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(
    routeState.topic && SKD_STUDY_MODULES.some((m) => m.subTopicCode === routeState.topic)
      ? routeState.topic
      : null,
  );
  const [showBerakhlak, setShowBerakhlak] = useState(false);

  const [skbSearchQuery, setSkbSearchQuery] = useState('');
  const [skbGroupFilter, setSkbGroupFilter] = useState<'ALL' | 'UMUM' | 'KHUSUS'>('ALL');
  const [showSourcesPanel, setShowSourcesPanel] = useState(false);
  const [expandedSkbModId, setExpandedSkbModId] = useState<string | null>(
    routeState.moduleId && selectedPosition.modules.some((m) => m.id === routeState.moduleId)
      ? routeState.moduleId
      : null,
  );
  const [quizModuleFilter, setQuizModuleFilter] = useState<string | null>(
    routeState.view === 'quiz' ? routeState.moduleId : null,
  );

  // Optional Supporting Institutional Material panel (collapsed by default unless deep-linked)
  const [supportingOpen, setSupportingOpen] = useState(routeState.section === 'supporting');
  const [supportingSubMode, setSupportingSubMode] = useState<'modules' | 'quiz'>('modules');
  const [expandedSupportModId, setExpandedSupportModId] = useState<string | null>(
    supportingMaterial.modules[0]?.id ?? null,
  );
  const [supportingQuizModFilter, setSupportingQuizModFilter] = useState<string | null>(null);

  // Sync local SKB expansion, filters, supporting panel, and deep-linked module on agency/position/history changes
  useEffect(() => {
    setSkbSearchQuery('');
    setSkbGroupFilter('ALL');
    setShowSourcesPanel(true);
    setSupportingSubMode('modules');
    setSupportingQuizModFilter(null);
    setExpandedSupportModId(supportingMaterial.modules[0]?.id ?? null);

    if (routeState.section === 'supporting') {
      setSupportingOpen(true);
      window.setTimeout(() => {
        document
          .getElementById('skb-supporting-panel')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 140);
    } else {
      setSupportingOpen(false);
    }

    if (
      routeState.moduleId &&
      selectedPosition.modules.some((m) => m.id === routeState.moduleId)
    ) {
      if (routeState.view === 'quiz') {
        setQuizModuleFilter(routeState.moduleId);
      } else {
        setQuizModuleFilter(null);
        setExpandedSkbModId(routeState.moduleId);
        window.setTimeout(() => {
          document
            .getElementById(`skb-mod-${routeState.moduleId}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    } else {
      setQuizModuleFilter(null);
      setExpandedSkbModId(selectedPosition.modules[0]?.id ?? null);
    }
  }, [
    selectedPosition,
    supportingMaterial,
    routeState.moduleId,
    routeState.view,
    routeState.section,
  ]);

  const navigateStudyRoute = useCallback(
    (next: {
      tab: 'skd' | 'skb';
      agencyId?: SkbAgencyId;
      positionId?: string | null;
      includePositionParam?: boolean;
      section?: 'main' | 'supporting';
      view?: 'modules' | 'quiz';
      moduleId?: string | null;
    }) => {
      setSearchParams(buildStudyHubSearchParams(next));
    },
    [setSearchParams],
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

  // Sync URL ?topic=... deep link smoothly (SKD tab)
  useEffect(() => {
    const topicParam = routeState.topic;
    if (topicParam && SKD_STUDY_MODULES.some((m) => m.subTopicCode === topicParam)) {
      setSkdFilter('ALL');
      setSearchQuery('');
      setExpandedModuleId(topicParam);
      window.setTimeout(() => {
        document
          .getElementById(`study-mod-${topicParam}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  }, [routeState.topic]);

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

  const skbReadiness = useMemo(
    () => computeSkbReadinessStats(selectedPosition, supportingMaterial, completedSet),
    [selectedPosition, supportingMaterial, completedSet],
  );

  const hasUmumKhususGroups = useMemo(() => {
    const groups = selectedPosition.modules.map((m) => (m.syllabusGroup ?? '').toLowerCase());
    return (
      groups.some((g) => g.startsWith('kemampuan umum')) &&
      groups.some((g) => g.startsWith('kemampuan khusus'))
    );
  }, [selectedPosition]);

  const umumModuleCount = useMemo(
    () =>
      selectedPosition.modules.filter((m) =>
        (m.syllabusGroup ?? '').toLowerCase().startsWith('kemampuan umum'),
      ).length,
    [selectedPosition],
  );

  const khususModuleCount = useMemo(
    () =>
      selectedPosition.modules.filter((m) =>
        (m.syllabusGroup ?? '').toLowerCase().startsWith('kemampuan khusus'),
      ).length,
    [selectedPosition],
  );

  const filteredSkbModules = useMemo(
    () => filterSkbModulesByQuery(selectedPosition, skbSearchQuery, skbGroupFilter),
    [selectedPosition, skbSearchQuery, skbGroupFilter],
  );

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
            Pilih materi, pelajari pembahasan, lalu coba soal.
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
          onClick={() => navigateStudyRoute({ tab: 'skd' })}
          className={`skd-tap relative isolate flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:text-sm ${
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
          <span className="relative z-10">Materi SKD ({SKD_STUDY_MODULES.length})</span>
        </button>

        <button
          type="button"
          onClick={() =>
            navigateStudyRoute({
              tab: 'skb',
              agencyId: selectedAgency.id,
              positionId: selectedPosition.id,
              includePositionParam: selectedAgency.positions.length > 1,
            })
          }
          className={`skd-tap relative isolate flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:text-sm ${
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
          <span className="relative z-10">Materi SKB ({SKB_AGENCIES.length} Instansi)</span>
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
              <strong>Terpisah dari SKD:</strong> Materi kompetensi jabatan dan mini-kuis SKB di
              bawah ini berdiri sendiri sehingga tidak mengubah bank soal, ambang batas, timer,
              maupun riwayat simulasi SKD Anda.
            </div>
          </div>

          {/* Agency Selector (2 Target Agencies & Their Primary Formasi) */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {SKB_AGENCIES.map((agency) => {
              const active = agency.id === selectedAgency.id;
              const Icon = agency.id === 'kemenkum' ? Scale : Building2;
              const primaryPos =
                agency.positions.find((p) => p.isDefaultForAgency) ?? agency.positions[0]!;
              const agencyStats = computeSkbReadinessStats(
                primaryPos,
                agency.supportingMaterial,
                completedSet,
              );
              return (
                <button
                  key={agency.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    navigateStudyRoute({
                      tab: 'skb',
                      agencyId: agency.id,
                    });
                  }}
                  className={`skd-tap relative isolate rounded-2xl border p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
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
                    <div className="flex min-w-0 items-start gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          active ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          {agency.shortName}
                        </div>
                        <div className="mt-0.5 text-sm font-extrabold text-slate-900 sm:text-base">
                          {primaryPos.positionLabel}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">{agency.fullName}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
                          <span className="text-indigo-700">
                            {primaryPos.modules.length} modul • {primaryPos.miniQuiz.length} soal
                            gabungan
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="text-slate-500">
                            Pendukung: {agencyStats.supporting.done}/{agencyStats.supporting.total}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <span
                        className="inline-block whitespace-nowrap rounded-full bg-white px-2.5 py-0.5 font-mono-timer text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200"
                        title="Progres kesiapan kompetensi jabatan utama"
                      >
                        {agencyStats.primary.done}/{agencyStats.primary.total}
                      </span>
                      <div className="mt-0.5 text-[10px] font-semibold text-slate-500">Utama</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Extensible Position Selector: automatically shown ONLY when an agency has >1 target positions */}
          {selectedAgency.positions.length > 1 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-600">
                  <Briefcase className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                  Pilih Formasi Jabatan di {selectedAgency.shortName}
                </div>
                <span className="text-[11px] text-slate-500">
                  Progres checklist tersimpan terpisah per formasi
                </span>
              </div>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {selectedAgency.positions.map((pos) => {
                  const active = pos.id === selectedPosition.id;
                  const pStats = computeSkbReadinessStats(pos, null, completedSet).primary;
                  return (
                    <button
                      key={pos.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        navigateStudyRoute({
                          tab: 'skb',
                          agencyId: selectedAgency.id,
                          positionId: pos.id,
                          includePositionParam: true,
                        });
                      }}
                      className={`skd-tap flex flex-col justify-between rounded-xl border p-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        active
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 ring-1 ring-indigo-200'
                          : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-indigo-300 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-block rounded-md bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                          {pos.badgeLabel}
                        </span>
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-white px-2 py-0.5 font-mono-timer text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200">
                          {pStats.done}/{pStats.total}
                        </span>
                      </div>
                      <div className="mt-2 text-sm font-extrabold text-slate-900">
                        {pos.positionLabel}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-600">
                        {pos.modules.length} modul • {pStats.total} checklist •{' '}
                        {pos.miniQuiz.length} soal latihan
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Primary Position Overview, Separated Readiness Stats, Status Label & Source Catalog */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
            {/* Mandatory Historical Reference Status Label */}
            {selectedPosition.mandatoryStatusBanner && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-300/90 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-950">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <span className="leading-relaxed">{selectedPosition.mandatoryStatusBanner}</span>
              </div>
            )}

            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-start">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    {selectedAgency.shortName}
                  </span>
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-800 ring-1 ring-indigo-200/70">
                    {selectedPosition.badgeLabel}
                  </span>
                  {selectedPosition.asOf && (
                    <span className="text-[11px] text-slate-500">
                      Per {selectedPosition.asOf}
                    </span>
                  )}
                </div>

                <h2 className="mt-2 text-lg font-extrabold text-slate-900 sm:text-xl">
                  {selectedPosition.positionLabel}
                </h2>
                <p className="mt-1 text-xs font-medium leading-relaxed text-slate-700 sm:text-sm">
                  {selectedPosition.overview}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {selectedPosition.disclaimer}
                </p>

                {/* Learning Groups Summary (Explicitly framed as study grouping within 1 SKB competency) */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-500">
                    Kelompok Belajar (1 Kompetensi Jabatan):
                  </span>
                  {selectedPosition.modules.map((mod) => (
                    <span
                      key={mod.id}
                      className="rounded-md bg-indigo-50/70 px-2 py-0.5 text-[11px] font-semibold text-indigo-800"
                    >
                      {mod.syllabusGroup}
                    </span>
                  ))}
                </div>
              </div>

              {/* Strictly Separated Readiness Statistics: Primary Competency vs Optional Supporting Material */}
              <div className="grid shrink-0 grid-cols-2 gap-2.5 lg:w-72">
                <div className="rounded-xl bg-indigo-50/60 p-3 text-center ring-1 ring-indigo-200/80">
                  <div className="text-[10px] font-extrabold uppercase tracking-wide text-indigo-700">
                    Kesiapan Utama
                  </div>
                  <div className="mt-1 font-mono-timer text-2xl font-extrabold text-indigo-800">
                    {skbReadiness.primary.percentage}%
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600">
                    {skbReadiness.primary.done}/{skbReadiness.primary.total} Kompetensi
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-indigo-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-[width] duration-300"
                      style={{ width: `${skbReadiness.primary.percentage}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-xl bg-slate-50 p-3 text-center ring-1 ring-slate-200/80">
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
                      Pendukung (Opsional)
                    </div>
                    <div className="mt-1 font-mono-timer text-xl font-extrabold text-slate-700">
                      {skbReadiness.supporting.done}/{skbReadiness.supporting.total}
                    </div>
                    <div className="text-[10px] leading-snug text-slate-500">
                      {skbReadiness.supporting.percentage}% • Terpisah dari % utama
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSupportingOpen(true);
                      if (skbSubMode !== 'modules') {
                        navigateStudyRoute({
                          tab: 'skb',
                          agencyId: selectedAgency.id,
                          section: 'supporting',
                          view: 'modules',
                        });
                      } else {
                        window.setTimeout(() => {
                          document
                            .getElementById('skb-supporting-panel')
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 80);
                      }
                    }}
                    className="mt-2 text-[11px] font-bold text-indigo-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    Lihat di bawah ↓
                  </button>
                </div>
              </div>
            </div>

            {/* Selection Rules (Separated from Technical Material) */}
            <div className="mt-3.5 space-y-2.5">
              <div className="flex items-start gap-2 rounded-xl bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950 ring-1 ring-amber-200/70">
                <Compass className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span className="leading-relaxed">{selectedPosition.selectionRulesNote}</span>
              </div>

              {selectedPosition.technicalRegulationNote && (
                <div className="flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 ring-1 ring-slate-200/80">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <span className="leading-relaxed">
                    {selectedPosition.technicalRegulationNote}
                  </span>
                </div>
              )}
            </div>

            {/* Source Catalog & Verification Statuses */}
            {selectedPosition.sources.length > 0 && (
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50">
                <button
                  type="button"
                  aria-expanded={showSourcesPanel}
                  onClick={() => setShowSourcesPanel((v) => !v)}
                  className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-extrabold text-slate-800 hover:bg-slate-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <span className="flex items-center gap-1.5">
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                    Sumber &amp; Status Acuan ({selectedPosition.sources.length} rujukan)
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      showSourcesPanel ? 'rotate-180 text-indigo-600' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {showSourcesPanel && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.16, ease: EASE_OUT }}
                      className="overflow-hidden border-t border-slate-200/80 bg-white"
                    >
                      <ul className="divide-y divide-slate-100">
                        {selectedPosition.sources.map((src: SkbResolvedSource) => {
                          const badge = sourceStatusBadge(src.verificationStatus);
                          const safeHref = isSafeExternalHttpUrl(src.url);
                          return (
                            <li key={src.id} className="px-3.5 py-2.5 text-xs">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  {safeHref ? (
                                    <a
                                      href={src.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-start gap-1 font-bold text-indigo-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                    >
                                      <span className="break-words">{src.title}</span>
                                      <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" />
                                    </a>
                                  ) : (
                                    <span className="font-bold text-slate-800">{src.title}</span>
                                  )}
                                  {src.note && (
                                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                                      {src.note}
                                    </p>
                                  )}
                                  {src.verificationNote && (
                                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                                      {src.verificationNote}
                                    </p>
                                  )}
                                </div>
                                <span
                                  className={`shrink-0 whitespace-nowrap rounded-md px-2 py-0.5 text-[10px] font-bold ${badge.className}`}
                                >
                                  {badge.label}
                                </span>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Primary Sub-Mode Switcher: Modul Kompetensi vs Mini-Kuis Gabungan */}
            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 sm:inline-grid sm:w-auto">
              <button
                type="button"
                onClick={() =>
                  navigateStudyRoute({
                    tab: 'skb',
                    agencyId: selectedAgency.id,
                    positionId: selectedPosition.id,
                    includePositionParam: selectedAgency.positions.length > 1,
                    view: 'modules',
                  })
                }
                className={`skd-tap relative isolate whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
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
                  Modul Kompetensi ({selectedPosition.modules.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  navigateStudyRoute({
                    tab: 'skb',
                    agencyId: selectedAgency.id,
                    positionId: selectedPosition.id,
                    includePositionParam: selectedAgency.positions.length > 1,
                    view: 'quiz',
                  })
                }
                className={`skd-tap relative isolate whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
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
                  Mini-Kuis Gabungan ({selectedPosition.miniQuiz.length} Soal)
                </span>
              </button>
            </div>
          </div>

          {/* Active Competency Modules (+ Optional Collapsible Supporting Material) OR Combined Mini-Quiz */}
          {skbSubMode === 'modules' ? (
            <div className="space-y-4">
              {/* Search & Study Group Filter Bar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {hasUmumKhususGroups ? (
                      (
                        [
                          { key: 'ALL', label: `Semua Modul (${selectedPosition.modules.length})` },
                          { key: 'UMUM', label: `Kelompok Umum (${umumModuleCount})` },
                          { key: 'KHUSUS', label: `Kelompok Khusus (${khususModuleCount})` },
                        ] as const
                      ).map((grp) => {
                        const active = skbGroupFilter === grp.key;
                        return (
                          <button
                            key={grp.key}
                            type="button"
                            onClick={() => setSkbGroupFilter(grp.key)}
                            className={`skd-tap whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                              active
                                ? 'bg-indigo-700 text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {grp.label}
                          </button>
                        );
                      })
                    ) : (
                      <span className="text-xs font-semibold text-slate-600">
                        Menampilkan <strong>{filteredSkbModules.length}</strong> dari{' '}
                        {selectedPosition.modules.length} modul kompetensi jabatan
                      </span>
                    )}
                  </div>
                  {hasUmumKhususGroups && (
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      Filter kelompok belajar dalam satu kompetensi jabatan (bukan ujian terpisah).
                    </p>
                  )}
                </div>

                <div className="relative w-full shrink-0 sm:w-72">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    aria-label="Cari materi SKB pada kompetensi aktif"
                    value={skbSearchQuery}
                    onChange={(e) => setSkbSearchQuery(e.target.value)}
                    placeholder="Cari modul, topik, isi, atau soal..."
                    className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-8 text-xs outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              {filteredSkbModules.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                  <p className="text-sm font-semibold text-slate-700">
                    Tidak ada modul kompetensi yang cocok dengan pencarian Anda.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Coba kata kunci lain atau tampilkan kembali seluruh modul.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSkbSearchQuery('');
                      setSkbGroupFilter('ALL');
                    }}
                    className="skd-tap mt-4 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800"
                  >
                    Reset Pencarian
                  </button>
                </div>
              ) : (
                filteredSkbModules.map((mod) => {
                  const expanded = expandedSkbModId === mod.id;
                  const mDone = mod.checklist.filter((c) => completedSet.has(c.key)).length;
                  const mTotal = mod.checklist.length;
                  const modQuestionCount = selectedPosition.miniQuiz.filter(
                    (q) => q.moduleId === mod.id,
                  ).length;
                  const modSources = (mod.sourceIds ?? [])
                    .map((sid) => SKB_2026_SOURCES_BY_ID[sid])
                    .filter((s): s is SkbResolvedSource => Boolean(s));

                  return (
                    <article
                      key={mod.id}
                      id={`skb-mod-${mod.id}`}
                      className={`scroll-mt-20 overflow-hidden rounded-2xl border bg-white shadow-xs transition-colors ${
                        expanded ? 'border-indigo-300' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSkbModId((cur) => (cur === mod.id ? null : mod.id))
                        }
                        aria-expanded={expanded}
                        className="flex w-full items-start justify-between gap-3 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 sm:items-center sm:p-5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                              {mod.syllabusGroup ?? mod.regulationRef}
                            </span>
                            {modQuestionCount > 0 && (
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                {modQuestionCount} soal latihan
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1.5 break-words text-base font-extrabold text-slate-900 sm:text-lg">
                            {mod.title}
                          </h3>
                          {mod.summary && (
                            <p className="mt-0.5 break-words text-xs leading-relaxed text-slate-600">
                              {mod.summary}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-1 font-mono-timer text-[11px] font-bold ${
                              mDone === mTotal && mTotal > 0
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
                                <div className="flex items-center justify-between gap-2">
                                  <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
                                    Checklist Kisi-Kisi ({mDone}/{mTotal})
                                  </h4>
                                  {mDone === mTotal && mTotal > 0 && (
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
                                        aria-pressed={checked}
                                        onClick={() => handleToggleChecklist(item.key)}
                                        className={`skd-tap flex items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:p-3 ${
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

                              {/* Module Sources & Cross-Link to Combined Mini-Quiz */}
                              <div className="flex flex-col items-stretch justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                                <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                                  {modSources.length > 0 && (
                                    <>
                                      <span className="font-semibold text-slate-600">Rujukan:</span>
                                      {modSources.map((src) =>
                                        isSafeExternalHttpUrl(src.url) ? (
                                          <a
                                            key={src.id}
                                            href={src.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-indigo-700 hover:bg-indigo-50"
                                          >
                                            <span>{src.id}</span>
                                            <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                                          </a>
                                        ) : null,
                                      )}
                                    </>
                                  )}
                                </div>

                                {modQuestionCount > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigateStudyRoute({
                                        tab: 'skb',
                                        agencyId: selectedAgency.id,
                                        positionId: selectedPosition.id,
                                        includePositionParam: selectedAgency.positions.length > 1,
                                        view: 'quiz',
                                        moduleId: mod.id,
                                      });
                                      window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className="skd-tap inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1"
                                  >
                                    <BookOpenCheck className="h-3.5 w-3.5 shrink-0" />
                                    Latih Soal Modul Ini ({modQuestionCount})
                                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </article>
                  );
                })
              )}

              {/* Primary CTA Banner to Combined Position Mini-Quiz */}
              <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl bg-slate-900 px-5 py-4 text-white sm:flex-row sm:items-center">
                <div>
                  <div className="text-sm font-bold">
                    Mini-Kuis Gabungan • {selectedPosition.positionLabel}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-300">
                    Uji seluruh kelompok kompetensi jabatan dalam satu latihan gabungan (
                    {selectedPosition.miniQuiz.length} soal) dengan pembahasan instan.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigateStudyRoute({
                      tab: 'skb',
                      agencyId: selectedAgency.id,
                      positionId: selectedPosition.id,
                      includePositionParam: selectedAgency.positions.length > 1,
                      view: 'quiz',
                    });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="skd-tap inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-900 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Buka Mini-Kuis Gabungan ({selectedPosition.miniQuiz.length} Soal)
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Optional Collapsible Supporting Institutional Material (Preserves 100% Legacy Content & Progress) */}
              <section
                id="skb-supporting-panel"
                aria-label="Materi Pendukung Instansi Opsional"
                className="scroll-mt-20 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs"
              >
                <button
                  type="button"
                  aria-expanded={supportingOpen}
                  onClick={() => setSupportingOpen((v) => !v)}
                  className="flex w-full items-start justify-between gap-3 p-4 text-left hover:bg-slate-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 sm:items-center sm:p-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-slate-200/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-700">
                        Opsional • Materi Pendukung Instansi
                      </span>
                      <span className="text-[11px] font-medium text-slate-500">
                        {supportingMaterial.modules.length} modul •{' '}
                        {skbReadiness.supporting.total} checklist •{' '}
                        {supportingMaterial.optionalQuiz.length} soal tambahan
                      </span>
                    </div>
                    <h3 className="mt-1.5 break-words text-sm font-extrabold text-slate-900 sm:text-base">
                      {supportingMaterial.title}
                    </h3>
                    <p className="mt-0.5 break-words text-xs leading-relaxed text-slate-600">
                      {supportingMaterial.subtitle}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 pt-0.5 sm:pt-0">
                    <span
                      className={`whitespace-nowrap rounded-full px-2.5 py-1 font-mono-timer text-[11px] font-bold ${
                        skbReadiness.supporting.done === skbReadiness.supporting.total &&
                        skbReadiness.supporting.total > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-white text-slate-700 ring-1 ring-slate-200'
                      }`}
                    >
                      {skbReadiness.supporting.done}/{skbReadiness.supporting.total} (
                      {skbReadiness.supporting.percentage}%)
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                        supportingOpen ? 'rotate-180 text-indigo-600' : ''
                      }`}
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {supportingOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="overflow-hidden border-t border-slate-200/80 bg-white"
                    >
                      <div className="space-y-4 p-4 sm:p-5">
                        <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                          <div className="space-y-1 leading-relaxed">
                            <p>
                              <strong>Catatan Pengayaan Opsional:</strong> Konten di bawah ini
                              adalah pengetahuan umum instansi {selectedAgency.shortName}. Progres
                              checklist dicatat <strong>terpisah</strong> dari persentase kesiapan
                              kompetensi jabatan utama, dan soal tambahannya tidak dicampurkan ke
                              Mini-Kuis Gabungan Jabatan.
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {supportingMaterial.disclaimer}
                            </p>
                          </div>
                        </div>

                        {/* Supporting Internal Switcher: Modul Pendukung vs Latihan Tambahan Instansi */}
                        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 sm:inline-grid sm:w-auto">
                          <button
                            type="button"
                            onClick={() => setSupportingSubMode('modules')}
                            className={`skd-tap rounded-lg px-3.5 py-1.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                              supportingSubMode === 'modules'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Modul Pendukung ({supportingMaterial.modules.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setSupportingSubMode('quiz')}
                            className={`skd-tap rounded-lg px-3.5 py-1.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                              supportingSubMode === 'quiz'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Latihan Tambahan Instansi ({supportingMaterial.optionalQuiz.length} Soal)
                          </button>
                        </div>

                        {supportingSubMode === 'modules' ? (
                          <div className="space-y-3">
                            {supportingMaterial.modules.map((mod) => {
                              const expanded = expandedSupportModId === mod.id;
                              const mDone = mod.checklist.filter((c) =>
                                completedSet.has(c.key),
                              ).length;
                              const mTotal = mod.checklist.length;
                              const modQCount = supportingMaterial.optionalQuiz.filter(
                                (q) => q.moduleId === mod.id,
                              ).length;

                              return (
                                <article
                                  key={mod.id}
                                  id={`skb-support-mod-${mod.id}`}
                                  className={`scroll-mt-20 overflow-hidden rounded-xl border bg-white transition-colors ${
                                    expanded
                                      ? 'border-slate-300 shadow-xs'
                                      : 'border-slate-200 hover:border-slate-300'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    aria-expanded={expanded}
                                    onClick={() =>
                                      setExpandedSupportModId((cur) =>
                                        cur === mod.id ? null : mod.id,
                                      )
                                    }
                                    className="flex w-full items-start justify-between gap-3 p-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 sm:items-center sm:p-4"
                                  >
                                    <div className="min-w-0 flex-1">
                                      <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                                        {mod.regulationRef}
                                      </span>
                                      <h4 className="mt-1 break-words text-sm font-extrabold text-slate-900 sm:text-base">
                                        {mod.title}
                                      </h4>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                      <span
                                        className={`rounded-full px-2.5 py-0.5 font-mono-timer text-[11px] font-bold ${
                                          mDone === mTotal && mTotal > 0
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : 'bg-slate-100 text-slate-600'
                                        }`}
                                      >
                                        {mDone}/{mTotal}
                                      </span>
                                      <ChevronDown
                                        className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                                          expanded ? 'rotate-180 text-slate-700' : ''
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
                                        transition={{ duration: 0.18, ease: EASE_OUT }}
                                        className="overflow-hidden border-t border-slate-100"
                                      >
                                        <div className="space-y-4 p-4 sm:p-5">
                                          {mod.summarySections.map((sec) => (
                                            <div
                                              key={sec.heading}
                                              className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5"
                                            >
                                              <h5 className="text-xs font-extrabold uppercase tracking-wide text-slate-800">
                                                {sec.heading}
                                              </h5>
                                              <div className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-[13px]">
                                                <RichContent content={sec.body} />
                                              </div>
                                            </div>
                                          ))}

                                          <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-3.5">
                                            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-900">
                                              <Lightbulb className="h-4 w-4 shrink-0 text-amber-600" />
                                              Poin Penting
                                            </div>
                                            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-amber-950">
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
                                            <h5 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
                                              Checklist Pendukung ({mDone}/{mTotal})
                                            </h5>
                                            <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                              {mod.checklist.map((item) => {
                                                const checked = completedSet.has(item.key);
                                                return (
                                                  <button
                                                    key={item.key}
                                                    type="button"
                                                    aria-pressed={checked}
                                                    onClick={() => handleToggleChecklist(item.key)}
                                                    className={`skd-tap flex items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                                                      checked
                                                        ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                                                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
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

                                          {modQCount > 0 && (
                                            <div className="flex justify-end border-t border-slate-100 pt-3">
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setSupportingQuizModFilter(mod.id);
                                                  setSupportingSubMode('quiz');
                                                }}
                                                className="skd-tap inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                                              >
                                                <BookOpenCheck className="h-3.5 w-3.5 shrink-0" />
                                                Latihan Tambahan Modul Ini ({modQCount})
                                              </button>
                                            </div>
                                          )}
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </article>
                              );
                            })}
                          </div>
                        ) : (
                          <SkbMiniQuizSection
                            quizId={`support-${supportingMaterial.id}`}
                            variant="supporting"
                            title={`Latihan Tambahan Instansi (Opsional) • ${selectedAgency.shortName}`}
                            subtitle="Soal pengayaan konteks instansi saja — terpisah dari Mini-Kuis Gabungan Kompetensi Jabatan dan tidak memengaruhi riwayat SKD."
                            modules={supportingMaterial.modules}
                            questions={supportingMaterial.optionalQuiz}
                            moduleFilter={supportingQuizModFilter}
                            onSelectModuleFilter={(modId) => setSupportingQuizModFilter(modId)}
                            onJumpToModule={(modId) => {
                              setSupportingSubMode('modules');
                              setExpandedSupportModId(modId);
                              window.setTimeout(() => {
                                document
                                  .getElementById(`skb-support-mod-${modId}`)
                                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }, 100);
                            }}
                          />
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            </div>
          ) : (
            <SkbMiniQuizSection
              quizId={`primary-${selectedPosition.id}`}
              variant="primary"
              title={`Mini-Kuis Gabungan • ${selectedPosition.positionLabel}`}
              subtitle="Latihan gabungan lintas seluruh kelompok kompetensi jabatan ini (bukan simulasi CAT penuh dan tidak mencampurkan materi pendukung instansi). Skor lokal & terpisah dari SKD."
              modules={selectedPosition.modules}
              questions={selectedPosition.miniQuiz}
              moduleFilter={quizModuleFilter}
              onSelectModuleFilter={(modId) => {
                setQuizModuleFilter(modId);
                navigateStudyRoute({
                  tab: 'skb',
                  agencyId: selectedAgency.id,
                  positionId: selectedPosition.id,
                  includePositionParam: selectedAgency.positions.length > 1,
                  view: 'quiz',
                  moduleId: modId,
                });
              }}
              onJumpToModule={(modId) => {
                navigateStudyRoute({
                  tab: 'skb',
                  agencyId: selectedAgency.id,
                  positionId: selectedPosition.id,
                  includePositionParam: selectedAgency.positions.length > 1,
                  view: 'modules',
                  moduleId: modId,
                });
              }}
            />
          )}
        </motion.div>
      )}
    </div>
  );
}
