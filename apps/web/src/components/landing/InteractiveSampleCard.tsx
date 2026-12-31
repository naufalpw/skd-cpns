import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import { ArrowRight, CheckCircle2, Flame, RefreshCw, XCircle } from 'lucide-react';
import { DUR_FAST, EASE_OUT, SlidingPill } from '../ui/MotionPrimitives';
import { prefetchRoute } from '../../utils/lazyWithRetry';
import type { MascotMood } from './BrandMascot';

type SampleTab = 'TWK' | 'TIU' | 'TKP' | 'SKB';
type OptionLabel = 'A' | 'B' | 'C' | 'D' | 'E';

interface SampleOption {
  label: OptionLabel;
  text: string;
  weight?: 1 | 2 | 3 | 4 | 5;
}

interface SampleQuestion {
  id: string;
  tab: SampleTab;
  topic: string;
  stem: string;
  options: SampleOption[];
  correctLabel: OptionLabel;
  explanation: string;
  ctaLabel: string;
  ctaTo: string;
}

const SAMPLE_TABS: ReadonlyArray<{ id: SampleTab; label: string }> = [
  { id: 'TWK', label: 'TWK' },
  { id: 'TIU', label: 'TIU' },
  { id: 'TKP', label: 'TKP' },
  { id: 'SKB', label: 'SKB' },
];

