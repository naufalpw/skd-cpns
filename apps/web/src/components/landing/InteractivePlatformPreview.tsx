import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  FileCheck2,
  Flag,
  MonitorPlay,
  Send,
  XCircle,
} from 'lucide-react';
import { prefetchRoute } from '../../utils/lazyWithRetry';
import { DUR_FAST, EASE_OUT, SlidingPill } from '../ui/MotionPrimitives';

export type PreviewTabId = 'cat' | 'scoring' | 'review' | 'progress';

interface InteractivePlatformPreviewProps {
  activeTab: PreviewTabId;
  onTabChange: (tab: PreviewTabId) => void;
  motionPaused: boolean;
}

const PREVIEW_TABS: ReadonlyArray<{
  id: PreviewTabId;
  label: string;
  shortLabel: string;
  icon: typeof MonitorPlay;
}> = [
  { id: 'cat', label: 'Ruang Ujian CAT', shortLabel: 'Ujian CAT', icon: MonitorPlay },
  { id: 'scoring', label: 'Penilaian & Ambang Batas', shortLabel: 'Penilaian', icon: Calculator },
  { id: 'review', label: 'Pembahasan Soal', shortLabel: 'Pembahasan', icon: FileCheck2 },
  { id: 'progress', label: 'Materi & Riwayat', shortLabel: 'Materi & Skor', icon: BarChart3 },
];

interface PreviewQuestion {
  id: string;
  tag: string;
  stem: string;
  options: ReadonlyArray<{ label: 'A' | 'B' | 'C' | 'D' | 'E'; text: string }>;
}

const SKD_DEMO_QUESTIONS: ReadonlyArray<PreviewQuestion> = [
  {
    id: 'skd-1',
    tag: 'TWK · Empat Konsensus Kebangsaan',
    stem: 'Lembaga negara yang berwenang memutus sengketa kewenangan lembaga negara yang kewenangannya diberikan oleh UUD NRI 1945 adalah...',
    options: [
      { label: 'A', text: 'Mahkamah Agung' },
      { label: 'B', text: 'Mahkamah Konstitusi' },
      { label: 'C', text: 'Komisi Yudisial' },
      { label: 'D', text: 'Majelis Permusyawaratan Rakyat' },
      { label: 'E', text: 'Dewan Perwakilan Daerah' },
    ],
  },
  {
    id: 'skd-2',
    tag: 'TIU · Numerik Perbandingan',
    stem: 'Sebuah pekerjaan selesai dalam 18 hari oleh 10 orang. Jika ingin selesai dalam 12 hari, banyak pekerja yang dibutuhkan seluruhnya adalah...',
    options: [
      { label: 'A', text: '12 orang' },
      { label: 'B', text: '14 orang' },
      { label: 'C', text: '15 orang' },
      { label: 'D', text: '16 orang' },
      { label: 'E', text: '18 orang' },
    ],
  },
  {
    id: 'skd-3',
    tag: 'TKP · Pelayanan Publik (Skor 1–5)',
    stem: 'Saat antrean loket padat, seorang pemohon kebingungan mengisi formulir daring di ponselnya. Sikap yang paling tepat adalah...',
    options: [
      { label: 'A', text: 'Memintanya keluar dari antrean agar tidak menghambat pemohon lain' },
      { label: 'B', text: 'Menyuruh membaca panduan tempel di dinding ruang tunggu' },
      { label: 'C', text: 'Mengisi seluruh data pribadinya tanpa konfirmasi ulang' },
      { label: 'D', text: 'Memandu langkah pengisian secara singkat sambil tetap menjaga kelancaran antrean' },
      { label: 'E', text: 'Menyarankan datang kembali keesokan hari saat loket sepi' },
    ],
  },
  {
    id: 'skd-4',
    tag: 'TWK · Integritas ASN',
    stem: 'Laporan gratifikasi yang tidak dapat ditolak secara langsung wajib disampaikan pegawai ASN kepada KPK paling lambat...',
    options: [
      { label: 'A', text: '7 hari kalender' },
      { label: 'B', text: '14 hari kerja' },
      { label: 'C', text: '30 hari kerja' },
      { label: 'D', text: '60 hari kalender' },
      { label: 'E', text: 'Akhir tahun anggaran' },
    ],
  },
  {
    id: 'skd-5',
    tag: 'TIU · Penalaran Logis',
    stem: 'Semua peserta yang lolos SKD mengikuti tahap SKB. Raka tidak mengikuti tahap SKB. Simpulan yang sah adalah...',
    options: [
      { label: 'A', text: 'Raka tidak lolos SKD' },
      { label: 'B', text: 'Raka lolos SKD tetapi mengundurkan diri' },
      { label: 'C', text: 'Sebagian peserta SKB adalah rekan Raka' },
      { label: 'D', text: 'Raka mengikuti ujian susulan' },
      { label: 'E', text: 'Tidak dapat disimpulkan' },
    ],
  },
];

