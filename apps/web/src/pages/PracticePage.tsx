import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen, Info, ShieldAlert } from 'lucide-react';
import { CustomSelect } from '../components/ui/CustomSelect';
import { SlidingPill } from '../components/ui/MotionPrimitives';
import { SKB_AGENCIES } from '../data/study-modules-skb';
import { DrillSetupPage } from './DrillSetupPage';
import { SkbMiniQuizSection } from './StudyHubPage';

export function PracticePage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const isSkb = params.get('tab') === 'skb';
  const agency = SKB_AGENCIES.find((item) => item.id === params.get('agency')) ?? SKB_AGENCIES[0]!;
  const position =
    agency.positions.find((item) => item.id === params.get('position')) ?? agency.positions[0]!;
  const supporting = params.get('section') === 'pendukung';
  const modules = supporting ? agency.supportingMaterial.modules : position.modules;
  const questions = supporting ? agency.supportingMaterial.optionalQuiz : position.miniQuiz;
  const moduleId = modules.some((item) => item.id === params.get('module'))
    ? params.get('module')
    : null;

  const change = (values: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(values).forEach(([key, value]) => {
      if (value === null) next.delete(key);
      else next.set(key, value);
    });
    setParams(next, { replace: false });
  };

  return (
    <div>
      {/* Unified SKD / SKB Practice Switcher */}
      <div className="mx-auto max-w-5xl px-3.5 pt-6 sm:px-6">
        <div
          role="tablist"
          aria-label="Pilih jenis latihan soal"
          className="grid w-full max-w-md grid-cols-2 rounded-xl bg-slate-100 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isSkb}
            onClick={() => change({ tab: null, agency: null, position: null, section: null, module: null })}
            className={`skd-tap relative isolate rounded-lg px-4 py-2.5 text-sm font-bold transition ${
              !isSkb ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {!isSkb && (
              <SlidingPill
                layoutId="practice-track-pill"
                className="absolute inset-0 z-0 rounded-lg bg-white shadow-xs"
              />
            )}
            <span className="relative z-10">Latihan SKD</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={isSkb}
            onClick={() => change({ tab: 'skb' })}
            className={`skd-tap relative isolate rounded-lg px-4 py-2.5 text-sm font-bold transition ${
              isSkb ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {isSkb && (
              <SlidingPill
                layoutId="practice-track-pill"
                className="absolute inset-0 z-0 rounded-lg bg-white shadow-xs"
              />
            )}
            <span className="relative z-10">Latihan SKB</span>
          </button>
        </div>
      </div>

      {!isSkb ? (
        <DrillSetupPage />
      ) : (
        <main className="mx-auto max-w-5xl space-y-5 px-3.5 py-6 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Latihan Soal SKB</h1>
              <p className="mt-1 text-sm text-slate-600">
                Pilih instansi, formasi, dan topik latihan. Pembahasan langsung muncul setelah Anda memilih jawaban.
              </p>
            </div>
            <Link
              to={`/materi?learn=skb&agency=${encodeURIComponent(agency.id)}&position=${encodeURIComponent(position.id)}`}
              className="inline-flex items-center gap-1.5 self-start text-xs font-bold text-indigo-700 hover:underline sm:self-auto"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Buka Materi SKB
            </Link>
          </div>

          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                  Instansi
                </label>
                <CustomSelect
                  value={agency.id}
                  onChange={(val) => change({ agency: val, position: null, module: null })}
                  options={SKB_AGENCIES.map((item) => ({ value: item.id, label: item.fullName }))}
                  ariaLabel="Pilih instansi latihan SKB"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                  Formasi Jabatan
                </label>
                <CustomSelect
                  value={position.id}
                  onChange={(val) => change({ position: val, module: null })}
                  options={agency.positions.map((item) => ({
                    value: item.id,
                    label: item.positionLabel,
                  }))}
                  ariaLabel="Pilih formasi latihan SKB"
                />
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/60 p-3 text-xs text-amber-950">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>{position.mandatoryStatusBanner}</span>
            </div>

            {/* Distinct Competency vs Optional Institutional Enrichment Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={!supporting}
                  onClick={() => change({ section: null, module: null })}
                  className={`skd-tap rounded-xl border px-4 py-2 text-xs font-bold transition ${
                    !supporting
                      ? 'border-indigo-700 bg-indigo-700 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Kompetensi Jabatan ({position.miniQuiz.length} Soal)
                </button>
                <button
                  type="button"
                  aria-pressed={supporting}
                  onClick={() => change({ section: 'pendukung', module: null })}
                  className={`skd-tap rounded-xl border px-4 py-2 text-xs font-bold transition ${
                    supporting
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Pengayaan Instansi — Opsional ({agency.supportingMaterial.optionalQuiz.length} Soal)
                </button>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                <Info className="h-3.5 w-3.5 shrink-0" />
                Progres jabatan & pengayaan disimpan terpisah.
              </span>
            </div>
          </section>

          <SkbMiniQuizSection
            quizId={`${position.id}-${supporting ? 'supporting' : 'primary'}`}
            scopeKey={supporting ? `skb:supporting:${agency.id}` : `skb:primary:${position.id}`}
            variant={supporting ? 'supporting' : 'primary'}
            title={
              supporting
                ? `Latihan Pengayaan Instansi (Opsional) · ${agency.shortName}`
                : `Latihan Kompetensi Jabatan · ${position.positionLabel}`
            }
            subtitle={
              supporting
                ? 'Soal tambahan konteks kelembagaan (opsional). Terpisah dari nilai kompetensi jabatan.'
                : 'Soal orisinal berbasis kisi-kisi jabatan. Pilih jawaban untuk melihat pembahasan langsung.'
            }
            modules={modules}
            questions={questions}
            moduleFilter={moduleId}
            onSelectModuleFilter={(id) => change({ module: id })}
            onJumpToModule={(id) => {
              if (supporting) {
                navigate(
                  `/materi?tab=skb&agency=${encodeURIComponent(agency.id)}&position=${encodeURIComponent(position.id)}&section=pendukung&module=${encodeURIComponent(id)}`,
                );
              } else {
                navigate(
                  `/materi?learn=skb&agency=${encodeURIComponent(agency.id)}&position=${encodeURIComponent(position.id)}&module=${encodeURIComponent(id)}`,
                );
              }
            }}
          />
        </main>
      )}
    </div>
  );
}
