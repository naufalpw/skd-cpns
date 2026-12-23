import { useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Play,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type { BulkImportResult } from '@skd/shared';
import { ApiError } from '../../api/client';

export function AdminImportPage() {
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [result, setResult] = useState<BulkImportResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyMode, setBusyMode] = useState<'dry' | 'commit' | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    setResult(null);
    setErrorMsg(null);
  };

  const runImport = async (dryRun: boolean) => {
    if (!selectedFile) return;
    setBusyMode(dryRun ? 'dry' : 'commit');
    setErrorMsg(null);

    try {
      const fd = new FormData();
      fd.append('file', selectedFile);

      const response = await fetch(
        `/api/v1/admin/questions/import?dryRun=${dryRun ? 'true' : 'false'}`,
        {
          method: 'POST',
          body: fd,
          credentials: 'include',
        },
      );

      const data = await response.json();
      if (response.status === 200 || response.status === 422) {
        const importRes = data as BulkImportResult;
        setResult(importRes);
        if (!dryRun && importRes.importedCount > 0) {
          queryClient.invalidateQueries({ queryKey: ['admin'] });
          queryClient.invalidateQueries({ queryKey: ['taxonomy'] });
        }
      } else {
        throw new ApiError(
          response.status,
          data?.error?.code ?? 'IMPORT_ERROR',
          data?.error?.message ?? 'Import gagal diproses.',
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengirim file import.');
    } finally {
      setBusyMode(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Import Soal</h1>
        <p className="mt-1 text-sm text-slate-600">Unggah file CSV, XLSX, atau JSON.</p>
      </div>

      {/* Templates Bar */}
      <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3.5 sm:flex-row sm:items-center sm:p-4">
        <div className="flex min-w-0 items-start gap-2.5 text-xs text-indigo-950 sm:items-center">
          <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0 text-indigo-700 sm:mt-0" />
          <div className="min-w-0">
            <div className="font-bold">Template</div>
            <div className="break-words text-indigo-900/75">
              Format CSV/JSON (kolom edisi opsional:{' '}
              <code className="font-mono">applicable_editions</code>).
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
          <a
            href="/api/v1/admin/questions/import/template?format=csv"
            download
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-indigo-800 shadow-xs ring-1 ring-indigo-200 hover:bg-indigo-100"
          >
            <Download className="h-3.5 w-3.5 shrink-0" /> CSV
          </a>
          <a
            href="/api/v1/admin/questions/import/template?format=json"
            download
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-indigo-800 shadow-xs ring-1 ring-indigo-200 hover:bg-indigo-100"
          >
            <Download className="h-3.5 w-3.5 shrink-0" /> JSON
          </a>
        </div>
      </div>

      {/* Upload Box */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-8 text-center transition hover:border-indigo-400 hover:bg-indigo-50/30 sm:px-6 sm:py-10">
          <Upload className="h-8 w-8 text-indigo-600" />
          <div className="mt-3 max-w-full break-all text-sm font-bold text-slate-800">
            {selectedFile ? selectedFile.name : 'Pilih file .csv, .xlsx, atau .json'}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {selectedFile
              ? `${Math.max(1, Math.round(selectedFile.size / 1024))} KB`
              : 'Klik untuk memilih file'}
          </div>
          <input
            type="file"
            accept=".csv,.xlsx,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {errorMsg && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
            {errorMsg}
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:justify-end sm:gap-3">
          <button
            type="button"
            disabled={!selectedFile || busyMode !== null}
            onClick={() => void runImport(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-300 bg-indigo-50 px-4 py-2.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            {busyMode === 'dry' ? 'Memvalidasi...' : 'Validasi'}
          </button>

          <button
            type="button"
            disabled={!selectedFile || busyMode !== null}
            onClick={() => void runImport(false)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-50"
          >
            <Play className="h-4 w-4 shrink-0 fill-current" />
            {busyMode === 'commit' ? 'Mengimpor...' : 'Import'}
          </button>
        </div>
      </div>

      {/* Validation / Import Result */}
      {result && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-extrabold text-slate-900">
              {result.dryRun ? 'Hasil Validasi' : 'Hasil Import Massal'}
            </h2>
            {result.importedCount > 0 && (
              <Link
                to="/admin/questions"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Lihat di Bank Soal ({result.importedCount}{' '}
                masuk)
              </Link>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-3 text-center">
              <div className="text-xs text-slate-500">Total Baris</div>
              <div className="mt-0.5 text-xl font-extrabold text-slate-900">{result.totalRows}</div>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-center">
              <div className="text-xs text-emerald-700">Baris Valid</div>
              <div className="mt-0.5 text-xl font-extrabold text-emerald-700">
                {result.validCount}
              </div>
            </div>
            <div className="rounded-xl bg-rose-50 p-3 text-center">
              <div className="text-xs text-rose-700">Jumlah Error</div>
              <div className="mt-0.5 text-xl font-extrabold text-rose-700">{result.errorCount}</div>
            </div>
            <div className="rounded-xl bg-indigo-50 p-3 text-center">
              <div className="text-xs text-indigo-700">Berhasil Disimpan</div>
              <div className="mt-0.5 text-xl font-extrabold text-indigo-700">
                {result.importedCount}
              </div>
            </div>
          </div>

          {/* Per-Row Error List (Cards on Mobile, Table on Tablet & Desktop) */}
          {result.errors.length > 0 && (
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-rose-700">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {result.errors.length} error ditemukan. Perbaiki sebelum import:
              </div>
              <div className="space-y-2 md:hidden">
                {result.errors.map((err, idx) => (
                  <div
                    key={`${err.row}-${err.field}-${idx}`}
                    className="space-y-1 rounded-xl border border-rose-200 bg-rose-50/40 p-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-timer font-bold text-rose-800">
                        Baris #{err.row}
                      </span>
                      <span className="break-all font-mono text-[11px] text-slate-700">
                        {err.field}
                      </span>
                      <span className="rounded bg-rose-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-800">
                        {err.code}
                      </span>
                    </div>
                    <p className="break-words text-slate-800">{err.message}</p>
                  </div>
                ))}
              </div>
              <div className="hidden overflow-x-auto rounded-xl border border-rose-200 md:block">
                <table className="w-full text-left text-xs">
                  <thead className="bg-rose-50 font-bold text-rose-900">
                    <tr>
                      <th className="px-3 py-2">Baris</th>
                      <th className="px-3 py-2">Field</th>
                      <th className="px-3 py-2">Kode</th>
                      <th className="px-3 py-2">Detail Error</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-100">
                    {result.errors.map((err, idx) => (
                      <tr key={`${err.row}-${err.field}-${idx}`}>
                        <td className="px-3 py-2 font-mono-timer font-bold text-rose-800">
                          #{err.row}
                        </td>
                        <td className="px-3 py-2 font-mono text-slate-700">{err.field}</td>
                        <td className="px-3 py-2">
                          <span className="rounded bg-rose-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-800">
                            {err.code}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-slate-800">{err.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Valid Rows Preview (Cards on Mobile, Table on Tablet & Desktop) */}
          {result.preview && result.preview.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-bold text-slate-700">
                Pratinjau (maks. 20 baris):
              </h3>
              <div className="space-y-2 md:hidden">
                {result.preview.map((p) => (
                  <div
                    key={p.row}
                    className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono-timer font-bold text-slate-600">#{p.row}</span>
                      <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-bold text-indigo-700">
                        {p.category}
                      </span>
                      <span className="break-all font-mono text-[10.5px] text-slate-600">
                        {p.subTopicCode}
                      </span>
                      <span className="rounded bg-sky-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-800">
                        {(p.applicableEditions ?? ['2026']).join(', ')}
                      </span>
                    </div>
                    <p className="break-words text-slate-800">{p.stemPreview}</p>
                    <div className="text-[11px] text-slate-500">
                      Acak pilihan: <strong>{p.shuffleOptions ? 'Ya' : 'Tidak'}</strong>
                    </div>
                  </div>
                ))}
              </div>
              <div className="hidden overflow-x-auto rounded-xl border border-slate-200 md:block">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 font-bold text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Baris</th>
                      <th className="px-3 py-2">Kategori</th>
                      <th className="px-3 py-2">Materi</th>
                      <th className="px-3 py-2">Edisi</th>
                      <th className="px-3 py-2">Cuplikan Soal</th>
                      <th className="px-3 py-2">Acak Pilihan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.preview.map((p) => (
                      <tr key={p.row}>
                        <td className="px-3 py-2 font-mono-timer">#{p.row}</td>
                        <td className="px-3 py-2 font-bold text-indigo-700">{p.category}</td>
                        <td className="px-3 py-2 font-mono text-[11px]">{p.subTopicCode}</td>
                        <td className="px-3 py-2 font-mono text-[11px] text-sky-800">
                          {(p.applicableEditions ?? ['2026']).join(', ')}
                        </td>
                        <td className="px-3 py-2 text-slate-800">{p.stemPreview}</td>
                        <td className="px-3 py-2">{p.shuffleOptions ? 'Ya' : 'Tidak'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
