import { useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Edit3, MessageSquareWarning } from 'lucide-react';
import {
  REPORT_REASON_LABELS,
  REPORT_STATUSES,
  REPORT_STATUS_LABELS,
  type ReportStatus,
} from '@skd/shared';
import { apiFetch } from '../../api/client';
import type { AdminReportItem } from '../../api/types';
import { SkeletonBlock, SlidingPill } from '../../components/ui/MotionPrimitives';

export function AdminReportsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<ReportStatus | ''>('open');
  const [notesById, setNotesById] = useState<Record<string, string>>({});

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['admin', 'reports', statusFilter],
    queryFn: () => {
      const qs = statusFilter ? `?status=${statusFilter}` : '';
      return apiFetch<{ total: number; items: AdminReportItem[] }>(
        `/api/v1/admin/reports${qs}`,
      );
    },
    placeholderData: keepPreviousData,
  });

  const updateMutation = useMutation({
    mutationFn: (vars: { id: string; status: ReportStatus; adminNote?: string }) =>
      apiFetch(`/api/v1/admin/reports/${vars.id}`, {
        method: 'PATCH',
        json: { status: vars.status, adminNote: vars.adminNote ?? null },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
  });

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">Laporan Soal</h1>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-2.5 sm:p-3">
        {(['', ...REPORT_STATUSES] as const).map((st) => (
          <button
            key={st || 'all'}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`skd-tap relative isolate whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold ${
              statusFilter === st
                ? 'text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {statusFilter === st && (
              <SlidingPill
                layoutId="admin-report-filter-pill"
                className="absolute inset-0 z-0 rounded-lg bg-indigo-700"
              />
            )}
            <span className="relative z-10">{st ? REPORT_STATUS_LABELS[st] : 'Semua'}</span>
          </button>
        ))}
      </div>

      {isLoading && !data ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-36 w-full rounded-2xl" />
          ))}
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-500" />
          <p className="mt-3 text-sm font-semibold text-slate-700">Tidak ada laporan.</p>
        </div>
      ) : (
        <div
          className={`space-y-4 transition-opacity duration-150 ${
            isFetching ? 'opacity-65' : 'opacity-100'
          }`}
        >
          {data.items.map((rep) => {
            const noteVal = notesById[rep.id] ?? rep.adminNote ?? '';
            return (
              <div
                key={rep.id}
                className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
              >
                <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                        <MessageSquareWarning className="h-3.5 w-3.5 shrink-0" />
                        {REPORT_REASON_LABELS[rep.reason]}
                      </span>
                      <span className="max-w-full rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold leading-snug text-indigo-800">
                        {rep.question.category} • {rep.question.subTopicName} (v
                        {rep.question.version})
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                        {REPORT_STATUS_LABELS[rep.status]}
                      </span>
                    </div>

                    <p className="mt-2.5 break-words text-sm font-semibold text-slate-900">
                      "{rep.description}"
                    </p>
                    <p className="mt-1.5 line-clamp-2 break-words text-xs text-slate-500">
                      Soal terkait: {rep.question.stem}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Dilaporkan oleh {rep.reporter?.name ?? 'Tamu'} pada{' '}
                      {new Date(rep.createdAt).toLocaleString('id-ID')}
                    </p>
                  </div>

                  <Link
                    to={`/admin/questions?edit=${encodeURIComponent(rep.questionId)}`}
                    className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-indigo-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-800 sm:w-auto"
                  >
                    <Edit3 className="h-3.5 w-3.5 shrink-0" /> Revisi Soal
                  </Link>
                </div>

                <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3.5 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={noteVal}
                    onChange={(e) =>
                      setNotesById((p) => ({ ...p, [rep.id]: e.target.value }))
                    }
                    placeholder="Catatan admin..."
                    className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500 sm:flex-1"
                  />
                  <div className="grid grid-cols-3 gap-1.5 sm:flex sm:shrink-0">
                    {(['in_review', 'resolved', 'dismissed'] as ReportStatus[]).map((nextSt) => (
                      <button
                        key={nextSt}
                        type="button"
                        disabled={updateMutation.isPending}
                        onClick={() =>
                          updateMutation.mutate({
                            id: rep.id,
                            status: nextSt,
                            adminNote: noteVal,
                          })
                        }
                        className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-[11px] font-bold uppercase transition sm:px-3 ${
                          nextSt === 'resolved'
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : nextSt === 'in_review'
                              ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {nextSt === 'in_review'
                          ? 'Tinjau'
                          : nextSt === 'resolved'
                            ? 'Selesaikan'
                            : 'Tolak'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