const SAMPLES_BY_TAB: Record<SampleTab, SampleQuestion[]> = {
  TWK: [
    {
      id: 'sample-twk-1',
      tab: 'TWK',
      topic: 'Pilar Negara · UUD NRI 1945',
      stem: 'Kewenangan menguji undang-undang terhadap UUD NRI 1945 pada tingkat pertama dan terakhir berada di tangan...',
      options: [
        { label: 'A', text: 'Mahkamah Agung' },
        { label: 'B', text: 'Mahkamah Konstitusi' },
        { label: 'C', text: 'Komisi Yudisial' },
        { label: 'D', text: 'Majelis Permusyawaratan Rakyat' },
        { label: 'E', text: 'Dewan Perwakilan Rakyat' },
      ],
      correctLabel: 'B',
      explanation:
        'Pasal 24C ayat (1) UUD NRI 1945 memberi kewenangan pengujian UU terhadap UUD kepada Mahkamah Konstitusi. Mahkamah Agung menguji peraturan di bawah UU terhadap UU.',
      ctaLabel: 'Coba 15 soal gratis',
      ctaTo: '/briefing/mini_tryout',
    },
    {
      id: 'sample-twk-2',
      tab: 'TWK',
      topic: 'Integritas · Anti-Gratifikasi',
      stem: 'Setelah kontrak pengadaan selesai, penyedia mengirim bingkisan pribadi Rp1,5 juta ke rumah PPK sebagai ucapan terima kasih. Sikap berintegritas yang tepat adalah...',
      options: [
        { label: 'A', text: 'Menerima karena kontrak sudah selesai dan tidak memengaruhi penilaian' },
        { label: 'B', text: 'Membagikan bingkisan ke staf unit agar adil' },
        { label: 'C', text: 'Menolak tegas atau melaporkannya ke UPG/KPK dalam 30 hari kerja' },
        { label: 'D', text: 'Menyimpan di kantor sebagai inventaris tanpa pelaporan' },
        { label: 'E', text: 'Mengembalikan sebagian agar tidak menyinggung penyedia' },
      ],
      correctLabel: 'C',
      explanation:
        'Pemberian terkait jabatan berpotensi gratifikasi (Pasal 12B UU Tipikor). Wajib ditolak, atau bila tak dapat ditolak langsung, dilaporkan ke UPG/KPK paling lambat 30 hari kerja.',
      ctaLabel: 'Coba 15 soal gratis',
      ctaTo: '/briefing/mini_tryout',
    },
  ],
  TIU: [
    {
      id: 'sample-tiu-1',
      tab: 'TIU',
      topic: 'Numerik · Perbandingan Berbalik Nilai',
      stem: 'Sebuah tim berisi 8 orang menyelesaikan pengarsipan dalam 15 hari. Jika harus rampung dalam 10 hari dengan kecepatan kerja sama, berapa tambahan pekerja yang dibutuhkan?',
      options: [
        { label: 'A', text: '3 orang' },
        { label: 'B', text: '4 orang' },
        { label: 'C', text: '6 orang' },
        { label: 'D', text: '10 orang' },
        { label: 'E', text: '12 orang' },
      ],
      correctLabel: 'B',
      explanation:
        'Total beban kerja = 8 × 15 = 120 orang-hari. Untuk 10 hari diperlukan 120 / 10 = 12 pekerja, sehingga tambahan pekerja adalah 12 − 8 = 4 orang.',
      ctaLabel: 'Coba 15 soal gratis',
      ctaTo: '/briefing/mini_tryout',
    },
    {
      id: 'sample-tiu-2',
      tab: 'TIU',
      topic: 'Verbal · Penarikan Simpulan',
      stem: 'Semua peserta yang lolos tahap SKB wajib mengunggah daftar riwayat hidup. Sebagian pelamar formasi Pranata Komputer tidak mengunggah berkas tersebut. Simpulan yang sah adalah...',
      options: [
        { label: 'A', text: 'Semua pelamar Pranata Komputer tidak lolos tahap SKB' },
        { label: 'B', text: 'Sebagian peserta yang mengunggah berkas pasti lolos tahap SKB' },
        { label: 'C', text: 'Semua yang mengunggah berkas adalah pelamar Pranata Komputer' },
        { label: 'D', text: 'Sebagian pelamar Pranata Komputer tidak lolos tahap SKB' },
        { label: 'E', text: 'Tidak ada pelamar Pranata Komputer yang lolos tahap SKB' },
      ],
      correctLabel: 'D',
      explanation:
        'Dengan Modus Tollens (jika lolos SKB maka unggah berkas), siapa pun yang tidak mengunggah berkas pasti tidak lolos SKB. Karena berlaku bagi sebagian pelamar, maka sebagian pelamar tersebut tidak lolos.',
      ctaLabel: 'Coba 15 soal gratis',
      ctaTo: '/briefing/mini_tryout',
    },
  ],
  TKP: [
    {
      id: 'sample-tkp-1',
      tab: 'TKP',
      topic: 'Pelayanan Publik · Skala Skor 1–5',
      stem: 'Lima menit sebelum loket tutup, seorang lansia datang dengan berkas belum lengkap padahal sudah menempuh perjalanan jauh. Tindakan terbaik Anda adalah...',
      options: [
        {
          label: 'A',
          text: 'Menolak singkat karena jam layanan tinggal lima menit lagi',
          weight: 2,
        },
        {
          label: 'B',
          text: 'Memeriksa berkas yang ada, menjelaskan syarat kurangnya dengan ramah, serta memberi panduan layanan daring agar besok cepat diproses',
          weight: 5,
        },
        {
          label: 'C',
          text: 'Menjelaskan kekurangan berkas dengan sopan dan menyarankan datang lagi besok pagi',
          weight: 4,
        },
        {
          label: 'D',
          text: 'Meminta petugas keamanan mengarahkan pemohon membaca papan informasi',
          weight: 3,
        },
        {
          label: 'E',
          text: 'Tetap meloloskan berkas tanpa dokumen wajib agar pemohon tidak kecewa',
          weight: 1,
        },
      ],
      correctLabel: 'B',
      explanation:
        'TKP menilai skala 1–5 tanpa nilai 0 bila dijawab. Opsi B meraih skor 5 karena solutif, empatik, dan tetap patuh prosedur (Berorientasi Pelayanan & Akuntabel).',
      ctaLabel: 'Coba 15 soal gratis',
      ctaTo: '/briefing/mini_tryout',
    },
    {
      id: 'sample-tkp-2',
      tab: 'TKP',
      topic: 'TIK & Adaptif · Skala Skor 1–5',
      stem: 'Unit kerja baru beralih ke aplikasi persuratan elektronik, namun beberapa rekan senior masih kesulitan sehingga disposisi melambat. Sikap Anda...',
      options: [
        {
          label: 'A',
          text: 'Fokus pada tugas pribadi karena pelatihan merupakan tugas tim TI',
          weight: 1,
        },
        {
          label: 'B',
          text: 'Mengerjakan seluruh disposisi rekan senior agar target cepat selesai',
          weight: 2,
        },
        {
          label: 'C',
          text: 'Melaporkan kendala ke pimpinan agar dijadwalkan sosialisasi ulang',
          weight: 3,
        },
        {
          label: 'D',
          text: 'Membantu rekan yang datang bertanya saat waktu luang',
          weight: 4,
        },
        {
          label: 'E',
          text: 'Menyusun panduan ringkas bergambar dan mendampingi rekan senior secara bertahap agar seluruh tim mandiri',
          weight: 5,
        },
      ],
      correctLabel: 'E',
      explanation:
        'Opsi E bernilai 5 karena proaktif mendorong kemandirian tim menghadapi transformasi digital (Adaptif, Kompeten, dan Kolaboratif) bukan sekadar mengambil alih kerja orang lain.',
      ctaLabel: 'Coba 15 soal gratis',
      ctaTo: '/briefing/mini_tryout',
    },
  ],
  SKB: [
    {
      id: 'sample-skb-1',
      tab: 'SKB',
      topic: 'Kemenkum · Pranata Komputer (SQL)',
      stem: 'Pada query SQL yang menggunakan GROUP BY unit_id, klausa yang tepat untuk menyaring hanya unit dengan jumlah transaksi lebih dari 10 (COUNT(*) > 10) adalah...',
      options: [
        { label: 'A', text: 'WHERE COUNT(*) > 10' },
        { label: 'B', text: 'FILTER COUNT(*) > 10' },
        { label: 'C', text: 'HAVING COUNT(*) > 10' },
        { label: 'D', text: 'ORDER BY COUNT(*) > 10' },
        { label: 'E', text: 'LIMIT COUNT(*) > 10' },
      ],
      correctLabel: 'C',
      explanation:
        'WHERE menyaring baris mentah sebelum pengelompokan, sedangkan HAVING menyaring hasil fungsi agregasi seperti COUNT(*) setelah GROUP BY.',
      ctaLabel: 'Lihat Tryout SKB',
      ctaTo: '/simulasi?type=skb',
    },
    {
      id: 'sample-skb-2',
      tab: 'SKB',
      topic: 'Kemenkop · APK APBN (Perbendaharaan)',
      stem: 'Dalam pelaksanaan belanja APBN pada satuan kerja (UU 1/2004 & PMK 62/2023), pejabat yang berwenang menguji kebenaran SPP dan menerbitkan SPM adalah...',
      options: [
        { label: 'A', text: 'Pejabat Pembuat Komitmen (PPK)' },
        { label: 'B', text: 'Bendahara Pengeluaran' },
        { label: 'C', text: 'Kepala KPPN selaku Kuasa BUN' },
        { label: 'D', text: 'Pejabat Penanda Tangan SPM (PPSPM)' },
        { label: 'E', text: 'Auditor Inspektorat Jenderal' },
      ],
      correctLabel: 'D',
      explanation:
        'Pemisahan wewenang APBN: PPK membuat komitmen dan menerbitkan SPP, PPSPM menguji tagihan/SPP dan menerbitkan SPM, sedangkan KPPN menerbitkan SP2D.',
      ctaLabel: 'Lihat Tryout SKB',
      ctaTo: '/simulasi?type=skb',
    },
  ],
};

