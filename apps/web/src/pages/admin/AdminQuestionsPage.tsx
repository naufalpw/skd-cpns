import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Eye,
  History,
  Image as ImageIcon,
  Plus,
  Search,
  Shuffle,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CANONICAL_LABELS,
  CATEGORIES,
  DEFAULT_EDITION_CODES,
  DEFAULT_EDITION_LABELS,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  QUESTION_STATUSES,
  QUESTION_STATUS_LABELS,
  validateOptionWeightsForCategory,
  type CanonicalLabel,
  type Category,
  type Difficulty,
  type QuestionStatus,
} from '@skd/shared';
import { ApiError, apiFetch, resolveMediaUrl } from '../../api/client';
import type {
  AdminQuestionDetail,
  AdminQuestionListItem,
  TaxonomyResponse,
} from '../../api/types';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { AnimatedModal, SkeletonBlock } from '../../components/ui/MotionPrimitives';
import { RichContent } from '../../components/ui/RichContent';

interface OptionFormRow {
  canonicalLabel: CanonicalLabel;
  optionText: string;
  imageUrl: string;
  scoreWeight: number;
  rationale: string;
}

const MATH_SNIPPETS: Array<{ label: string; snippet: string }> = [
  { label: 'Pecahan', snippet: '$\\dfrac{a}{b}$' },
  { label: 'Akar', snippet: '$\\sqrt{x}$' },
  { label: 'Pangkat', snippet: '$x^2$' },
  { label: 'Rumus Blok', snippet: '\n$$\\frac{a}{b} = c$$\n' },
  { label: 'Tabel', snippet: '\n| $X$ | $Y$ |\n| :---: | :---: |\n| $...$ | $...$ |\n' },
];

interface QuestionFormState {
  category: Category;
  subTopicId: string;
  stem: string;
  imageUrl: string;
  imageAlt: string;
  shuffleOptions: boolean;
  difficulty: Difficulty;
  status: QuestionStatus;
  applicableEditions: string[];
  explanation: string;
  options: OptionFormRow[];
}

function makeDefaultOptions(category: Category): OptionFormRow[] {
  return CANONICAL_LABELS.map((label, idx) => ({
    canonicalLabel: label,
    optionText: '',
    imageUrl: '',
    scoreWeight: category === 'TKP' ? 5 - idx : idx === 0 ? 5 : 0,
    rationale: '',
  }));
}

