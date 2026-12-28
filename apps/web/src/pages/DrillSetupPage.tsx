import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BookOpenCheck,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  Lock,
  Play,
  ShieldAlert,
  Square,
} from 'lucide-react';
import { CATEGORIES, type Category } from '@skd/shared';
import { apiFetch, getFriendlyErrorMessage } from '../api/client';
import type { TaxonomyResponse } from '../api/types';
import { SkeletonBlock, SlidingPill } from '../components/ui/MotionPrimitives';
import { QueryErrorBanner } from '../components/ui/QueryErrorBanner';
import { useAuth } from '../context/AuthContext';

export function DrillSetupPage() {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialSubTopicId = searchParams.get('subTopicId');
  const initialCategory = searchParams.get('category') as Category | null;
  const initialEdition = searchParams.get('edition');

  const [selectedEdition, setSelectedEdition] = useState<string>(
    initialEdition && initialEdition.trim() ? initialEdition.trim() : 'ALL',
  );
  const [selectedCategory, setSelectedCategory] = useState<Category | 'ALL'>(
    initialCategory && CATEGORIES.includes(initialCategory) ? initialCategory : 'ALL',
  );
  const [selectedSubTopicIds, setSelectedSubTopicIds] = useState<string[]>(
    initialSubTopicId ? [initialSubTopicId] : [],
  );
  const [questionCount, setQuestionCount] = useState(10);
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [error, setError] = useState<string | null>(null);

  const {
    data: taxonomy,
    isLoading,
    isFetching,
    error: taxonomyError,
    refetch: refetchTaxonomy,
  } = useQuery({
    queryKey: ['taxonomy', selectedEdition],
    queryFn: () =>
      apiFetch<TaxonomyResponse>(
        selectedEdition !== 'ALL'
          ? `/api/v1/taxonomy?edition=${encodeURIComponent(selectedEdition)}`
          : '/api/v1/taxonomy',
      ),
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (initialSubTopicId && taxonomy) {
      const found = taxonomy.subTopics.find((s) => s.id === initialSubTopicId);
      if (found && found.publishedCount > 0) {
        setSelectedCategory(found.category);
        setSelectedSubTopicIds([found.id]);
      }
    }
  }, [initialSubTopicId, taxonomy]);

  const availablePoolCount = (() => {
    if (!taxonomy) return 0;
    if (selectedSubTopicIds.length > 0) {
      return taxonomy.subTopics
        .filter((st) => selectedSubTopicIds.includes(st.id))
        .reduce((acc, st) => acc + st.publishedCount, 0);
    }
    if (selectedCategory !== 'ALL') {
      return taxonomy.categoryTotals[selectedCategory] ?? 0;
    }
    return taxonomy.totalPublished;
  })();

  const sliderMax = availablePoolCount > 0 ? Math.min(110, availablePoolCount) : 110;
  const sliderMin = Math.min(3, sliderMax);
  const effectiveQuestionCount = Math.min(sliderMax, Math.max(sliderMin, questionCount));

  useEffect(() => {
    setQuestionCount((prev) => Math.min(sliderMax, Math.max(sliderMin, prev)));
  }, [sliderMax, sliderMin]);

  const startDrillMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ sessionId: string }>('/api/v1/sessions', {
        method: 'POST',
        json: {
          mode: 'drill',
          editionCode: selectedEdition !== 'ALL' ? selectedEdition : undefined,
          category:
            selectedSubTopicIds.length === 0 && selectedCategory !== 'ALL'
              ? selectedCategory
              : undefined,
          subTopicIds: selectedSubTopicIds.length > 0 ? selectedSubTopicIds : undefined,
          questionCount: effectiveQuestionCount,
          durationMinutes,
          instantFeedback: false,
        },
      }),
    onSuccess: (res) => {
      navigate(`/exam/${res.sessionId}`);
    },
    onError: (err) => {
      setError(getFriendlyErrorMessage(err, 'Gagal memulai sesi latihan.'));
    },
  });

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-3.5 py-6 sm:px-6 sm:py-10">
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
            <SkeletonBlock className="h-11 w-11 rounded-xl" />
            <div className="space-y-2">
              <SkeletonBlock className="h-6 w-36" />
              <SkeletonBlock className="h-4 w-56" />
            </div>
          </div>
          <SkeletonBlock className="h-12 w-full rounded-xl" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <SkeletonBlock className="h-16 w-full rounded-xl" />
            <SkeletonBlock className="h-16 w-full rounded-xl" />
            <SkeletonBlock className="h-16 w-full rounded-xl" />
            <SkeletonBlock className="h-16 w-full rounded-xl" />
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonBlock key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-indigo-600" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">Perlu Masuk</h1>
          <p className="mt-2 text-sm text-slate-600">
            Masuk untuk menggunakan fitur latihan soal.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/auth?next=%2Fdrill"
              className="rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-800"
            >
              Masuk
            </Link>
            <Link
              to="/briefing/mini_tryout"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Mini-Tryout
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const visibleSubTopics = (taxonomy?.subTopics ?? []).filter((st) =>
    selectedCategory === 'ALL' ? true : st.category === selectedCategory,
  );

  const toggleSubTopic = (id: string) => {
    setSelectedSubTopicIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="mx-auto max-w-4xl px-3.5 py-6 sm:px-6 sm:py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
        <div className="flex items-start gap-3 border-b border-slate-100 pb-4 sm:pb-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 sm:h-11 sm:w-11">
            <BookOpenCheck className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">Latihan Soal</h1>
            <p className="mt-0.5 text-xs text-slate-600 sm:mt-1 sm:text-sm">
              Pilih edisi, kategori, materi, dan jumlah soal.
            </p>
          </div>
        </div>

        {/* Full Simulation Shortcut Banner */}
        <div className="mt-4 flex flex-col items-start justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/60 px-3.5 py-3 text-xs sm:mt-5 sm:flex-row sm:items-center sm:gap-3 sm:px-4">
          <div className="flex items-start gap-2 text-indigo-950 sm:items-center">
            <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700 sm:mt-0" />
            <span>Ingin ujian lengkap standar BKN (110 soal, 100 menit, batas lulus)?</span>
          </div>
          <Link
            to={
              selectedEdition !== 'ALL'
                ? `/briefing/full_cat?edition=${encodeURIComponent(selectedEdition)}`
                : '/briefing/full_cat'
            }
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-bold text-indigo-700 hover:underline"
          >
            Buka Simulasi Penuh <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Edition Filter Row */}
        <div className="mt-6">
          <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
            1. Edisi Tahun
          </label>
          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {[
              { editionCode: 'ALL', editionLabel: 'Semua Edisi' },
              ...(taxonomy?.editions && taxonomy.editions.length > 0
                ? taxonomy.editions
                : [
                    { editionCode: '2026', editionLabel: 'CPNS 2026' },
                    { editionCode: '2024', editionLabel: 'CPNS 2024' },
                    { editionCode: '2019', editionLabel: 'CPNS 2019' },
                  ]),
            ].map((ed) => {
              const active = selectedEdition === ed.editionCode;
              return (
                <button
                  key={ed.editionCode}
                  type="button"
                  onClick={() => {
                    setSelectedEdition(ed.editionCode);
                    setSelectedSubTopicIds([]);
                    setError(null);
                  }}
                  className={`skd-tap relative isolate whitespace-nowrap rounded-xl border px-3 py-2 text-center text-xs font-bold sm:px-3.5 ${
                    active
                      ? 'border-indigo-600 text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40'
                  }`}
                >
                  {active && (
                    <SlidingPill
                      layoutId="drill-edition-pill"
                      className="absolute inset-0 z-0 rounded-[11px] bg-indigo-700"
                    />
                  )}
                  <span className="relative z-10">{ed.editionLabel}</span>
                </button>
              );
            })}
          </div>
          {selectedEdition === '2019' && (
            <p className="mt-2 text-[11px] text-slate-500">
              CPNS 2019 tidak mencakup Anti Radikalisme.
            </p>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-6">
          <label className="text-xs font-bold uppercase tracking-wide text-slate-500">
            2. Kategori
          </label>
          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(['ALL', ...CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              const count =
                cat === 'ALL'
                  ? taxonomy?.totalPublished ?? 0
                  : taxonomy?.categoryTotals[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setSelectedSubTopicIds([]);
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-left transition sm:px-3.5 sm:py-3 ${
                    active
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-100'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-sm font-bold">{cat === 'ALL' ? 'Semua' : cat}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    {count} soal
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sub-Topics Multi-Select */}
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wide text-slate-500">
              3. Materi (Opsional)
            </label>
            {selectedSubTopicIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedSubTopicIds([])}
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                Reset ({selectedSubTopicIds.length})
              </button>
            )}
          </div>

          {isLoading && !taxonomy ? (
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonBlock key={i} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : taxonomyError && !taxonomy ? (
            <QueryErrorBanner
              error={taxonomyError}
              title="Gagal memuat daftar materi"
              onRetry={() => void refetchTaxonomy()}
              retrying={isFetching}
              className="mt-3"
            />
          ) : (
            <div
              className={`mt-3 grid gap-2 transition-opacity duration-150 sm:grid-cols-2 lg:grid-cols-3 ${
                isFetching ? 'opacity-65' : 'opacity-100'
              }`}
            >
              {visibleSubTopics.map((st) => {
                const checked = selectedSubTopicIds.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    disabled={st.publishedCount === 0}
                    onClick={() => toggleSubTopic(st.id)}
                    className={`skd-tap flex items-start gap-2.5 rounded-xl border p-3 text-left disabled:opacity-45 ${
                      checked
                        ? 'border-indigo-600 bg-indigo-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="line-clamp-2 text-xs font-bold leading-snug text-slate-900">
                          {st.name}
                        </span>
                        <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                          {st.category}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {st.publishedCount} soal
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Count, Duration, Instant Feedback */}
        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-bold text-slate-700" htmlFor="qCount">
                Jumlah Soal ({effectiveQuestionCount})
              </label>
              <div className="flex flex-wrap gap-1.5">
                {Array.from(
                  new Set([
                    ...[10, 30, 50, 110].filter((n) => n >= sliderMin && n <= sliderMax),
                    ...(sliderMax > sliderMin ? [sliderMax] : []),
                  ]),
                )
                  .sort((a, b) => a - b)
                  .map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQuestionCount(preset)}
                      className={`skd-tap min-w-9 rounded-md px-2 py-1 text-[11px] font-bold sm:py-0.5 ${
                        effectiveQuestionCount === preset
                          ? 'bg-indigo-700 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
              </div>
            </div>
            <input
              id="qCount"
              type="range"
              min={sliderMin}
              max={sliderMax}
              disabled={sliderMax <= sliderMin}
              value={effectiveQuestionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-700"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>{sliderMin} soal</span>
              <span>{Math.round((sliderMin + sliderMax) / 2)} soal</span>
              <span>{sliderMax} soal</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700" htmlFor="durMin">
              Durasi ({durationMinutes} menit)
            </label>
            <input
              id="durMin"
              type="range"
              min={5}
              max={100}
              step={5}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-700"
            />
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>5 mnt</span>
              <span>50 mnt</span>
              <span>100 mnt</span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 text-xs text-indigo-950">
          <Lock className="h-4 w-4 shrink-0 text-indigo-700" />
          <span>
            Urutan soal disusun per kategori (TWK → TIU → TKP). Jawaban dan pembahasan terbuka
            setelah selesai.
          </span>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            disabled={startDrillMutation.isPending}
            onClick={() => startDrillMutation.mutate()}
            className="skd-tap inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-700/20 hover:bg-indigo-800 disabled:opacity-60 sm:w-auto"
          >
            <Play className="h-4 w-4 fill-current" />
            {startDrillMutation.isPending ? 'Menyiapkan...' : 'Mulai Latihan'}
          </button>
        </div>
      </div>
    </div>
  );
}