export interface SampleReactionPayload {
  mood: MascotMood;
  message: string;
  streak: number;
}

interface InteractiveSampleCardProps {
  onReaction?: (payload: SampleReactionPayload) => void;
  onHoverOption?: (hovering: boolean) => void;
  isAuthenticated?: boolean;
}

export function InteractiveSampleCard({
  onReaction,
  onHoverOption,
  isAuthenticated = false,
}: InteractiveSampleCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const cardMouseX = useMotionValue(0);
  const cardMouseY = useMotionValue(0);
  const cardHoverOpacity = useMotionValue(0);

  const smoothCardX = useSpring(cardMouseX, { stiffness: 300, damping: 30, mass: 0.3 });
  const smoothCardY = useSpring(cardMouseY, { stiffness: 300, damping: 30, mass: 0.3 });
  const smoothCardOpacity = useSpring(cardHoverOpacity, { stiffness: 200, damping: 24 });

  const cardBorderGlow = useMotionTemplate`radial-gradient(250px circle at ${smoothCardX}px ${smoothCardY}px, rgba(37, 99, 235, 0.78), rgba(37, 99, 235, 0.16) 55%, transparent 80%)`;
  const cardSurfaceGlow = useMotionTemplate`radial-gradient(280px circle at ${smoothCardX}px ${smoothCardY}px, rgba(37, 99, 235, 0.055), transparent 72%)`;

  const handleCardPointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'touch') return;
      const rect = cardRef.current?.getBoundingClientRect();
      if (!rect) return;
      cardMouseX.set(e.clientX - rect.left);
      cardMouseY.set(e.clientY - rect.top);
      cardHoverOpacity.set(1);
    },
    [cardMouseX, cardMouseY, cardHoverOpacity],
  );

  const handleCardPointerLeave = useCallback(() => {
    cardHoverOpacity.set(0);
  }, [cardHoverOpacity]);
  const [activeTab, setActiveTab] = useState<SampleTab>('TWK');
  const [sampleIndexByTab, setSampleIndexByTab] = useState<Record<SampleTab, number>>({
    TWK: 0,
    TIU: 0,
    TKP: 0,
    SKB: 0,
  });
  const [selectedByQuestion, setSelectedByQuestion] = useState<Record<string, OptionLabel>>({});
  const [streak, setStreak] = useState(0);

  const tabSamples = SAMPLES_BY_TAB[activeTab];
  const currentIdx = sampleIndexByTab[activeTab] % tabSamples.length;
  const sample = tabSamples[currentIdx]!;
  const picked = selectedByQuestion[sample.id] ?? null;
  const isTkp = sample.tab === 'TKP';
  const pickedOption = picked ? sample.options.find((o) => o.label === picked) ?? null : null;
  const isCorrect = picked === sample.correctLabel;

  const handleSelect = (label: OptionLabel) => {
    const alreadyAnswered = Boolean(selectedByQuestion[sample.id]);
    setSelectedByQuestion((prev) => ({ ...prev, [sample.id]: label }));
    onHoverOption?.(false);

    const opt = sample.options.find((o) => o.label === label);
    const best = label === sample.correctLabel;
    const nextStreak = alreadyAnswered ? streak : best ? streak + 1 : 0;
    if (!alreadyAnswered) {
      setStreak(nextStreak);
    }

    if (sample.tab === 'TKP') {
      const weight = opt?.weight ?? 0;
      if (weight === 5) {
        onReaction?.({
          mood: 'celebrate',
          message:
            nextStreak >= 2
              ? `Keren! ${nextStreak} jawaban terbaik beruntun — insting BerAKHLAK-mu tajam!`
              : 'Tepat sasaran! Pilihanmu meraih skor penuh +5 di TKP.',
          streak: nextStreak,
        });
      } else if (weight >= 3) {
        onReaction?.({
          mood: 'encourage',
          message: `Skor +${weight} cukup baik! Cek opsi ${sample.correctLabel} untuk melihat alasan nilai +5.`,
          streak: nextStreak,
        });
      } else {
        onReaction?.({
          mood: 'oops',
          message: `Baru +${weight} poin. Yuk baca pembahasan singkatnya lalu coba soal lain!`,
          streak: nextStreak,
        });
      }
      return;
    }

    if (best) {
      onReaction?.({
        mood: 'celebrate',
        message:
          nextStreak >= 2
            ? `Luar biasa! ${nextStreak} benar beruntun (+5 poin). Siap coba simulasi 15 soal?`
            : `Mantap! Jawaban ${label} benar (+5 poin). Coba tab lain atau soal berikutnya!`,
        streak: nextStreak,
      });
    } else {
      onReaction?.({
        mood: 'oops',
        message: `Belum tepat — jawaban benar ${sample.correctLabel}. Baca pembahasannya, lalu coba soal lain yuk!`,
        streak: nextStreak,
      });
    }
  };

  const handleNextSample = () => {
    const nextIdx = (currentIdx + 1) % tabSamples.length;
    const nextQ = tabSamples[nextIdx]!;
    setSampleIndexByTab((prev) => ({ ...prev, [activeTab]: nextIdx }));
    setSelectedByQuestion((prev) => {
      const next = { ...prev };
      delete next[nextQ.id];
      return next;
    });
    onReaction?.({
      mood: 'idle',
      message: `Soal baru siap! Coba pilih jawaban untuk ${nextQ.topic}.`,
      streak,
    });
  };

  const handleCardKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const upper = e.key.toUpperCase() as OptionLabel;
    if (['A', 'B', 'C', 'D', 'E'].includes(upper)) {
      e.preventDefault();
      handleSelect(upper);
    }
  };

  return (
    <div
      ref={cardRef}
      data-sample-card="true"
      tabIndex={0}
      onKeyDown={handleCardKeyDown}
      onPointerMove={handleCardPointerMove}
      onPointerLeave={handleCardPointerLeave}
      aria-label="Pratinjau coba 1 soal interaktif. Pilih tab kategori lalu tekan A sampai E atau klik opsi jawaban."
      className="relative rounded-2xl bg-slate-200 p-[1px] shadow-lg shadow-slate-900/[0.04] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
    >
      {/* Pointer-following Electric Blue border highlight */}
      <motion.div
        aria-hidden="true"
        data-card-glow="border"
        className="pointer-events-none absolute inset-0 rounded-2xl"
        style={{
          backgroundImage: cardBorderGlow,
          opacity: smoothCardOpacity,
        }}
      />

      <div className="relative flex min-h-[600px] flex-col overflow-hidden rounded-[15px] bg-white sm:h-[640px] lg:h-[680px] xl:h-[660px]">
        <motion.div
          aria-hidden="true"
          data-card-glow="surface"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            backgroundImage: cardSurfaceGlow,
            opacity: smoothCardOpacity,
          }}
        />

        <div className="relative z-10 flex flex-1 flex-col overflow-hidden">
          {/* Top Bar: Category Switcher + Sample Counter */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-4 py-3 sm:px-5">
        <div
          role="tablist"
          aria-label="Pilih contoh kategori soal"
          className="inline-flex items-center rounded-lg bg-slate-100 p-0.5"
        >
          {SAMPLE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(tab.id);
                  onReaction?.({
                    mood: 'idle',
                    message:
                      tab.id === 'TKP'
                        ? 'Di TKP semua opsi bernilai 1–5. Coba temukan opsi +5!'
                        : tab.id === 'SKB'
                          ? 'Ini contoh soal SKB jabatan Kemenkum & Kemenkop. Yuk coba!'
                          : `Siap menguji soal ${tab.id}? Pilih A–E untuk cek langsung!`,
                    streak,
                  });
                }}
                className={`skd-tap relative isolate rounded-md px-3 py-1.5 text-xs font-bold transition ${
                  active ? 'text-[#0F172A]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {active && (
                  <SlidingPill
                    layoutId="landing-sample-tab"
                    className="absolute inset-0 z-0 rounded-md bg-white shadow-xs ring-1 ring-slate-200/70"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {streak >= 2 && (
            <motion.span
              key={streak}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              className="inline-flex items-center gap-1 rounded-full bg-[#FF4A4A]/10 px-2 py-0.5 font-mono-timer text-[11px] font-extrabold text-[#E11D48]"
            >
              <Flame className="h-3 w-3 text-[#FF4A4A]" />
              {streak}
            </motion.span>
          )}
          <span className="font-mono-timer text-[11px] font-semibold text-slate-500">
            Contoh {currentIdx + 1}/{tabSamples.length}
          </span>
        </div>
      </div>

      {/* Question Body (fixed uniform height across tabs & answered states) */}
      <div className="skd-scroll-subtle flex flex-1 flex-col overflow-y-auto p-4 sm:p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={sample.id}
            initial={{ opacity: 0.25, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: DUR_FAST, ease: EASE_OUT }}
            className="flex flex-1 flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
                <span>{sample.topic}</span>
                {!picked && (
                  <span className="hidden font-mono-timer text-[10px] text-slate-400 sm:inline">
                    Klik atau tekan A–E
                  </span>
                )}
              </div>

              <p className="mt-2 text-sm font-medium leading-relaxed text-[#0F172A] sm:min-h-[4rem] sm:text-[15px]">
                {sample.stem}
              </p>

              {/* Options List */}
              <div className="mt-3 space-y-1.5" role="radiogroup" aria-label={`Pilihan soal contoh ${sample.tab}`}>
              {sample.options.map((opt) => {
                const isSelected = picked === opt.label;
                const isBest = opt.label === sample.correctLabel;

                let rowClass =
                  'border-slate-200 bg-white text-slate-800 hover:border-[#2563EB]/50 hover:bg-slate-50';
                let badgeClass = 'bg-slate-100 text-slate-700';

                if (picked) {
                  if (isBest) {
                    rowClass = 'border-emerald-300 bg-emerald-50/90 text-emerald-950 font-medium';
                    badgeClass = 'bg-emerald-600 text-white';
                  } else if (isSelected && !isBest) {
                    rowClass = isTkp
                      ? 'border-[#2563EB]/50 bg-blue-50/70 text-[#0F172A]'
                      : 'border-rose-300 bg-rose-50/90 text-rose-950';
                    badgeClass = isTkp ? 'bg-[#2563EB] text-white' : 'bg-[#FF4A4A] text-white';
                  } else {
                    rowClass = 'border-slate-200/70 bg-slate-50/40 text-slate-500';
                  }
                }

                return (
                  <button
                    key={opt.label}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelect(opt.label)}
                    onMouseEnter={() => {
                      if (!picked) onHoverOption?.(true);
                    }}
                    onMouseLeave={() => {
                      if (!picked) onHoverOption?.(false);
                    }}
                    className={`skd-tap flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs leading-snug transition sm:text-[13px] ${rowClass}`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono-timer text-[11px] font-bold ${badgeClass}`}
                    >
                      {opt.label}
                    </span>
                    <span className="min-w-0 flex-1 pt-0.5">{opt.text}</span>
                    {picked && isTkp && typeof opt.weight === 'number' && (
                      <span
                        className={`mt-0.5 shrink-0 rounded-md px-1.5 py-0.5 font-mono-timer text-[11px] font-bold ${
                          opt.weight === 5
                            ? 'bg-emerald-600 text-white'
                            : isSelected
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-slate-200/80 text-slate-700'
                        }`}
                      >
                        +{opt.weight}
                      </span>
                    )}
                  </button>
                );
              })}
              </div>
            </div>

            {/* Reserved Feedback & Explanation Zone (zero height shift before vs after answering) */}
            <div className="mt-3">
              <AnimatePresence mode="wait" initial={false}>
                {picked ? (
                  <motion.div
                    key={`exp-${sample.id}`}
                    initial={{ opacity: 0.25 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.14, ease: EASE_OUT }}
                    className="min-h-[108px] rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 text-xs leading-relaxed text-slate-700"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 font-bold ${
                          isCorrect
                            ? 'text-emerald-700'
                            : isTkp
                              ? 'text-[#2563EB]'
                              : 'text-rose-700'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 shrink-0" />
                        )}
                        {isTkp
                          ? `Skor pilihanmu: +${pickedOption?.weight ?? 0} · Terbaik: ${sample.correctLabel} (+5)`
                          : isCorrect
                            ? `Tepat · Jawaban ${sample.correctLabel}`
                            : `Belum tepat · Jawaban ${sample.correctLabel}`}
                      </span>

                      <span className="rounded bg-white px-2 py-0.5 font-mono-timer text-[11px] font-bold text-[#0F172A] ring-1 ring-slate-200">
                        {isTkp ? `+${pickedOption?.weight ?? 0} poin` : isCorrect ? '+5 poin' : '0 poin'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-slate-600">{sample.explanation}</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`hint-${sample.id}`}
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.4 }}
                    transition={{ duration: 0.14, ease: EASE_OUT }}
                    className="flex min-h-[108px] items-center justify-center rounded-xl border border-dashed border-slate-200/90 bg-[#F8FAFC]/75 px-4 py-3 text-center text-xs leading-relaxed text-slate-400"
                  >
                    Pilih salah satu opsi A–E atau tekan tombol A–E di keyboard untuk melihat skor dan pembahasan langsung.
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer Strip inside Card */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-slate-200/80 bg-[#F8FAFC]/80 px-4 py-2.5 sm:px-5">
        <button
          type="button"
          onClick={handleNextSample}
          className="skd-tap inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 hover:text-[#0F172A]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Soal lain
        </button>

        <Link
          to={
            isAuthenticated
              ? sample.ctaTo
              : `/auth?tab=register&next=${encodeURIComponent(sample.ctaTo)}`
          }
          onMouseEnter={() => prefetchRoute(isAuthenticated ? sample.ctaTo : '/auth')}
          onFocus={() => prefetchRoute(isAuthenticated ? sample.ctaTo : '/auth')}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] hover:underline"
        >
          {isAuthenticated
            ? sample.ctaLabel
            : sample.tab === 'SKB'
              ? 'Daftar untuk Tryout SKB'
              : 'Daftar untuk mulai tryout'}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
        </div>
      </div>
    </div>
  );
}
