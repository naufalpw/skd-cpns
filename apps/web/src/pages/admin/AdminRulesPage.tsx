import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, Edit3, Plus, Power, X } from 'lucide-react';
import { CATEGORIES, type BlueprintConfig, type Category, type ExamRuleMode } from '@skd/shared';
import { ApiError, apiFetch } from '../../api/client';
import type { ExamRuleDto, TaxonomyResponse } from '../../api/types';
import { CustomSelect } from '../../components/ui/CustomSelect';
import { AnimatedModal, SkeletonBlock } from '../../components/ui/MotionPrimitives';

interface RuleFormState {
  name: string;
  description: string;
  mode: ExamRuleMode;
  editionCode: string;
  editionLabel: string;
  editionHighlightsText: string;
  durationMinutes: number;
  effectivePeriod: string;
  isActive: boolean;
  passingGrades: Record<Category, number>;
  subTopicQuotas: Record<string, number>;
}

export function AdminRulesPage() {
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<RuleFormState>({
    name: '',
    description: '',
    mode: 'full_cat',
    editionCode: '2026',
    editionLabel: 'CPNS 2026',
    editionHighlightsText: '',
    durationMinutes: 100,
    effectivePeriod: 'Konfigurasi Periode Baru',
    isActive: false,
    passingGrades: { TWK: 65, TIU: 80, TKP: 166 },
    subTopicQuotas: {},
  });

  const { data: taxonomy } = useQuery({
    queryKey: ['taxonomy'],
    queryFn: () => apiFetch<TaxonomyResponse>('/api/v1/taxonomy'),
  });

  const { data: rulesData, isLoading } = useQuery({
    queryKey: ['admin', 'rules'],
    queryFn: () => apiFetch<{ items: ExamRuleDto[] }>('/api/v1/admin/rules'),
  });

  const openCreate = () => {
    const initialQuotas: Record<string, number> = {};
    for (const st of taxonomy?.subTopics ?? []) {
      initialQuotas[st.code] = 1;
    }
    setEditingRuleId(null);
    setFormError(null);
    setForm({
      name: '',
      description: '',
      mode: 'full_cat',
      editionCode: '2026',
      editionLabel: 'CPNS 2026',
      editionHighlightsText: '',
      durationMinutes: 100,
      effectivePeriod: 'Konfigurasi Contoh (Dapat Diubah)',
      isActive: false,
      passingGrades: { TWK: 65, TIU: 80, TKP: 166 },
      subTopicQuotas: initialQuotas,
    });
    setModalOpen(true);
  };

  const openEdit = (rule: ExamRuleDto) => {
    const quotas: Record<string, number> = {};
    for (const st of taxonomy?.subTopics ?? []) {
      quotas[st.code] = rule.blueprintConfig.categories[st.category].subTopics[st.code] ?? 0;
    }
    setEditingRuleId(rule.id);
    setFormError(null);
    setForm({
      name: rule.name,
      description: rule.description ?? '',
      mode: rule.mode,
      editionCode: rule.editionCode ?? '2026',
      editionLabel: rule.editionLabel ?? `CPNS ${rule.editionCode ?? '2026'}`,
      editionHighlightsText: (rule.editionHighlights ?? []).join('\n'),
      durationMinutes: rule.durationMinutes,
      effectivePeriod: rule.effectivePeriod ?? '',
      isActive: rule.isActive,
      passingGrades: {
        TWK: rule.blueprintConfig.categories.TWK.passingGrade,
        TIU: rule.blueprintConfig.categories.TIU.passingGrade,
        TKP: rule.blueprintConfig.categories.TKP.passingGrade,
      },
      subTopicQuotas: quotas,
    });
    setModalOpen(true);
  };

  const buildBlueprintFromForm = (): BlueprintConfig => {
    const buildCat = (cat: Category) => {
      const sts = (taxonomy?.subTopics ?? []).filter((s) => s.category === cat);
      const subTopics: Record<string, number> = {};
      let sum = 0;
      for (const st of sts) {
        const val = Math.max(0, Number(form.subTopicQuotas[st.code] ?? 0));
        if (val > 0) {
          subTopics[st.code] = val;
          sum += val;
        }
      }
      return {
        count: sum,
        passingGrade: Math.max(0, Number(form.passingGrades[cat] ?? 0)),
        subTopics,
      };
    };

    return {
      categories: {
        TWK: buildCat('TWK'),
        TIU: buildCat('TIU'),
        TKP: buildCat('TKP'),
      },
    };
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const blueprintConfig = buildBlueprintFromForm();
      const editionHighlights = form.editionHighlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const payload = {
        name: form.name,
        description: form.description || null,
        mode: form.mode,
        editionCode: form.editionCode.trim() || '2026',
        editionLabel: form.editionLabel.trim() || `CPNS ${form.editionCode.trim() || '2026'}`,
        editionHighlights,
        durationMinutes: Number(form.durationMinutes),
        effectivePeriod: form.effectivePeriod || null,
        isActive: form.isActive,
        blueprintConfig,
      };
      if (editingRuleId) {
        return apiFetch(`/api/v1/admin/rules/${editingRuleId}`, {
          method: 'PUT',
          json: payload,
        });
      }
      return apiFetch('/api/v1/admin/rules', { method: 'POST', json: payload });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'rules'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['rules', 'active'] });
      setModalOpen(false);
    },
    onError: (err) => {
      setFormError(err instanceof ApiError ? err.message : 'Gagal menyimpan aturan.');
    },
  });

  const activateMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/v1/admin/rules/${id}/activate`, { method: 'PATCH' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'rules'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['rules', 'active'] });
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    saveMutation.mutate();
  };

  const previewBlueprint = buildBlueprintFromForm();
  const previewTotal =
    previewBlueprint.categories.TWK.count +
    previewBlueprint.categories.TIU.count +
    previewBlueprint.categories.TKP.count;

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">Aturan Ujian</h1>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-800 sm:w-auto"
        >
          <Plus className="h-4 w-4 shrink-0" /> Buat Aturan
        </button>
      </div>

      {isLoading && !rulesData ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-36 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {rulesData?.items.map((rule) => (
            <div
              key={rule.id}
              className={`rounded-2xl border bg-white p-4 shadow-xs sm:p-5 ${
                rule.isActive ? 'border-emerald-300 ring-1 ring-emerald-200' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-start sm:gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      {rule.editionLabel ?? `CPNS ${rule.editionCode}`}
                    </span>
                    <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-indigo-800">
                      {rule.mode === 'full_cat' ? 'Simulasi Penuh' : 'Mini-Tryout'}
                    </span>
                    {rule.isActive ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> AKTIF
                      </span>
                    ) : (
                      <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
                        Nonaktif
                      </span>
                    )}
                    {rule.effectivePeriod && (
                      <span className="break-words text-xs text-slate-500">
                        • {rule.effectivePeriod}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 break-words text-base font-extrabold text-slate-900">
                    {rule.name}
                  </h2>
                  {rule.description && (
                    <p className="mt-1 break-words text-xs text-slate-600">{rule.description}</p>
                  )}
                  {rule.editionHighlights && rule.editionHighlights.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {rule.editionHighlights.map((hl) => (
                        <span
                          key={hl}
                          className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-900 ring-1 ring-sky-200/70"
                        >
                          {hl}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex w-full shrink-0 gap-2 sm:w-auto">
                  {!rule.isActive && (
                    <button
                      type="button"
                      disabled={activateMutation.isPending}
                      onClick={() => activateMutation.mutate(rule.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 sm:flex-none sm:py-1.5"
                    >
                      <Power className="h-3.5 w-3.5 shrink-0" /> Aktifkan
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(rule)}
                    className="inline-flex flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:flex-none sm:py-1.5"
                  >
                    <Edit3 className="h-3.5 w-3.5 shrink-0" /> Edit
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4 sm:grid-cols-4 sm:gap-3">
                <div className="rounded-xl bg-slate-50 p-3 text-xs">
                  <div className="text-slate-500">Durasi & Total</div>
                  <div className="mt-0.5 font-mono-timer font-extrabold text-slate-900">
                    {rule.durationMinutes} menit • {rule.totalQuestions} soal
                  </div>
                </div>
                {CATEGORIES.map((cat) => {
                  const cfg = rule.blueprintConfig.categories[cat];
                  return (
                    <div key={cat} className="rounded-xl bg-slate-50 p-3 text-xs">
                      <div className="font-bold text-slate-800">
                        {cat}: {cfg.count} soal
                      </div>
                      <div className="mt-0.5 text-emerald-700 font-semibold">
                        Batas Lulus: {cfg.passingGrade}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Rule Modal */}
      <AnimatedModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        overlayClassName="bg-slate-950/60 p-2.5 sm:p-4"
        panelClassName="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <form onSubmit={handleSubmit} className="flex max-h-[92vh] flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5 sm:px-6 sm:py-4">
              <h2 className="text-base font-extrabold text-slate-900">
                {editingRuleId ? 'Edit Aturan' : 'Buat Aturan'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 text-xs sm:px-6 sm:py-5">
              {formError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700">Nama</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Contoh: SKD CPNS 2026"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700">Kode Edisi</label>
                  <input
                    required
                    type="text"
                    value={form.editionCode}
                    onChange={(e) => setForm((p) => ({ ...p, editionCode: e.target.value }))}
                    placeholder="2026"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700">Label Edisi</label>
                  <input
                    required
                    type="text"
                    value={form.editionLabel}
                    onChange={(e) => setForm((p) => ({ ...p, editionLabel: e.target.value }))}
                    placeholder="CPNS 2026"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700">Mode</label>
                  <CustomSelect<ExamRuleMode>
                    value={form.mode}
                    onChange={(val) => setForm((p) => ({ ...p, mode: val }))}
                    options={[
                      { value: 'full_cat', label: 'Simulasi Penuh' },
                      { value: 'mini_tryout', label: 'Mini-Tryout' },
                    ]}
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700">Durasi (Menit)</label>
                  <input
                    required
                    type="number"
                    min={1}
                    max={300}
                    value={form.durationMinutes}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, durationMinutes: Number(e.target.value) }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700">Periode / Regulasi</label>
                  <input
                    type="text"
                    value={form.effectivePeriod}
                    onChange={(e) => setForm((p) => ({ ...p, effectivePeriod: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>

                <label className="mt-5 flex cursor-pointer items-center gap-2 font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                  />
                  Aktifkan untuk mode & edisi ini
                </label>
              </div>

              <div>
                <label className="font-bold text-slate-700">Sorotan (per baris)</label>
                <textarea
                  rows={3}
                  value={form.editionHighlightsText}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, editionHighlightsText: e.target.value }))
                  }
                  placeholder={'Penalaran Induktif\nMatriks Figural 3x3'}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700">Deskripsi</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              {/* Blueprint Sub-Topic Quotas & Passing Grades */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <span className="font-extrabold text-slate-900">Kuota & Batas Lulus</span>
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono-timer font-bold text-indigo-800">
                    Total Soal: {previewTotal} (Maks Skor: {previewTotal * 5})
                  </span>
                </div>

                {CATEGORIES.map((cat) => {
                  const catSubTopics = (taxonomy?.subTopics ?? []).filter(
                    (s) => s.category === cat,
                  );
                  const catSum = previewBlueprint.categories[cat].count;
                  return (
                    <div
                      key={cat}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-slate-900">
                          {cat} — Total {catSum} soal
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="font-bold text-slate-600">Batas Lulus {cat}:</label>
                          <input
                            type="number"
                            min={0}
                            max={1000}
                            value={form.passingGrades[cat]}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                passingGrades: {
                                  ...p.passingGrades,
                                  [cat]: Number(e.target.value),
                                },
                              }))
                            }
                            className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono-timer font-bold"
                          />
                        </div>
                      </div>

                      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {catSubTopics.map((st) => (
                          <div
                            key={st.code}
                            className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2"
                          >
                            <span className="truncate font-medium text-slate-700">{st.name}</span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={form.subTopicQuotas[st.code] ?? 0}
                              onChange={(e) =>
                                setForm((p) => ({
                                  ...p,
                                  subTopicQuotas: {
                                    ...p.subTopicQuotas,
                                    [st.code]: Number(e.target.value),
                                  },
                                }))
                              }
                              className="w-16 rounded border border-slate-300 px-2 py-1 text-right font-mono-timer font-bold"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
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
                {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Aturan'}
              </button>
            </div>
          </form>
      </AnimatedModal>
    </div>
  );
}