const SKB_DEMO_QUESTIONS: ReadonlyArray<PreviewQuestion> = [
  {
    id: 'skb-1',
    tag: 'Kemenkum · Pranata Komputer (Basis Data)',
    stem: 'Pada SQL, perintah yang digunakan untuk menyaring hasil agregasi setelah klausa GROUP BY adalah...',
    options: [
      { label: 'A', text: 'WHERE' },
      { label: 'B', text: 'HAVING' },
      { label: 'C', text: 'ORDER BY' },
      { label: 'D', text: 'DISTINCT' },
      { label: 'E', text: 'JOIN' },
    ],
  },
  {
    id: 'skb-2',
    tag: 'Kemenkum · Pranata Komputer (Keamanan TI)',
    stem: 'Prinsip keamanan informasi yang memastikan data tidak diubah oleh pihak tidak berwenang disebut...',
    options: [
      { label: 'A', text: 'Availability' },
      { label: 'B', text: 'Integrity' },
      { label: 'C', text: 'Portability' },
      { label: 'D', text: 'Scalability' },
      { label: 'E', text: 'Latency' },
    ],
  },
  {
    id: 'skb-3',
    tag: 'Kemenkop · APK APBN (Perbendaharaan)',
    stem: 'Dokumen perintah membayar yang diterbitkan PPSPM setelah menguji kebenaran SPP untuk diajukan ke KPPN adalah...',
    options: [
      { label: 'A', text: 'DIPA' },
      { label: 'B', text: 'POK' },
      { label: 'C', text: 'SPM' },
      { label: 'D', text: 'SP2D' },
      { label: 'E', text: 'LRA' },
    ],
  },
  {
    id: 'skb-4',
    tag: 'Kemenkop · APK APBN (Pengadaan & Belanja)',
    stem: 'Pejabat perbendaharaan pada satuan kerja yang berwenang membuat komitmen dan menandatangani kontrak adalah...',
    options: [
      { label: 'A', text: 'Bendahara Pengeluaran' },
      { label: 'B', text: 'Pejabat Pembuat Komitmen (PPK)' },
      { label: 'C', text: 'Kuasa BUN di KPPN' },
      { label: 'D', text: 'Pejabat Penanda Tangan SPM' },
      { label: 'E', text: 'Auditor Internal' },
    ],
  },
  {
    id: 'skb-5',
    tag: 'Kemenkum · Pranata Komputer (Jaringan)',
    stem: 'Lapisan pada model OSI yang bertanggung jawab atas pengalamatan logis (IP) dan penentuan rute paket adalah...',
    options: [
      { label: 'A', text: 'Physical Layer' },
      { label: 'B', text: 'Data Link Layer' },
      { label: 'C', text: 'Network Layer' },
      { label: 'D', text: 'Session Layer' },
      { label: 'E', text: 'Presentation Layer' },
    ],
  },
];

const HISTORY_SESSIONS = [
  { label: 'TO 1', total: 298, twk: 60, tiu: 75, tkp: 163, passed: false },
  { label: 'TO 2', total: 332, twk: 75, tiu: 85, tkp: 172, passed: true },
  { label: 'TO 3', total: 356, twk: 85, tiu: 95, tkp: 176, passed: true },
  { label: 'TO 4', total: 378, twk: 90, tiu: 105, tkp: 183, passed: true },
  { label: 'TO 5', total: 408, twk: 100, tiu: 120, tkp: 188, passed: true },
] as const;

const STUDY_CHECKLIST_DEMO = [
  { id: 'c1', track: 'SKD · TWK', title: 'Empat Konsensus Kebangsaan & UUD 1945' },
  { id: 'c2', track: 'SKD · TIU', title: 'Perbandingan Senilai, Berbalik & Silogisme' },
  { id: 'c3', track: 'SKB · Kemenkum', title: 'Normalisasi Basis Data & Query SQL' },
  { id: 'c4', track: 'SKB · Kemenkop', title: 'Mekanisme SPP, SPM, dan SP2D APBN' },
] as const;