export function AdminQuestionsPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const [categoryFilter, setCategoryFilter] = useState<Category | ''>('');
  const [editionFilter, setEditionFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<QuestionStatus | ''>('');
  const [includeArchived, setIncludeArchived] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDetail, setEditingDetail] = useState<AdminQuestionDetail | null>(null);
  const [customEditionInput, setCustomEditionInput] = useState('');
  const [form, setForm] = useState<QuestionFormState>({
    category: 'TWK',
    subTopicId: '',
    stem: '',
    imageUrl: '',
    imageAlt: '',
    shuffleOptions: true,
    difficulty: 'medium',
    status: 'published',
    applicableEditions: ['2026'],
    explanation: '',
    options: makeDefaultOptions('TWK'),
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingOptionIdx, setUploadingOptionIdx] = useState<number | null>(null);
  const [showLivePreview, setShowLivePreview] = useState(true);
  const [archiveTargetId, setArchiveTargetId] = useState<string | null>(null);

  const { data: taxonomy } = useQuery({
    queryKey: ['taxonomy'],
    queryFn: () => apiFetch<TaxonomyResponse>('/api/v1/taxonomy'),
  });

  const { data: mediaList, refetch: refetchMedia } = useQuery({
    queryKey: ['admin', 'media'],
    queryFn: () =>
      apiFetch<{ items: Array<{ url: string; filename: string; source: string }> }>(
        '/api/v1/admin/media/figural',
      ),
  });

  const {
    data: listData,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: [
      'admin',
      'questions',
      categoryFilter,
      editionFilter,
      statusFilter,
      includeArchived,
      search,
      page,
    ],
    queryFn: () => {
      const qs = new URLSearchParams();
      if (categoryFilter) qs.set('category', categoryFilter);
      if (editionFilter) qs.set('edition', editionFilter);
      if (statusFilter) qs.set('status', statusFilter);
      if (includeArchived) qs.set('includeArchived', 'true');
      if (search.trim()) qs.set('search', search.trim());
      qs.set('page', String(page));
      qs.set('pageSize', '15');
      return apiFetch<{
        page: number;
        pageSize: number;
        total: number;
        items: AdminQuestionListItem[];
      }>(`/api/v1/admin/questions?${qs.toString()}`);
    },
    placeholderData: keepPreviousData,
  });

  const openEditById = async (id: string) => {
    setFormError(null);
    try {
      const detail = await apiFetch<AdminQuestionDetail>(`/api/v1/admin/questions/${id}`);
      setEditingId(detail.id);
      setEditingDetail(detail);
      setForm({
        category: detail.category,
        subTopicId: detail.subTopicId,
        stem: detail.stem,
        imageUrl: detail.imageUrl ?? '',
        imageAlt: detail.imageAlt ?? '',
        shuffleOptions: detail.shuffleOptions,
        difficulty: detail.difficulty,
        status: detail.status === 'archived' ? 'draft' : detail.status,
        applicableEditions:
          detail.applicableEditions && detail.applicableEditions.length > 0
            ? detail.applicableEditions
            : ['2026'],
        explanation: detail.explanation,
        options: CANONICAL_LABELS.map((lbl, idx) => {
          const found = detail.options.find((o) => o.canonicalLabel === lbl);
          return {
            canonicalLabel: lbl,
            optionText: found?.optionText ?? '',
            imageUrl: found?.imageUrl ?? '',
            scoreWeight: found?.scoreWeight ?? (detail.category === 'TKP' ? 5 - idx : 0),
            rationale: found?.rationale ?? '',
          };
        }),
      });
      setModalOpen(true);
    } catch (err) {
      setBannerMsg(err instanceof ApiError ? err.message : 'Gagal memuat detail soal.');
    }
  };

  // Support deep link /admin/questions?edit=<id> from Reports queue
  useEffect(() => {
    const editParam = searchParams.get('edit');
    if (editParam) {
      void openEditById(editParam);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openCreateModal = () => {
    const defaultSub = taxonomy?.subTopics.find((s) => s.category === 'TWK')?.id ?? '';
    setEditingId(null);
    setEditingDetail(null);
    setFormError(null);
    setCustomEditionInput('');
    setForm({
      category: 'TWK',
      subTopicId: defaultSub,
      stem: '',
      imageUrl: '',
      imageAlt: '',
      shuffleOptions: true,
      difficulty: 'medium',
      status: 'published',
      applicableEditions: ['2026'],
      explanation: '',
      options: makeDefaultOptions('TWK'),
    });
    setModalOpen(true);
  };

  const handleCategoryChange = (nextCat: Category) => {
    const firstSub = taxonomy?.subTopics.find((s) => s.category === nextCat)?.id ?? '';
    setForm((prev) => ({
      ...prev,
      category: nextCat,
      subTopicId: firstSub,
      options: prev.options.map((opt, idx) => ({
        ...opt,
        scoreWeight: nextCat === 'TKP' ? 5 - idx : idx === 0 ? 5 : 0,
      })),
    }));
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        category: form.category,
        subTopicId: form.subTopicId,
        stem: form.stem,
        imageUrl: form.imageUrl.trim() || null,
        imageAlt: form.imageAlt.trim() || null,
        shuffleOptions: form.shuffleOptions,
        difficulty: form.difficulty,
        status: form.status,
        applicableEditions: form.applicableEditions,
        explanation: form.explanation,
        options: form.options.map((o) => ({
          canonicalLabel: o.canonicalLabel,
          optionText: o.optionText,
          imageUrl: o.imageUrl.trim() || null,
          scoreWeight: Number(o.scoreWeight),
          rationale: o.rationale.trim() || null,
        })),
      };

      if (editingId) {
        return apiFetch<{
          revisionCreated: boolean;
          question: AdminQuestionDetail;
        }>(`/api/v1/admin/questions/${editingId}`, {
          method: 'PUT',
          json: payload,
        });
      }
      const created = await apiFetch<AdminQuestionDetail>('/api/v1/admin/questions', {
        method: 'POST',
        json: payload,
      });
      return { revisionCreated: false, question: created };
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['taxonomy'] });
      setModalOpen(false);
      setBannerMsg(
        res.revisionCreated
          ? `Versi v${res.question.version} tersimpan (versi lama diarsipkan).`
          : 'Soal tersimpan.',
      );
    },
    onError: (err) => {
      setFormError(err instanceof ApiError ? err.message : 'Gagal menyimpan soal.');
    },
  });

  const statusMutation = useMutation({
    mutationFn: (vars: { id: string; status: QuestionStatus }) =>
      apiFetch(`/api/v1/admin/questions/${vars.id}/status`, {
        method: 'PATCH',
        json: { status: vars.status },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
      queryClient.invalidateQueries({ queryKey: ['taxonomy'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/v1/admin/questions/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'questions'] });
      queryClient.invalidateQueries({ queryKey: ['taxonomy'] });
      setArchiveTargetId(null);
      setBannerMsg('Soal diarsipkan.');
    },
    onError: (err) => {
      setArchiveTargetId(null);
      setBannerMsg(err instanceof ApiError ? err.message : 'Gagal mengarsipkan soal.');
    },
  });

  const handleUploadFigural = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setFormError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiFetch<{ url: string; filename: string }>(
        '/api/v1/admin/media/figural',
        { method: 'POST', body: fd },
      );
      setForm((prev) => ({
        ...prev,
        imageUrl: res.url,
        imageAlt: prev.imageAlt || `Ilustrasi figural ${res.filename}`,
      }));
      await refetchMedia();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Gagal mengunggah gambar figural.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleUploadOptionImage = async (idx: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingOptionIdx(idx);
    setFormError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiFetch<{ url: string; filename: string }>(
        '/api/v1/admin/media/figural',
        { method: 'POST', body: fd },
      );
      setForm((prev) => {
        const next = [...prev.options];
        next[idx] = { ...next[idx]!, imageUrl: res.url };
        return { ...prev, options: next };
      });
      await refetchMedia();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Gagal mengunggah gambar pilihan.');
    } finally {
      setUploadingOptionIdx(null);
      e.target.value = '';
    }
  };

  const appendSnippet = (field: 'stem' | 'explanation', snippet: string) => {
    setForm((p) => ({
      ...p,
      [field]: `${p[field]}${p[field] && !p[field].endsWith(' ') && !p[field].endsWith('\n') ? ' ' : ''}${snippet}`,
    }));
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!form.subTopicId) {
      setFormError('Pilih materi terlebih dahulu.');
      return;
    }
    if (form.applicableEditions.length === 0) {
      setFormError('Minimal pilih 1 edisi tahun CPNS untuk soal ini.');
      return;
    }
    const weightCheck = validateOptionWeightsForCategory(
      form.category,
      form.options.map((o) => Number(o.scoreWeight)),
    );
    if (!weightCheck.valid) {
      setFormError(weightCheck.error ?? 'Poin pilihan tidak valid.');
      return;
    }
    saveMutation.mutate();
  };

  const toggleEdition = (code: string) => {
    setForm((prev) => {
      const exists = prev.applicableEditions.includes(code);
      const next = exists
        ? prev.applicableEditions.filter((c) => c !== code)
        : [...prev.applicableEditions, code];
      return { ...prev, applicableEditions: next };
    });
  };

  const handleAddCustomEdition = () => {
    const cleaned = customEditionInput.trim();
    if (cleaned.length < 2 || cleaned.length > 32) return;
    setForm((prev) => ({
      ...prev,
      applicableEditions: prev.applicableEditions.includes(cleaned)
        ? prev.applicableEditions
        : [...prev.applicableEditions, cleaned],
    }));
    setCustomEditionInput('');
  };

  const allEditionChoices = [
    ...new Set([...DEFAULT_EDITION_CODES, ...form.applicableEditions]),
  ].sort((a, b) => b.localeCompare(a));

  const filteredSubTopics = (taxonomy?.subTopics ?? []).filter(
    (s) => s.category === form.category,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">Bank Soal</h1>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-800 sm:w-auto"
        >
          <Plus className="h-4 w-4 shrink-0" /> Tambah Soal
        </button>
      </div>

      {bannerMsg && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          <span className="inline-flex min-w-0 items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="break-words">{bannerMsg}</span>
          </span>
          <button type="button" onClick={() => setBannerMsg(null)} className="shrink-0">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 lg:flex lg:flex-wrap lg:items-center lg:gap-2.5 lg:space-y-0">
        <div className="relative w-full lg:min-w-52 lg:flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari soal..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:items-center lg:gap-2">
          <CustomSelect<Category | ''>
            value={categoryFilter}
            onChange={(val) => {
              setCategoryFilter(val);
              setPage(1);
            }}
            ariaLabel="Filter kategori soal"
            options={[
              { value: '', label: 'Semua Kategori' },
              ...CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
            className="w-full lg:w-36"
            buttonClassName="border-slate-200 bg-white font-semibold text-slate-700 hover:border-slate-300"
          />

          <CustomSelect<string>
            value={editionFilter}
            onChange={(val) => {
              setEditionFilter(val);
              setPage(1);
            }}
            ariaLabel="Filter edisi soal"
            options={[
              { value: '', label: 'Semua Edisi' },
              ...DEFAULT_EDITION_CODES.map((ed) => ({
                value: ed,
                label: DEFAULT_EDITION_LABELS[ed] ?? `CPNS ${ed}`,
              })),
            ]}
            className="w-full lg:w-36"
            buttonClassName="border-slate-200 bg-white font-semibold text-slate-700 hover:border-slate-300"
          />

          <CustomSelect<QuestionStatus | ''>
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            ariaLabel="Filter status soal"
            options={[
              { value: '', label: 'Semua Status' },
              ...QUESTION_STATUSES.map((s) => ({
                value: s,
                label: QUESTION_STATUS_LABELS[s],
              })),
            ]}
            className="w-full lg:w-36"
            buttonClassName="border-slate-200 bg-white font-semibold text-slate-700 hover:border-slate-300"
          />
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600">
          <input
            type="checkbox"
            checked={includeArchived}
            onChange={(e) => {
              setIncludeArchived(e.target.checked);
              setPage(1);
            }}
          />
          Tampilkan Arsip
        </label>
      </div>

      {/* Question List (Cards on Mobile, Table on Tablet & Desktop) */}
      <div
        className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-opacity duration-150 ${
          isFetching && listData ? 'opacity-65' : 'opacity-100'
        }`}
      >
        {/* Mobile Card Layout */}
        <div className="divide-y divide-slate-100 md:hidden">
          {isLoading && !listData ? (
            <div className="space-y-3 p-3.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonBlock key={i} className="h-24 w-full rounded-xl" />
              ))}
            </div>
          ) : !listData || listData.items.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-slate-500">
              Tidak ada soal ditemukan.
            </div>
          ) : (
            listData.items.map((q) => (
              <div key={q.id} className="min-w-0 space-y-2.5 p-3.5 text-xs">
                <div className="line-clamp-2 break-words font-medium leading-relaxed text-slate-900">
                  <RichContent content={q.stem} inline />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-indigo-50 px-2 py-0.5 font-bold text-indigo-800">
                    {q.category}
                  </span>
                  <span className="max-w-full rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                    {q.subTopicName}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono-timer font-bold text-slate-700">
                    v{q.version}
                  </span>
                  {q.imageUrl && (
                    <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700">
                      <ImageIcon className="h-3 w-3" /> Figural
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                    <Shuffle className="h-3 w-3" />
                    {q.shuffleOptions ? 'Acak' : 'Tetap'}
                  </span>
                  {(q.applicableEditions ?? ['2026']).map((ed) => (
                    <span
                      key={ed}
                      className="rounded bg-sky-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-800 ring-1 ring-sky-200/70"
                    >
                      {ed}
                    </span>
                  ))}
                  <span className="text-[11px] text-slate-400">• {q.usageCount} sesi</span>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <CustomSelect<QuestionStatus>
                    size="xs"
                    value={q.status}
                    onChange={(val) => statusMutation.mutate({ id: q.id, status: val })}
                    ariaLabel="Ubah status soal"
                    options={QUESTION_STATUSES.map((st) => ({
                      value: st,
                      label: QUESTION_STATUS_LABELS[st],
                    }))}
                    className="w-32 shrink-0"
                    buttonClassName={`font-bold ${
                      q.status === 'published'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : q.status === 'archived'
                          ? 'border-slate-200 bg-slate-100 text-slate-500'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                    }`}
                  />

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void openEditById(q.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    {q.status !== 'archived' && (
                      <button
                        type="button"
                        onClick={() => setArchiveTargetId(q.id)}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Arsipkan"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Tablet & Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Soal</th>
                <th className="px-3 py-3">Kategori / Materi</th>
                <th className="px-3 py-3">Versi & Pilihan</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && !listData ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={5} className="px-4 py-3">
                      <SkeletonBlock className="h-10 w-full rounded-lg" />
                    </td>
                  </tr>
                ))
              ) : !listData || listData.items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    Tidak ada soal ditemukan.
                  </td>
                </tr>
              ) : (
                listData.items.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/70">
                    <td className="max-w-md px-4 py-3.5">
                      <div className="line-clamp-2 font-medium text-slate-900">
                        <RichContent content={q.stem} inline />
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                        {q.imageUrl && (
                          <span className="inline-flex items-center gap-1 text-indigo-600">
                            <ImageIcon className="h-3 w-3" /> Figural
                          </span>
                        )}
                        <span>Dipakai di {q.usageCount} sesi</span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="rounded bg-indigo-50 px-2 py-0.5 font-bold text-indigo-800">
                        {q.category}
                      </span>
                      <div className="mt-1 text-slate-600">{q.subTopicName}</div>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="font-mono-timer font-bold text-slate-800">v{q.version}</div>
                      <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <Shuffle className="h-3 w-3" />
                        {q.shuffleOptions ? 'Acak Pilihan' : 'Urutan Tetap'}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {(q.applicableEditions ?? ['2026']).map((ed) => (
                          <span
                            key={ed}
                            className="rounded bg-sky-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-800 ring-1 ring-sky-200/70"
                          >
                            {ed}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <CustomSelect<QuestionStatus>
                        size="xs"
                        value={q.status}
                        onChange={(val) => statusMutation.mutate({ id: q.id, status: val })}
                        ariaLabel="Ubah status soal"
                        options={QUESTION_STATUSES.map((st) => ({
                          value: st,
                          label: QUESTION_STATUS_LABELS[st],
                        }))}
                        className="w-28"
                        buttonClassName={`font-bold ${
                          q.status === 'published'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : q.status === 'archived'
                              ? 'border-slate-200 bg-slate-100 text-slate-500'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => void openEditById(q.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-bold text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                        {q.status !== 'archived' && (
                          <button
                            type="button"
                            onClick={() => setArchiveTargetId(q.id)}
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Arsipkan"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {listData && listData.total > listData.pageSize && (
          <div className="flex flex-col items-center justify-between gap-2.5 border-t border-slate-100 px-4 py-3 text-xs sm:flex-row">
            <span className="text-slate-500">
              Total {listData.total} soal • Halaman {listData.page} /{' '}
              {Math.ceil(listData.total / listData.pageSize)}
            </span>
            <div className="flex w-full gap-2 sm:w-auto">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 sm:flex-none sm:py-1"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={page * listData.pageSize >= listData.total}
                onClick={() => setPage((p) => p + 1)}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40 sm:flex-none sm:py-1"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Question Modal */}
      <AnimatedModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        overlayClassName="bg-slate-950/60 p-2.5 sm:p-4"
        panelClassName="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <form onSubmit={handleFormSubmit} className="flex max-h-[92vh] flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="min-w-0">
                <h2 className="text-base font-extrabold text-slate-900">
                  {editingId ? `Edit Soal (v${editingDetail?.version ?? 1})` : 'Tambah Soal Baru'}
                </h2>
                {editingDetail && (editingDetail.usageCount > 0 || editingDetail.status === 'published') && (
                  <p className="mt-0.5 text-xs font-medium text-amber-700">
                    Menyimpan akan membuat versi v{editingDetail.version + 1} dan mengarsipkan versi lama.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 text-xs sm:px-6 sm:py-5">
              {formError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="font-bold text-slate-700">Kategori</label>
                  <CustomSelect<Category>
                    value={form.category}
                    onChange={(val) => handleCategoryChange(val)}
                    options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                    className="mt-1"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700">Materi</label>
                  <CustomSelect<string>
                    value={form.subTopicId}
                    onChange={(val) => setForm((p) => ({ ...p, subTopicId: val }))}
                    placeholder="-- Pilih Materi --"
                    options={filteredSubTopics.map((st) => ({
                      value: st.id,
                      label: `${st.name} (${st.code})`,
                    }))}
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700">Status</label>
                  <CustomSelect<QuestionStatus>
                    value={form.status}
                    onChange={(val) => setForm((p) => ({ ...p, status: val }))}
                    options={(['draft', 'review', 'published'] as QuestionStatus[]).map((st) => ({
                      value: st,
                      label: QUESTION_STATUS_LABELS[st],
                    }))}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="font-bold text-slate-700">Kesulitan</label>
                  <CustomSelect<Difficulty>
                    value={form.difficulty}
                    onChange={(val) => setForm((p) => ({ ...p, difficulty: val }))}
                    options={DIFFICULTIES.map((d) => ({
                      value: d,
                      label: DIFFICULTY_LABELS[d],
                    }))}
                    className="mt-1"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={form.shuffleOptions}
                    onChange={(e) => setForm((p) => ({ ...p, shuffleOptions: e.target.checked }))}
                  />
                  <span>
                    <strong>Acak pilihan</strong> (matikan jika pilihan merujuk huruf A–E)
                  </span>
                </label>
              </div>

              {/* Applicable Editions Multi-Select */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <span className="font-bold text-slate-700">Edisi Tahun</span>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {allEditionChoices.map((code) => {
                    const checked = form.applicableEditions.includes(code);
                    return (
                      <label
                        key={code}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                          checked
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleEdition(code)}
                        />
                        {DEFAULT_EDITION_LABELS[code] ?? `CPNS ${code}`}
                      </label>
                    );
                  })}
                  <div className="inline-flex w-full items-center gap-1.5 sm:w-auto">
                    <input
                      type="text"
                      value={customEditionInput}
                      onChange={(e) => setCustomEditionInput(e.target.value)}
                      placeholder="Tahun lain (mis. 2027)"
                      className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] sm:w-36 sm:py-1"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomEdition}
                      className="shrink-0 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 sm:py-1"
                    >
                      + Tambah
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="font-bold text-slate-700">Soal</label>
                  <div className="flex flex-wrap items-center gap-1">
                    {MATH_SNIPPETS.map((s) => (
                      <button
                        key={`stem-${s.label}`}
                        type="button"
                        onClick={() => appendSnippet('stem', s.snippet)}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        + {s.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setShowLivePreview((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                        showLivePreview
                          ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      <Eye className="h-3 w-3" /> Pratinjau
                    </button>
                  </div>
                </div>
                <textarea
                  required
                  minLength={5}
                  rows={3}
                  value={form.stem}
                  onChange={(e) => setForm((p) => ({ ...p, stem: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
                {showLivePreview && form.stem.trim() && (
                  <div className="mt-2 rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 text-xs text-slate-800">
                    <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-indigo-700">
                      Pratinjau Soal
                    </div>
                    <RichContent content={form.stem} />
                  </div>
                )}
              </div>

              {/* Figural Image Section */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-700">Gambar (Opsional, maks. 2 MB)</span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-bold text-indigo-700 shadow-xs ring-1 ring-slate-200 hover:bg-indigo-50">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingImage ? 'Mengunggah...' : 'Unggah Gambar'}
                    <input
                      type="file"
                      accept=".svg,.png,.jpg,.jpeg,.webp"
                      onChange={handleUploadFigural}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                    placeholder="/media/assets/figural/... atau URL https://..."
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                  />
                  <CustomSelect<string>
                    size="xs"
                    value=""
                    placeholder="-- Atau pilih aset figural tersedia --"
                    onChange={(val) => {
                      if (val) setForm((p) => ({ ...p, imageUrl: val }));
                    }}
                    options={(mediaList?.items ?? []).map((m) => ({
                      value: m.url,
                      label: `[${m.source}] ${m.filename}`,
                    }))}
                    minMenuWidth={240}
                  />
                </div>

                {form.imageUrl && (
                  <div className="mt-2.5 flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-3">
                    <img
                      src={resolveMediaUrl(form.imageUrl) ?? ''}
                      alt={form.imageAlt || 'Pratinjau gambar'}
                      className="h-20 rounded-lg border border-slate-200 bg-white p-1"
                    />
                    <input
                      type="text"
                      value={form.imageAlt}
                      onChange={(e) => setForm((p) => ({ ...p, imageAlt: e.target.value }))}
                      placeholder="Teks alternatif gambar (aksesibilitas)"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 sm:flex-1"
                    />
                  </div>
                )}
              </div>

              {/* Options A-E */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-bold text-slate-700">
                    Pilihan A–E ({form.category === 'TKP' ? 'Poin 1–5 unik' : 'Satu benar +5'})
                  </span>
                </div>
                <div className="space-y-2.5">
                  {form.options.map((opt, idx) => (
                    <div
                      key={opt.canonicalLabel}
                      className="rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-extrabold text-white">
                          {opt.canonicalLabel}
                        </span>
                        <input
                          required
                          type="text"
                          value={opt.optionText}
                          onChange={(e) =>
                            setForm((p) => {
                              const next = [...p.options];
                              next[idx] = { ...next[idx]!, optionText: e.target.value };
                              return { ...p, options: next };
                            })
                          }
                          placeholder={`Teks pilihan ${opt.canonicalLabel}`}
                          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                        />

                        {form.category === 'TKP' ? (
                          <CustomSelect<string>
                            size="xs"
                            value={String(opt.scoreWeight)}
                            ariaLabel={`Poin pilihan ${opt.canonicalLabel}`}
                            onChange={(val) =>
                              setForm((p) => {
                                const next = [...p.options];
                                next[idx] = {
                                  ...next[idx]!,
                                  scoreWeight: Number(val),
                                };
                                return { ...p, options: next };
                              })
                            }
                            options={[5, 4, 3, 2, 1].map((w) => ({
                              value: String(w),
                              label: `Poin ${w}`,
                            }))}
                            className="w-24 shrink-0"
                            buttonClassName="border-slate-300 bg-slate-50 font-bold text-slate-800"
                          />
                        ) : (
                          <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-2.5 py-1.5 font-bold">
                            <input
                              type="radio"
                              name="twkTiuCorrect"
                              checked={opt.scoreWeight === 5}
                              onChange={() =>
                                setForm((p) => ({
                                  ...p,
                                  options: p.options.map((row, rIdx) => ({
                                    ...row,
                                    scoreWeight: rIdx === idx ? 5 : 0,
                                  })),
                                }))
                              }
                            />
                            Benar (+5)
                          </label>
                        )}
                      </div>

                      <input
                        type="text"
                        value={opt.rationale}
                        onChange={(e) =>
                          setForm((p) => {
                            const next = [...p.options];
                            next[idx] = { ...next[idx]!, rationale: e.target.value };
                            return { ...p, options: next };
                          })
                        }
                        placeholder={
                          form.category === 'TKP'
                            ? `Alasan singkat poin pilihan ${opt.canonicalLabel} (opsional)`
                            : `Alasan mengapa pilihan ${opt.canonicalLabel} benar/keliru (opsional)`
                        }
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px]"
                      />

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {opt.imageUrl && (
                          <img
                            src={resolveMediaUrl(opt.imageUrl) ?? ''}
                            alt={`Pilihan ${opt.canonicalLabel}`}
                            className="h-10 w-10 rounded border border-slate-200 bg-white p-0.5 object-contain"
                          />
                        )}
                        <input
                          type="text"
                          value={opt.imageUrl}
                          onChange={(e) =>
                            setForm((p) => {
                              const next = [...p.options];
                              next[idx] = { ...next[idx]!, imageUrl: e.target.value };
                              return { ...p, options: next };
                            })
                          }
                          placeholder={`Gambar pilihan ${opt.canonicalLabel} (opsional: /media/assets/figural/options/...)`}
                          className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] sm:flex-1"
                        />
                        <CustomSelect<string>
                          size="xs"
                          value=""
                          placeholder="Pilih aset..."
                          ariaLabel={`Pilih aset gambar pilihan ${opt.canonicalLabel}`}
                          onChange={(val) => {
                            if (!val) return;
                            setForm((p) => {
                              const next = [...p.options];
                              next[idx] = { ...next[idx]!, imageUrl: val };
                              return { ...p, options: next };
                            });
                          }}
                          options={(mediaList?.items ?? []).map((m) => ({
                            value: m.url,
                            label: m.filename,
                          }))}
                          className="min-w-0 flex-1 sm:w-44 sm:flex-none"
                          minMenuWidth={220}
                          buttonClassName="border-slate-200 bg-white text-slate-700"
                        />
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-50">
                          <Upload className="h-3 w-3" />
                          {uploadingOptionIdx === idx ? '...' : 'Unggah'}
                          <input
                            type="file"
                            accept=".svg,.png,.jpg,.jpeg,.webp"
                            onChange={(e) => void handleUploadOptionImage(idx, e)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="font-bold text-slate-700">Pembahasan</label>
                  <div className="flex flex-wrap items-center gap-1">
                    {MATH_SNIPPETS.map((s) => (
                      <button
                        key={`exp-${s.label}`}
                        type="button"
                        onClick={() => appendSnippet('explanation', s.snippet)}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        + {s.label}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  required
                  minLength={5}
                  rows={3}
                  value={form.explanation}
                  onChange={(e) => setForm((p) => ({ ...p, explanation: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
                {showLivePreview && form.explanation.trim() && (
                  <div className="mt-2 rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 text-xs text-slate-800">
                    <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-indigo-700">
                      Pratinjau Pembahasan
                    </div>
                    <RichContent content={form.explanation} />
                  </div>
                )}
              </div>

              {editingDetail && editingDetail.versions.length > 1 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center gap-1.5 font-bold text-slate-700">
                    <History className="h-3.5 w-3.5" /> Riwayat Versi Soal Ini
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {editingDetail.versions.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => void openEditById(v.id)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                          v.id === editingDetail.id
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        v{v.version} ({QUESTION_STATUS_LABELS[v.status]})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-slate-100 px-4 py-3.5 sm:flex sm:justify-end sm:px-6 sm:py-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 sm:w-auto"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="w-full rounded-xl bg-indigo-700 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-60 sm:w-auto"
              >
                {saveMutation.isPending
                  ? 'Menyimpan...'
                  : editingId
                    ? 'Simpan Perubahan'
                    : 'Tambah Soal'}
              </button>
            </div>
          </form>
      </AnimatedModal>
      <ConfirmDialog
        open={archiveTargetId !== null}
        title="Arsipkan Soal?"
        description="Soal akan dipindahkan ke arsip. Riwayat peserta yang sudah pernah mengerjakan tetap terjaga."
        confirmLabel="Arsipkan"
        cancelLabel="Batal"
        variant="danger"
        loading={deleteMutation.isPending}
        onCancel={() => setArchiveTargetId(null)}
        onConfirm={() => {
          if (archiveTargetId) {
            deleteMutation.mutate(archiveTargetId);
          }
        }}
      />
    </div>
  );
}
