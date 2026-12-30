import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Flag,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { apiFetch, getFriendlyErrorMessage } from '../api/client';
import type { SkbReviewResponse } from '../api/types';
import { CustomSelect } from '../components/ui/CustomSelect';
import { SkeletonBlock } from '../components/ui/MotionPrimitives';
import { RichContent } from '../components/ui/RichContent';
import { useAuth } from '../context/AuthContext';

type ReviewFilter = 'all' | 'wrong' | 'empty' | 'doubtful';

export function SkbReviewPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { user, isLoading: authLoading } = useAuth();
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [moduleId, setModuleId] = useState<string>('ALL');

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['skb-session-review', sessionId],
    queryFn: () => apiFetch<SkbReviewResponse>(`/api/v1/skb/sessions/${sessionId}/review`),
    enabled: Boolean(sessionId && user),
  });

  const moduleOptions = useMemo(() => {
    const base = [{ value: 'ALL', label: 'Semua Materi' }];
    if (!data) return base;
    for (const mod of data.session.moduleBreakdown) {
      base.push({ value: mod.moduleId, label: mod.moduleTitle });
    }
    return base;
  }, [data]);

  const filteredItems = useMemo(() => {
    if (!data) return [];
    return data.items.filter((item) => {
      if (moduleId !== 'ALL' && item.moduleId !== moduleId) return false;
      if (filter === 'wrong') return item.isWrong;
      if (filter === 'empty') return item.isEmpty;
      if (filter === 'doubtful') return item.isDoubtful;
      return true;
    });
  }, [data, filter, moduleId]);

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-indigo-600" />
          <h1 className="mt-4 text-lg font-bold text-slate-900">Perlu Masuk Akun</h1>
          <p className="mt-2 text-sm text-slate-600">
            Masuk untuk membuka pembahasan simulasi SKB milik Anda.
          </p>
          <Link
            to={`/auth?next=${encodeURIComponent(`/simulasi/skb/${sessionId ?? ''}/review`)}`}
            className="mt-5 inline-block rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white"
          >
            Masuk
          </Link>
        </div>
      </div>
    );
  }

  if (authLoading || isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-3.5 py-6 sm:px-6 sm:py-8">
        <SkeletonBlock className="h-8 w-56" />
        <SkeletonBlock className="h-14 w-full rounded-xl" />
        <SkeletonBlock className="h-56 w-full rounded-2xl" />
        <SkeletonBlock className="h-56 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-3 text-lg font-bold text-slate-900">Pembahasan Belum Tersedia</h1>
          <p className="mt-1 text-sm text-slate-600">
            {getFriendlyErrorMessage(error, 'Gagal memuat pembahasan simulasi SKB.')}
          </p>
          <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row">
            <button
              type="button"
              disabled={isFetching}
              onClick={() => void refetch()}
              className="skd-tap inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
              Coba Lagi
            </button>
            <Link
              to={`/simulasi/skb/${sessionId}/result`}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700"
            >
              Kembali ke Hasil
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-3.5 py-6 sm:px-6 sm:py-8">
      <div>
        <Link
          to={`/simulasi/skb/${data.session.sessionId}/result`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Hasil
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              Pembahasan {data.session.packageTitle}
            </h1>
            <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
              {data.session.positionLabel} · Skor latihan: {data.session.correctCount ?? 0} benar dari{' '}
              {data.session.totalQuestions} soal ({data.session.scorePercent ?? 0}%)
            </p>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { key: 'all', label: `Semua (${data.counts.all})` },
              { key: 'wrong', label: `Salah (${data.counts.wrong})` },
              { key: 'empty', label: `Kosong (${data.counts.empty})` },
              { key: 'doubtful', label: `Ragu (${data.counts.doubtful})` },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`skd-tap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                filter === f.key
                  ? 'bg-indigo-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-64">
          <CustomSelect
            value={moduleId}
            onChange={setModuleId}
            options={moduleOptions}
            ariaLabel="Filter materi pembahasan SKB"
          />
        </div>
      </div>

      {/* Equal-Size Quick Jump Grid */}
      {filteredItems.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-2 text-xs font-bold text-slate-600">Lompat ke Nomor Soal</div>
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10 md:grid-cols-12">
            {filteredItems.map((item) => (
              <a
                key={item.questionId}
                href={`#skb-review-q-${item.questionOrder}`}
                className={`flex h-9 w-full items-center justify-center rounded-lg border text-xs font-bold transition ${
                  item.isCorrect
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : item.isEmpty
                      ? 'border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      : 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100'
                }`}
              >
                {item.questionOrder}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Review Items */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-slate-700">
            Tidak ada soal yang cocok dengan filter ini.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setModuleId('ALL');
            }}
            className="mt-3 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white"
          >
            Tampilkan Semua Soal
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const correctOpt = item.options.find(
              (o) => o.originalIndex === item.correctOriginalIndex,
            );
            const selectedOpt =
              item.selectedOriginalIndex !== null
                ? item.options.find((o) => o.originalIndex === item.selectedOriginalIndex)
                : null;

            return (
              <article
                id={`skb-review-q-${item.questionOrder}`}
                key={item.questionId}
                className="scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-extrabold text-white">
                      No. {item.questionOrder}
                    </span>
                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-800">
                      {item.moduleTitle}
                    </span>
                    {item.isDoubtful && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                        <Flag className="h-3 w-3" />
                        Ragu
                      </span>
                    )}
                  </div>

                  {item.isCorrect ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Benar
                    </span>
                  ) : item.isEmpty ? (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                      Belum Dijawab
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800">
                      <XCircle className="h-3.5 w-3.5" />
                      Keliru
                    </span>
                  )}
                </div>

                <div className="mt-4 text-sm leading-relaxed text-slate-900">
                  <RichContent content={item.stem} />
                </div>

                {/* Color-filled Answer Cards aligned with SKD ReviewPage */}
                <div className="mt-4 space-y-2.5">
                  <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 p-3.5 text-sm text-emerald-950">
                    <div className="font-extrabold text-emerald-900">
                      Jawaban : {item.correctDisplayLabel}
                    </div>
                    <div className="mt-1">
                      <RichContent content={correctOpt?.text ?? ''} />
                    </div>
                  </div>

                  {!item.isCorrect && selectedOpt && (
                    <div className="rounded-xl border border-rose-300 bg-rose-50/90 p-3.5 text-sm text-rose-950">
                      <div className="font-extrabold text-rose-900">
                        Pilihanmu : {item.selectedDisplayLabel}
                      </div>
                      <div className="mt-1">
                        <RichContent content={selectedOpt.text} />
                      </div>
                    </div>
                  )}

                  {item.isEmpty && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-600">
                      Pilihanmu : Belum dijawab
                    </div>
                  )}
                </div>

                {/* Explanation */}
                <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5">
                  <div className="text-xs font-extrabold uppercase tracking-wide text-indigo-900">
                    Pembahasan
                  </div>
                  <div className="mt-1.5 text-sm leading-relaxed text-slate-800">
                    <RichContent content={item.explanation} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