export function InteractivePlatformPreview({
  activeTab,
  onTabChange,
  motionPaused,
}: InteractivePlatformPreviewProps) {
  // Tab 1: Interactive CAT Workspace state
  const [catTrack, setCatTrack] = useState<'skd' | 'skb'>('skd');
  const [catIndex, setCatIndex] = useState(2); // Start on Q3 so Q1 (answered) & Q2 (doubtful) are immediately visible
  const [catAnswers, setCatAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D' | 'E'>>({
    'skd-1': 'B',
    'skd-2': 'C',
    'skb-1': 'B',
    'skb-2': 'B',
  });
  const [catDoubtful, setCatDoubtful] = useState<Record<string, boolean>>({
    'skd-2': true,
    'skb-2': true,
  });
  const [submitPreviewMsg, setSubmitPreviewMsg] = useState<string | null>(null);

  // Tab 2: Interactive Scoring & Passing Grade Simulator state
  const [scoringMode, setScoringMode] = useState<'skd' | 'skb'>('skd');
  const [twkScore, setTwkScore] = useState(90);
  const [tiuScore, setTiuScore] = useState(105);
  const [tkpScore, setTkpScore] = useState(182);
  const [skbPreviewFormation, setSkbPreviewFormation] = useState<'pranata' | 'apbn'>('pranata');

  // Tab 3: Review Preview mode
  const [reviewMode, setReviewMode] = useState<'twk_tiu' | 'tkp'>('twk_tiu');

  // Tab 4: Checklist & Trend Chart state
  const [checkedModules, setCheckedModules] = useState<Record<string, boolean>>({
    c1: true,
    c2: true,
    c3: false,
    c4: false,
  });
  const [selectedHistoryIdx, setSelectedHistoryIdx] = useState(4);

  const demoQuestions = catTrack === 'skd' ? SKD_DEMO_QUESTIONS : SKB_DEMO_QUESTIONS;
  const activeQ = demoQuestions[catIndex] ?? demoQuestions[0]!;
  const answeredInDemo = demoQuestions.filter((q) => Boolean(catAnswers[q.id])).length;
  const doubtfulInDemo = demoQuestions.filter((q) => Boolean(catDoubtful[q.id])).length;
  const emptyInDemo = demoQuestions.length - answeredInDemo;

  const handleCatSelect = (label: 'A' | 'B' | 'C' | 'D' | 'E') => {
    setCatAnswers((prev) => ({ ...prev, [activeQ.id]: label }));
    setSubmitPreviewMsg(null);
  };

  const handleToggleDoubtful = () => {
    setCatDoubtful((prev) => ({ ...prev, [activeQ.id]: !prev[activeQ.id] }));
  };

  const handleDemoSubmitClick = () => {
    if (catTrack === 'skd') {
      if (emptyInDemo > 0) {
        setSubmitPreviewMsg(
          `Aturan SKD: masih ada ${emptyInDemo} soal kosong di contoh ini. Pengumpulan aktif saat 100% terjawab atau waktu habis.`,
        );
      } else {
        setSubmitPreviewMsg(
          'Semua 5 soal contoh terjawab! Pada ujian asli, klik Kumpulkan langsung menghitung skor & membuka pembahasan.',
        );
      }
      return;
    }

    if (emptyInDemo > 0) {
      setSubmitPreviewMsg(
        `Aturan SKB: masih ada ${emptyInDemo} soal kosong. Pada simulasi SKB, sistem menampilkan dialog konfirmasi sebelum mengumpulkan.`,
      );
    } else {
      setSubmitPreviewMsg(
        'Semua 5 soal contoh SKB terjawab! Jawaban tersimpan di server dan skor latihan langsung dihitung.',
      );
    }
  };

  // SKD Passing Grade live calculations
  const twkPass = twkScore >= 65;
  const tiuPass = tiuScore >= 80;
  const tkpPass = tkpScore >= 166;
  const skdPassed = twkPass && tiuPass && tkpPass;
  const skdTotal = twkScore + tiuScore + tkpScore;

  // Checklist mastery calculation
  const checkedCount = STUDY_CHECKLIST_DEMO.filter((m) => checkedModules[m.id]).length;
  const masteryPct = Math.round((checkedCount / STUDY_CHECKLIST_DEMO.length) * 100);
  const selectedSession = HISTORY_SESSIONS[selectedHistoryIdx] ?? HISTORY_SESSIONS[4]!;

  return (
    <div id="pratinjau-cat" className="scroll-mt-20">
      {/* Section Header */}
      <div className="flex flex-col gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
            Pratinjau Interaktif Aplikasi
          </span>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#0F172A] sm:text-2xl">
            Lihat proses tryout, penilaian, dan pembahasan sebelum mendaftar.
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#64748B] sm:text-sm">
            Coba langsung simulasi antarmuka CAT, ubah skor ambang batas, dan lihat format pembahasan di bawah ini.
          </p>
        </div>

        {/* 4-Tab Bar (2x2 on narrow mobile, crisp single horizontal pill bar on sm+) */}
        <div
          id="penilaian"
          role="tablist"
          aria-label="Pilih pratinjau fitur aplikasi"
          className="grid w-full grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 sm:inline-flex sm:w-auto sm:flex-wrap sm:items-center sm:self-start"
        >
          {PREVIEW_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`skd-tap relative isolate inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition sm:px-3 ${
                  active ? 'text-[#0F172A]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {active && (
                  <SlidingPill
                    layoutId="landing-preview-tab"
                    className="absolute inset-0 z-0 rounded-lg bg-white shadow-xs ring-1 ring-slate-200/80"
                  />
                )}
                <Icon
                  className={`relative z-10 h-3.5 w-3.5 shrink-0 ${
                    active ? 'text-[#2563EB]' : 'text-slate-400'
                  }`}
                />
                <span className="relative z-10 truncate sm:hidden">{tab.shortLabel}</span>
                <span className="relative z-10 hidden whitespace-nowrap sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Unified App Preview Window Frame */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAFC] shadow-md shadow-slate-900/[0.04]">
        {/* Crisp Window Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            </span>
            <span className="ml-1 font-mono-timer text-[11px] font-semibold text-slate-500">
              {activeTab === 'cat'
                ? catTrack === 'skd'
                  ? 'Pratinjau · /exam/tryout-skd-01'
                  : 'Pratinjau · /simulasi/skb/to-01'
                : activeTab === 'scoring'
                  ? 'Pratinjau · /result (Kalkulator Skor)'
                  : activeTab === 'review'
                    ? 'Pratinjau · /review (Pembahasan)'
                    : 'Pratinjau · /materi & /history'}
            </span>
          </div>
          <span className="rounded-full bg-[#2563EB]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#2563EB]">
            Mode Pratinjau Interaktif
          </span>
        </div>

        {/* Dynamic Tab Body */}
        <div className="p-4 sm:p-6">
          <AnimatePresence mode="wait">
            {/* ==================== TAB 1: CAT EXAM WORKSPACE ==================== */}
            {activeTab === 'cat' && (
              <motion.div
                key="tab-cat"
                initial={motionPaused ? false : { opacity: 0.25, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={motionPaused ? undefined : { opacity: 0.25 }}
                transition={{ duration: motionPaused ? 0 : DUR_FAST, ease: EASE_OUT }}
                className="space-y-4"
              >
                {/* CAT Top Workspace Header */}
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      role="group"
                      aria-label="Pilih contoh mode CAT"
                      className="inline-flex rounded-lg bg-slate-100 p-0.5"
                    >
                      {(
                        [
                          { id: 'skd', label: 'Tryout SKD (110 Soal)' },
                          { id: 'skb', label: 'Tryout SKB Jabatan' },
                        ] as const
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => {
                            setCatTrack(mode.id);
                            setCatIndex(0);
                            setSubmitPreviewMsg(null);
                          }}
                          className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-bold transition ${
                            catTrack === mode.id
                              ? 'bg-white text-[#0F172A] shadow-xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                      <Cloud className="h-3 w-3" />
                      Tersimpan otomatis
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 font-mono-timer text-xs font-bold text-white">
                      <Clock className="h-3.5 w-3.5 text-[#FF4A4A]" />
                      {catTrack === 'skd' ? '01:38:42' : '28:15'}
                    </span>
                    <button
                      type="button"
                      onClick={handleDemoSubmitClick}
                      className="skd-tap inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1D4ED8]"
                    >
                      <Send className="h-3 w-3" />
                      Kumpulkan
                    </button>
                  </div>
                </div>

                {submitPreviewMsg && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50/90 px-3.5 py-2.5 text-xs font-medium text-blue-900">
                    {submitPreviewMsg}
                  </div>
                )}

                {/* CAT Main 2-Column Area */}
                <div className="grid gap-4 lg:grid-cols-12">
                  {/* Question Pane */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 lg:col-span-8">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <span className="inline-flex items-center gap-2">
                        <span className="rounded-md bg-[#0F172A] px-2 py-0.5 font-mono-timer text-[11px] font-bold text-white">
                          No. {catIndex + 1}
                        </span>
                        <span className="text-xs font-semibold text-[#2563EB]">{activeQ.tag}</span>
                      </span>
                      {catDoubtful[activeQ.id] && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                          <Flag className="h-3 w-3" />
                          Ditandai Ragu
                        </span>
                      )}
                    </div>

                    <p className="mt-3.5 text-sm font-medium leading-relaxed text-[#0F172A]">
                      {activeQ.stem}
                    </p>

                    <div className="mt-4 space-y-2" role="radiogroup" aria-label="Pilihan contoh ruang ujian">
                      {activeQ.options.map((opt) => {
                        const selected = catAnswers[activeQ.id] === opt.label;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => handleCatSelect(opt.label)}
                            className={`skd-tap flex w-full cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs leading-snug transition sm:text-[13px] ${
                              selected
                                ? 'border-[#2563EB] bg-blue-50/80 font-semibold text-[#0F172A]'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono-timer text-[11px] font-bold ${
                                selected
                                  ? 'bg-[#2563EB] text-white'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {opt.label}
                            </span>
                            <span className="min-w-0 flex-1 pt-0.5">{opt.text}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Navigation Controls */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                      <button
                        type="button"
                        disabled={catIndex === 0}
                        onClick={() => setCatIndex((i) => Math.max(0, i - 1))}
                        className="skd-tap inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Sebelumnya
                      </button>

                      <button
                        type="button"
                        onClick={handleToggleDoubtful}
                        aria-pressed={Boolean(catDoubtful[activeQ.id])}
                        className={`skd-tap inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                          catDoubtful[activeQ.id]
                            ? 'border-amber-400 bg-amber-100 text-amber-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50'
                        }`}
                      >
                        <Flag className="h-3.5 w-3.5" />
                        {catDoubtful[activeQ.id] ? 'Hapus Ragu' : 'Tandai Ragu'}
                      </button>

                      <button
                        type="button"
                        disabled={catIndex === demoQuestions.length - 1}
                        onClick={() => setCatIndex((i) => Math.min(demoQuestions.length - 1, i + 1))}
                        className="skd-tap inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Berikutnya
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Question Number Map Pane */}
                  <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 lg:col-span-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Navigasi Nomor Soal
                        </h3>
                        <span className="font-mono-timer text-[11px] font-bold text-[#0F172A]">
                          {answeredInDemo}/{demoQuestions.length} contoh
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-5 gap-2">
                        {demoQuestions.map((q, idx) => {
                          const isCurrent = idx === catIndex;
                          const isDoubt = Boolean(catDoubtful[q.id]);
                          const isAnswered = Boolean(catAnswers[q.id]);

                          let tileClass = 'border-slate-200 bg-white text-slate-700 hover:border-slate-400';
                          if (isCurrent) {
                            tileClass = 'border-[#2563EB] bg-[#2563EB] text-white ring-2 ring-[#2563EB]/25';
                          } else if (isDoubt) {
                            tileClass = 'border-amber-400 bg-amber-100 text-amber-900';
                          } else if (isAnswered) {
                            tileClass = 'border-emerald-300 bg-emerald-100 text-emerald-900';
                          }

                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => setCatIndex(idx)}
                              aria-label={`Buka soal nomor ${idx + 1}`}
                              className={`skd-tap flex h-9 cursor-pointer items-center justify-center rounded-lg border font-mono-timer text-xs font-bold transition ${tileClass}`}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>

                      <p className="mt-2.5 rounded-lg bg-slate-50 px-2.5 py-2 text-[11px] leading-relaxed text-slate-500">
                        {catTrack === 'skd'
                          ? 'Pada Tryout SKD asli, seluruh 110 nomor (TWK 1–30, TIU 31–65, TKP 66–110) tampil rapi tanpa scroll tersembunyi.'
                          : 'Pada Tryout SKB asli, tersedia 30 soal (Pranata Komputer) atau 36 soal (APK APBN) dengan timer server.'}
                      </p>
                    </div>

                    {/* Legend & Counters */}
                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-[11px] text-slate-600">
                      <div className="grid grid-cols-2 gap-2">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-3 w-3 rounded border border-emerald-300 bg-emerald-100" />
                          Dijawab ({answeredInDemo})
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-3 w-3 rounded border border-amber-400 bg-amber-100" />
                          Ragu ({doubtfulInDemo})
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-3 w-3 rounded border border-slate-200 bg-white" />
                          Kosong ({emptyInDemo})
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-3 w-3 rounded bg-[#2563EB]" />
                          Aktif (No. {catIndex + 1})
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ==================== TAB 2: SCORING & PASSING GRADE ==================== */}
            {activeTab === 'scoring' && (
              <motion.div
                key="tab-scoring"
                initial={motionPaused ? false : { opacity: 0.25, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={motionPaused ? undefined : { opacity: 0.25 }}
                transition={{ duration: motionPaused ? 0 : DUR_FAST, ease: EASE_OUT }}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="group"
                    aria-label="Pilih mode penilaian"
                    className="inline-flex rounded-lg bg-white p-0.5 ring-1 ring-slate-200"
                  >
                    {(
                      [
                        { id: 'skd', label: 'Skor SKD (Ambang Batas)' },
                        { id: 'skb', label: 'Skor Latihan SKB' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setScoringMode(m.id)}
                        className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-bold transition ${
                          scoringMode === m.id
                            ? 'bg-[#0F172A] text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {scoringMode === 'skd' && (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setTwkScore(90);
                          setTiuScore(105);
                          setTkpScore(182);
                        }}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50"
                      >
                        Contoh Lulus
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTwkScore(95);
                          setTiuScore(70);
                          setTkpScore(185);
                        }}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-rose-300 hover:bg-rose-50"
                      >
                        Gagal di TIU
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTwkScore(120);
                          setTiuScore(145);
                          setTkpScore(202);
                        }}
                        className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                      >
                        Skor Tinggi
                      </button>
                    </div>
                  )}
                </div>

                {scoringMode === 'skd' ? (
                  <div className="grid gap-4 lg:grid-cols-12">
                    {/* Left: Interactive Sliders */}
                    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 lg:col-span-6">
                      <div>
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          Simulasikan Skor Subtes SKD
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Geser slider untuk melihat cara penentuan status kelulusan ambang batas (PG).
                        </p>
                      </div>

                      {(
                        [
                          {
                            id: 'twk',
                            label: 'TWK (Wawasan Kebangsaan)',
                            value: twkScore,
                            setValue: setTwkScore,
                            max: 150,
                            step: 5,
                            pg: 65,
                            passed: twkPass,
                            rule: '30 soal · Benar +5, Salah/Kosong 0',
                          },
                          {
                            id: 'tiu',
                            label: 'TIU (Intelegensia Umum)',
                            value: tiuScore,
                            setValue: setTiuScore,
                            max: 175,
                            step: 5,
                            pg: 80,
                            passed: tiuPass,
                            rule: '35 soal · Benar +5, Salah/Kosong 0',
                          },
                          {
                            id: 'tkp',
                            label: 'TKP (Karakteristik Pribadi)',
                            value: tkpScore,
                            setValue: setTkpScore,
                            max: 225,
                            step: 1,
                            pg: 166,
                            passed: tkpPass,
                            rule: '45 soal · Skala bobot 1–5 (Kosong 0)',
                          },
                        ] as const
                      ).map((item) => (
                        <div key={item.id} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <label htmlFor={`preview-slider-${item.id}`} className="font-bold text-[#0F172A]">
                              {item.label}
                            </label>
                            <span className="inline-flex items-center gap-1.5 font-mono-timer font-bold">
                              <span className={item.passed ? 'text-emerald-700' : 'text-rose-700'}>
                                {item.value}
                              </span>
                              <span className="text-slate-400">/ {item.max}</span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] ${
                                  item.passed
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-rose-50 text-rose-700'
                                }`}
                              >
                                PG {item.pg}
                              </span>
                            </span>
                          </div>
                          <input
                            id={`preview-slider-${item.id}`}
                            type="range"
                            min={0}
                            max={item.max}
                            step={item.step}
                            value={item.value}
                            onChange={(e) => item.setValue(Number(e.target.value))}
                            className="h-2 w-full cursor-pointer accent-[#2563EB]"
                          />
                          <p className="text-[11px] text-slate-500">{item.rule}</p>
                        </div>
                      ))}
                    </div>

                    {/* Right: Authentic Live Pass/Fail Result Card */}
                    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 sm:p-5 lg:col-span-6">
                      <div
                        data-preview-pass-card={skdPassed ? 'passed' : 'failed'}
                        className={`rounded-xl border p-4 transition-colors ${
                          skdPassed
                            ? 'border-emerald-300 bg-emerald-50/90 text-emerald-950'
                            : 'border-rose-300 bg-rose-50/90 text-rose-950'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                                skdPassed
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-[#FF4A4A] text-white'
                              }`}
                            >
                              {skdPassed ? (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              ) : (
                                <XCircle className="h-3.5 w-3.5" />
                              )}
                              {skdPassed ? 'LULUS AMBANG BATAS' : 'BELUM MEMENUHI AMBANG BATAS'}
                            </span>
                            <p className="mt-2 text-xs leading-relaxed opacity-85">
                              {skdPassed
                                ? 'Ketiga subtes (TWK, TIU, TKP) memenuhi nilai ambang batas CPNS 2026.'
                                : 'Walau total skor tinggi, peserta wajib lulus seluruh ambang batas di ketiga subtes.'}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-[10px] font-bold uppercase opacity-70">Total</div>
                            <div className="font-mono-timer text-2xl font-extrabold leading-none sm:text-3xl">
                              {skdTotal}
                            </div>
                            <div className="mt-0.5 font-mono-timer text-[11px] opacity-70">/ 550</div>
                          </div>
                        </div>
                      </div>

                      {/* Subtest Progress Bars with PG Ticks */}
                      <div className="mt-4 space-y-3">
                        {(
                          [
                            { code: 'TWK', val: twkScore, max: 150, pg: 65, pass: twkPass },
                            { code: 'TIU', val: tiuScore, max: 175, pg: 80, pass: tiuPass },
                            { code: 'TKP', val: tkpScore, max: 225, pg: 166, pass: tkpPass },
                          ] as const
                        ).map((row) => {
                          const pct = Math.min(100, Math.round((row.val / row.max) * 100));
                          const pgPct = Math.round((row.pg / row.max) * 100);
                          return (
                            <div key={row.code}>
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-[#0F172A]">{row.code}</span>
                                <span
                                  className={`font-mono-timer font-bold ${
                                    row.pass ? 'text-emerald-700' : 'text-rose-700'
                                  }`}
                                >
                                  {row.pass ? 'Memenuhi PG' : `Kurang ${row.pg - row.val} poin`}
                                </span>
                              </div>
                              <div className="relative mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className={`h-full rounded-full transition-all duration-200 ${
                                    row.pass ? 'bg-emerald-600' : 'bg-[#FF4A4A]'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                                <div
                                  aria-hidden="true"
                                  title={`Ambang batas ${row.pg}`}
                                  className="absolute inset-y-0 w-0.5 bg-[#0F172A]/70"
                                  style={{ left: `${pgPct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* SKB Practice Score Preview */
                  <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          Format Hasil Simulasi SKB Jabatan
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Hasil SKB diberi label transparan sebagai skor latihan beserta akurasi per modul kompetensi.
                        </p>
                      </div>
                      <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                        <button
                          type="button"
                          onClick={() => setSkbPreviewFormation('pranata')}
                          className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-bold ${
                            skbPreviewFormation === 'pranata'
                              ? 'bg-white text-[#0F172A] shadow-xs'
                              : 'text-slate-500'
                          }`}
                        >
                          Pranata Komputer
                        </button>
                        <button
                          type="button"
                          onClick={() => setSkbPreviewFormation('apbn')}
                          className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-bold ${
                            skbPreviewFormation === 'apbn'
                              ? 'bg-white text-[#0F172A] shadow-xs'
                              : 'text-slate-500'
                          }`}
                        >
                          APK APBN
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-4">
                      <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
                        <div className="text-[11px] font-bold text-[#2563EB]">Skor Latihan</div>
                        <div className="mt-1 font-mono-timer text-2xl font-extrabold text-[#0F172A]">
                          {skbPreviewFormation === 'pranata' ? '83%' : '81%'}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-600">
                          {skbPreviewFormation === 'pranata' ? 'Kemenkum · 30 soal' : 'Kemenkop · 36 soal'}
                        </div>
                      </div>
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                        <div className="text-[11px] font-bold text-emerald-700">Benar</div>
                        <div className="mt-1 font-mono-timer text-2xl font-extrabold text-emerald-900">
                          {skbPreviewFormation === 'pranata' ? '25' : '29'}
                        </div>
                        <div className="mt-0.5 text-[11px] text-emerald-800/80">Jawaban tepat</div>
                      </div>
                      <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5">
                        <div className="text-[11px] font-bold text-rose-700">Salah</div>
                        <div className="mt-1 font-mono-timer text-2xl font-extrabold text-rose-900">
                          {skbPreviewFormation === 'pranata' ? '4' : '5'}
                        </div>
                        <div className="mt-0.5 text-[11px] text-rose-800/80">Tersedia di filter Salah</div>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                        <div className="text-[11px] font-bold text-slate-600">Kosong</div>
                        <div className="mt-1 font-mono-timer text-2xl font-extrabold text-slate-800">
                          {skbPreviewFormation === 'pranata' ? '1' : '2'}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">Durasi 1 menit / soal</div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ==================== TAB 3: EXPLANATION & REVIEW CARDS ==================== */}
            {activeTab === 'review' && (
              <motion.div
                key="tab-review"
                initial={motionPaused ? false : { opacity: 0.25, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={motionPaused ? undefined : { opacity: 0.25 }}
                transition={{ duration: motionPaused ? 0 : DUR_FAST, ease: EASE_OUT }}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="group"
                    aria-label="Pilih contoh tampilan pembahasan"
                    className="inline-flex rounded-lg bg-white p-0.5 ring-1 ring-slate-200"
                  >
                    <button
                      type="button"
                      onClick={() => setReviewMode('twk_tiu')}
                      className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-bold transition ${
                        reviewMode === 'twk_tiu'
                          ? 'bg-[#0F172A] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Contoh TIU / TWK (Benar &amp; Salah)
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewMode('tkp')}
                      className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-bold transition ${
                        reviewMode === 'tkp'
                          ? 'bg-[#0F172A] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Contoh TKP (Skala Bobot 1–5)
                    </button>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Pembahasan terbuka otomatis setelah ujian dikumpulkan
                  </span>
                </div>

                {reviewMode === 'twk_tiu' ? (
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#2563EB]">
                        TIU · Perbandingan Berbalik Nilai
                      </span>
                      <span className="rounded-md bg-rose-50 px-2 py-0.5 font-mono-timer text-[11px] font-bold text-rose-700">
                        Skor: 0 poin
                      </span>
                    </div>

                    <p className="text-sm font-medium text-[#0F172A]">
                      Sebuah tim berisi 8 orang menyelesaikan pengarsipan dalam 15 hari. Jika harus
                      rampung dalam 10 hari, berapa tambahan pekerja yang dibutuhkan?
                    </p>

                    {/* Authentic Green & Red Filled Answer Cards */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 p-3.5 text-xs leading-relaxed text-emerald-950">
                        <div className="font-bold text-emerald-800">Jawaban : B</div>
                        <div className="mt-1 font-semibold text-[#0F172A]">4 orang</div>
                        <p className="mt-1 text-emerald-900/90">
                          Tepat. (Total beban 120 orang-hari dibagi 10 hari butuh 12 pekerja, sehingga tambahan = 12 − 8 = 4 orang).
                        </p>
                      </div>

                      <div className="rounded-xl border border-rose-300 bg-rose-50/90 p-3.5 text-xs leading-relaxed text-rose-950">
                        <div className="font-bold text-rose-800">Pilihanmu : A</div>
                        <div className="mt-1 font-semibold text-[#0F172A]">3 orang</div>
                        <p className="mt-1 text-rose-900/90">
                          Keliru. (Tambahan 3 orang hanya menghasilkan 11 × 10 = 110 orang-hari, masih kurang 10 orang-hari).
                        </p>
                      </div>
                    </div>

                    {/* Concise Step-by-Step Math Explanation */}
                    <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs text-slate-700">
                      <div className="font-bold text-[#0F172A]">Langkah Penyelesaian</div>
                      <div className="mt-2 flex flex-wrap items-center gap-2 font-mono-timer text-[11px]">
                        <span className="rounded-md bg-white px-2.5 py-1 ring-1 ring-slate-200">
                          Pekerja × Hari = 8 × 15 = 120
                        </span>
                        <span className="text-slate-400">→</span>
                        <span className="rounded-md bg-white px-2.5 py-1 ring-1 ring-slate-200">
                          120 / 10 = 12 pekerja
                        </span>
                        <span className="text-slate-400">→</span>
                        <span className="rounded-md bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800 ring-1 ring-emerald-200">
                          Tambahan = 12 − 8 = 4 orang
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#2563EB]">
                        TKP · Pelayanan Publik &amp; Empati
                      </span>
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono-timer text-[11px] font-bold text-emerald-700">
                        Bobot 1–5 per Opsi
                      </span>
                    </div>

                    <p className="text-xs text-slate-600">
                      Setiap opsi TKP menampilkan bobot poin (+5 hingga +1) beserta alasannya agar Anda memahami perbedaan pilihan terbaik vs cukup baik:
                    </p>

                    <div className="space-y-2 text-xs">
                      {(
                        [
                          {
                            label: 'B',
                            weight: 5,
                            text: 'Memeriksa berkas, menjelaskan kekurangan dengan ramah, dan memberi panduan layanan daring',
                            highlight: 'best',
                          },
                          {
                            label: 'C',
                            weight: 4,
                            text: 'Menjelaskan kekurangan berkas dengan sopan dan menyarankan datang besok pagi',
                            highlight: 'picked',
                          },
                          {
                            label: 'D',
                            weight: 3,
                            text: 'Meminta petugas keamanan mengarahkan pemohon membaca papan informasi',
                            highlight: 'neutral',
                          },
                          {
                            label: 'A',
                            weight: 2,
                            text: 'Menolak singkat karena loket tinggal lima menit lagi',
                            highlight: 'neutral',
                          },
                          {
                            label: 'E',
                            weight: 1,
                            text: 'Meloloskan berkas tanpa dokumen wajib agar pemohon tidak kecewa',
                            highlight: 'neutral',
                          },
                        ] as const
                      ).map((row) => (
                        <div
                          key={row.label}
                          className={`flex items-start justify-between gap-3 rounded-xl border px-3 py-2.5 ${
                            row.highlight === 'best'
                              ? 'border-emerald-300 bg-emerald-50/90 font-medium text-emerald-950'
                              : row.highlight === 'picked'
                                ? 'border-blue-300 bg-blue-50/70 text-[#0F172A]'
                                : 'border-slate-200 bg-slate-50/50 text-slate-600'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white font-mono-timer text-[11px] font-bold text-slate-700 ring-1 ring-slate-200">
                              {row.label}
                            </span>
                            <span>
                              {row.text}
                              {row.highlight === 'best' && (
                                <span className="ml-1.5 text-[11px] font-bold text-emerald-700">
                                  (Terbaik)
                                </span>
                              )}
                              {row.highlight === 'picked' && (
                                <span className="ml-1.5 text-[11px] font-bold text-[#2563EB]">
                                  (Contoh Pilihanmu)
                                </span>
                              )}
                            </span>
                          </div>
                          <span
                            className={`shrink-0 rounded-md px-2 py-0.5 font-mono-timer text-[11px] font-bold ${
                              row.weight === 5
                                ? 'bg-emerald-600 text-white'
                                : row.weight === 4
                                  ? 'bg-[#2563EB] text-white'
                                  : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            +{row.weight}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ==================== TAB 4: STUDY FLOW & SCORE TREND ==================== */}
            {activeTab === 'progress' && (
              <motion.div
                key="tab-progress"
                initial={motionPaused ? false : { opacity: 0.25, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={motionPaused ? undefined : { opacity: 0.25 }}
                transition={{ duration: motionPaused ? 0 : DUR_FAST, ease: EASE_OUT }}
                className="grid gap-4 lg:grid-cols-12"
              >
                {/* Left: Interactive Study Checklist */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 lg:col-span-6">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                        <BookOpen className="h-3.5 w-3.5 text-[#2563EB]" />
                        Belajar Bertahap &amp; Checklist
                      </span>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Klik contoh topik untuk mencoba pelacakan progres materi:
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono-timer text-xs font-extrabold text-emerald-700">
                      {masteryPct}%
                    </span>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-200"
                      style={{ width: `${masteryPct}%` }}
                    />
                  </div>

                  <div className="mt-3.5 space-y-2">
                    {STUDY_CHECKLIST_DEMO.map((mod) => {
                      const done = Boolean(checkedModules[mod.id]);
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() =>
                            setCheckedModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))
                          }
                          aria-pressed={done}
                          className={`skd-tap flex w-full cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                            done
                              ? 'border-emerald-200 bg-emerald-50/60'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                              done
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-slate-300 bg-white text-transparent'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              {mod.track}
                            </div>
                            <div
                              className={`text-xs font-semibold ${
                                done ? 'text-emerald-950' : 'text-[#0F172A]'
                              }`}
                            >
                              {mod.title}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Interactive Score Trend Chart */}
                <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 sm:p-5 lg:col-span-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                          <BarChart3 className="h-3.5 w-3.5 text-[#2563EB]" />
                          Riwayat &amp; Tren Skor Akun
                        </span>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Klik titik tryout untuk melihat rincian subtes:
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        <Cloud className="h-3 w-3 text-[#2563EB]" />
                        Sinkron HP &amp; Laptop
                      </span>
                    </div>

                    {/* Clean Lightweight SVG Line Chart */}
                    <div className="mt-4 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3">
                      <svg
                        viewBox="0 0 320 130"
                        className="h-32 w-full overflow-visible"
                        role="img"
                        aria-label="Contoh grafik perkembangan skor dari Tryout 1 hingga Tryout 5"
                      >
                        {/* Passing grade reference line (311) */}
                        <line
                          x1="20"
                          y1="82"
                          x2="300"
                          y2="82"
                          stroke="#94A3B8"
                          strokeDasharray="4 4"
                          strokeWidth="1.2"
                        />
                        <text x="298" y="77" textAnchor="end" fill="#64748B" fontSize="9" fontWeight="600">
                          Target PG (311+)
                        </text>

                        {/* Polyline connecting TO 1..5 */}
                        <polyline
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="2.5"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          points={HISTORY_SESSIONS.map((s, idx) => {
                            const x = 36 + idx * 62;
                            const y = 112 - ((s.total - 260) / 180) * 92;
                            return `${x},${y.toFixed(1)}`;
                          }).join(' ')}
                        />

                        {/* Clickable Points */}
                        {HISTORY_SESSIONS.map((s, idx) => {
                          const x = 36 + idx * 62;
                          const y = 112 - ((s.total - 260) / 180) * 92;
                          const active = idx === selectedHistoryIdx;
                          return (
                            <g
                              key={s.label}
                              className="cursor-pointer"
                              onClick={() => setSelectedHistoryIdx(idx)}
                            >
                              <circle
                                cx={x}
                                cy={y}
                                r={active ? 7 : 5}
                                fill={s.passed ? '#2563EB' : '#FF4A4A'}
                                stroke="#FFFFFF"
                                strokeWidth="2.5"
                              />
                              <text
                                x={x}
                                y={126}
                                textAnchor="middle"
                                fill={active ? '#0F172A' : '#64748B'}
                                fontSize="10"
                                fontWeight={active ? '800' : '600'}
                              >
                                {s.label}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  </div>

                  {/* Selected Session Detail Bar */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0F172A]">{selectedSession.label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          selectedSession.passed
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {selectedSession.passed ? 'Lulus PG' : 'Belum Lulus'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 font-mono-timer text-[11px] font-semibold text-slate-700">
                      <span>TWK {selectedSession.twk}</span>
                      <span>TIU {selectedSession.tiu}</span>
                      <span>TKP {selectedSession.tkp}</span>
                      <span className="font-extrabold text-[#2563EB]">
                        Total {selectedSession.total}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Clean Bottom Account Invitation Bar inside Preview */}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
          <p className="text-xs text-[#475569]">
            <strong className="font-bold text-[#0F172A]">Siap mencoba penuh?</strong> Buat akun gratis untuk membuka 10 Tryout SKD, 6 Tryout SKB, materi, dan riwayat skor.
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/auth"
              onMouseEnter={() => prefetchRoute('/auth')}
              onFocus={() => prefetchRoute('/auth')}
              className="skd-tap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-50"
            >
              Masuk
            </Link>
            <Link
              to="/auth?tab=register"
              onMouseEnter={() => prefetchRoute('/auth')}
              onFocus={() => prefetchRoute('/auth')}
              className="skd-tap inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#1D4ED8]"
            >
              Daftar Gratis
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
