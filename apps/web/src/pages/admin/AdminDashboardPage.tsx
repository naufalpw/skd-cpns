import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  MessageSquareWarning,
  Sliders,
} from 'lucide-react';
import { apiFetch } from '../../api/client';
import type { ExamRuleDto } from '../../api/types';
import { SkeletonBlock } from '../../components/ui/MotionPrimitives';

interface AdminDashboardResponse {
  questionsByStatus: Record<string, number>;
  openReportsCount: number;
  totalSessionsCount: number;
  categoryTotals: { TWK: number; TIU: number; TKP: number };
  totalPublished: number;
  activeRules: {
    fullCat: ExamRuleDto | null;
    miniTryout: ExamRuleDto | null;
  };
}

export function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => apiFetch<AdminDashboardResponse>('/api/v1/admin/dashboard'),
  });

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">Dashboard Admin</h1>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Link
            to="/admin/questions"
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800"
          >
            <Database className="h-3.5 w-3.5 shrink-0" /> Bank Soal
          </Link>
          <Link
            to="/admin/import"
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" /> Import
          </Link>
        </div>
      </div>

      {isLoading || !data ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonBlock key={i} className="h-28 w-full rounded-2xl" />
            ))}
          </div>
          <SkeletonBlock className="h-48 w-full rounded-2xl" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-1 text-[11px] font-semibold text-slate-500 sm:text-xs">
                <span>Soal Aktif</span>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              </div>
              <div className="mt-2 font-mono-timer text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {data.totalPublished}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                TWK {data.categoryTotals.TWK} • TIU {data.categoryTotals.TIU} • TKP{' '}
                {data.categoryTotals.TKP}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-1 text-[11px] font-semibold text-slate-500 sm:text-xs">
                <span>Draf & Tinjau</span>
                <Database className="h-4 w-4 shrink-0 text-indigo-600" />
              </div>
              <div className="mt-2 font-mono-timer text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {(data.questionsByStatus.draft ?? 0) + (data.questionsByStatus.review ?? 0)}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                Arsip/Versi Lama: {data.questionsByStatus.archived ?? 0}
              </div>
            </div>

            <Link
              to="/admin/reports"
              className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-amber-300 sm:p-5"
            >
              <div className="flex items-center justify-between gap-1 text-[11px] font-semibold text-slate-500 sm:text-xs">
                <span>Laporan Terbuka</span>
                <MessageSquareWarning className="h-4 w-4 shrink-0 text-amber-600" />
              </div>
              <div className="mt-2 font-mono-timer text-2xl font-extrabold text-amber-700 sm:text-3xl">
                {data.openReportsCount}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Perlu verifikasi admin</div>
            </Link>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-1 text-[11px] font-semibold text-slate-500 sm:text-xs">
                <span>Total Sesi Ujian</span>
                <Activity className="h-4 w-4 shrink-0 text-blue-600" />
              </div>
              <div className="mt-2 font-mono-timer text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {data.totalSessionsCount}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Mini-Tryout, Simulasi & Latihan</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Sliders className="h-4 w-4 shrink-0 text-indigo-600" /> Aturan Aktif
              </h2>
              <Link
                to="/admin/rules"
                className="whitespace-nowrap text-xs font-bold text-indigo-700 hover:underline"
              >
                Kelola Aturan →
              </Link>
            </div>

            <div className="mt-4 grid gap-3 sm:gap-4 md:grid-cols-2">
              {[data.activeRules.fullCat, data.activeRules.miniTryout].map(
                (rule, idx) =>
                  rule && (
                    <div
                      key={rule.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                        {idx === 0 ? 'Simulasi Penuh' : 'Mini-Tryout'}
                      </span>
                      <div className="mt-2 text-sm font-bold text-slate-900">{rule.name}</div>
                      <div className="mt-1 text-xs text-slate-600">
                        {rule.totalQuestions} soal • {rule.durationMinutes} menit • Batas Lulus TWK{' '}
                        {rule.blueprintConfig.categories.TWK.passingGrade} / TIU{' '}
                        {rule.blueprintConfig.categories.TIU.passingGrade} / TKP{' '}
                        {rule.blueprintConfig.categories.TKP.passingGrade}
                      </div>
                    </div>
                  ),
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
