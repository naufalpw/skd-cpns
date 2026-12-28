import type { BlueprintConfig, CanonicalLabel, Category, Difficulty } from '@skd/shared';
import { TWK_SEED_QUESTIONS } from './seed-questions-twk';
import { TWK_EXTRA_SEED_QUESTIONS } from './seed-questions-twk-extra';
import { TIU_SEED_QUESTIONS } from './seed-questions-tiu';
import { TIU_EXTRA_SEED_QUESTIONS } from './seed-questions-tiu-extra';
import { TKP_SEED_QUESTIONS } from './seed-questions-tkp';
import { TKP_EXTRA_SEED_QUESTIONS } from './seed-questions-tkp-extra';
import { LEGACY_EDITION_SEED_QUESTIONS } from './seed-questions-legacy-editions';
import { loadRemadeSkdQuestions } from './seed-questions-remade';
import { loadRemadeHotsQuestions } from './seed-questions-hots-remade';
import { loadGapFill2026Questions } from './seed-questions-gap-2026';

export interface SeedSubTopic {
  category: Category;
  code: string;
  name: string;
  description: string;
}

export interface SeedRule {
  name: string;
  description: string;
  mode: 'full_cat' | 'mini_tryout';
  editionCode: string;
  editionLabel: string;
  editionHighlights: string[];
  durationMinutes: number;
  effectivePeriod: string;
  isActive: boolean;
  blueprintConfig: BlueprintConfig;
}

export interface SeedQuestionOption {
  canonicalLabel: CanonicalLabel;
  optionText: string;
  imageUrl?: string;
  scoreWeight: number;
  rationale?: string;
}

export interface SeedQuestion {
  seedKey: string;
  category: Category;
  subTopicCode: string;
  applicableEditions?: string[];
  legacyStems?: string[];
  stem: string;
  imageUrl?: string;
  imageAlt?: string;
  shuffleOptions: boolean;
  difficulty: Difficulty;
  explanation: string;
  options: SeedQuestionOption[];
}

export const SEED_SUB_TOPICS: SeedSubTopic[] = [
  // TWK
  {
    category: 'TWK',
    code: 'TWK_NASIONALISME',
    name: 'Nasionalisme',
    description: 'Kesadaran kebangsaan, sejarah pergerakan, persatuan, dan pengutamaan kepentingan bangsa.',
  },
  {
    category: 'TWK',
    code: 'TWK_INTEGRITAS',
    name: 'Integritas',
    description: 'Kejujuran, konsistensi etika publik, pencegahan korupsi, gratifikasi, dan konflik kepentingan.',
  },
  {
    category: 'TWK',
    code: 'TWK_BELA_NEGARA',
    name: 'Bela Negara',
    description: 'Peran aktif warga negara dan ASN menghadapi ancaman militer/non-militer serta bela profesi.',
  },
  {
    category: 'TWK',
    code: 'TWK_PILAR_NEGARA',
    name: 'Empat Konsensus Kebangsaan',
    description:
      'Pancasila, UUD NRI Tahun 1945, NKRI, dan Bhinneka Tunggal Ika (KepmenPANRB 674/2026).',
  },
  {
    category: 'TWK',
    code: 'TWK_BAHASA_INDONESIA',
    name: 'Bahasa Indonesia',
    description: 'Penggunaan bahasa baku sesuai EYD, kalimat efektif, serta penalaran wacana.',
  },
  // TIU
  {
    category: 'TIU',
    code: 'TIU_VERBAL',
    name: 'Verbal',
    description: 'Silogisme, Analitis, Penalaran Induktif (2026), dan Analogi Kata (2019/2024).',
  },
  {
    category: 'TIU',
    code: 'TIU_NUMERIK',
    name: 'Numerik',
    description: 'Berhitung cepat, deret angka, perbandingan kuantitatif (X vs Y), dan soal cerita.',
  },
  {
    category: 'TIU',
    code: 'TIU_FIGURAL',
    name: 'Figural',
    description: 'Serial, Analogi Gambar, Penalaran Matriks 3×3 (2026), dan Ketidaksamaan Gambar (2019/2024).',
  },
  // TKP
  {
    category: 'TKP',
    code: 'TKP_PELAYANAN_PUBLIK',
    name: 'Pelayanan Publik',
    description: 'Keramahan, kecekatan, empati, inklusivitas, dan efektivitas pelayanan kepada masyarakat.',
  },
  {
    category: 'TKP',
    code: 'TKP_JEJARING_KERJA',
    name: 'Jejaring Kerja',
    description: 'Kolaborasi, koordinasi lintas unit, dan pembangunan relasi profesional.',
  },
  {
    category: 'TKP',
    code: 'TKP_SOSIAL_BUDAYA',
    name: 'Sosial Budaya',
    description: 'Adaptasi keberagaman, toleransi, dan penghormatan nilai lokal lintas generasi.',
  },
  {
    category: 'TKP',
    code: 'TKP_TIK',
    name: 'Teknologi Informasi & Komunikasi',
    description: 'Adaptasi sistem kerja digital, pemanfaatan AI secara etis (2026), dan keamanan siber ASN.',
  },
  {
    category: 'TKP',
    code: 'TKP_PROFESIONALISME',
    name: 'Profesionalisme',
    description: 'Tanggung jawab, ketelitian, orientasi mutu, dan manajemen prioritas.',
  },
  {
    category: 'TKP',
    code: 'TKP_ANTI_RADIKALISME',
    name: 'Anti Radikalisme',
    description: 'Moderasi beragama, pencegahan intoleransi & ujaran kebencian (mulai CPNS 2021–2026).',
  },
];

export const SEED_EXAM_RULES: SeedRule[] = [
  // ================= EDISI CPNS 2026 (KepmenPANRB No. 674/2026) =================
  {
    name: 'SKD CPNS 2026',
    description:
      '110 soal (TWK 30, TIU 35, TKP 45), 100 menit. Termasuk Penalaran Induktif dan Matriks 3×3.',
    mode: 'full_cat',
    editionCode: '2026',
    editionLabel: 'CPNS 2026',
    editionHighlights: [
      'Penalaran Induktif',
      'Matriks 3×3',
      'Tanpa Analogi & Ketidaksamaan',
      'TKP AI & Anti-Radikalisme',
    ],
    durationMinutes: 100,
    effectivePeriod: 'KepmenPANRB 674/2026',
    isActive: true,
    blueprintConfig: {
      categories: {
        TWK: {
          count: 30,
          passingGrade: 65,
          subTopics: {
            TWK_NASIONALISME: 6,
            TWK_INTEGRITAS: 6,
            TWK_BELA_NEGARA: 6,
            TWK_PILAR_NEGARA: 6,
            TWK_BAHASA_INDONESIA: 6,
          },
        },
        TIU: {
          count: 35,
          passingGrade: 80,
          subTopics: {
            TIU_VERBAL: 12,
            TIU_NUMERIK: 13,
            TIU_FIGURAL: 10,
          },
        },
        TKP: {
          count: 45,
          passingGrade: 166,
          subTopics: {
            TKP_PELAYANAN_PUBLIK: 8,
            TKP_JEJARING_KERJA: 7,
            TKP_SOSIAL_BUDAYA: 7,
            TKP_TIK: 8,
            TKP_PROFESIONALISME: 8,
            TKP_ANTI_RADIKALISME: 7,
          },
        },
      },
    },
  },
  {
    name: 'Mini-Tryout CPNS 2026',
    description: '15 soal acak sesuai kisi-kisi CPNS 2026.',
    mode: 'mini_tryout',
    editionCode: '2026',
    editionLabel: 'CPNS 2026',
    editionHighlights: [
      'Penalaran Induktif',
      'Matriks 3×3',
      'Tanpa Analogi & Ketidaksamaan',
    ],
    durationMinutes: 15,
    effectivePeriod: 'KepmenPANRB 674/2026',
    isActive: true,
    blueprintConfig: {
      categories: {
        TWK: {
          count: 5,
          passingGrade: 15,
          subTopics: {
            TWK_NASIONALISME: 1,
            TWK_INTEGRITAS: 1,
            TWK_BELA_NEGARA: 1,
            TWK_PILAR_NEGARA: 1,
            TWK_BAHASA_INDONESIA: 1,
          },
        },
        TIU: {
          count: 5,
          passingGrade: 15,
          subTopics: {
            TIU_VERBAL: 2,
            TIU_NUMERIK: 2,
            TIU_FIGURAL: 1,
          },
        },
        TKP: {
          count: 5,
          passingGrade: 18,
          subTopics: {
            TKP_PELAYANAN_PUBLIK: 1,
            TKP_JEJARING_KERJA: 1,
            TKP_SOSIAL_BUDAYA: 1,
            TKP_TIK: 1,
            TKP_ANTI_RADIKALISME: 1,
          },
        },
      },
    },
  },

  // ================= EDISI CPNS 2024 (KepmenPANRB No. 321/2024) =================
  {
    name: 'SKD CPNS 2024',
    description:
      '110 soal (TWK 30, TIU 35, TKP 45), 100 menit. Termasuk Analogi Kata, Ketidaksamaan, dan Anti-Radikalisme.',
    mode: 'full_cat',
    editionCode: '2024',
    editionLabel: 'CPNS 2024',
    editionHighlights: [
      'Analogi Kata & Silogisme',
      'Ketidaksamaan & Serial Gambar',
      'TWK HOTS',
      'TKP + Anti-Radikalisme',
    ],
    durationMinutes: 100,
    effectivePeriod: 'KepmenPANRB 321/2024',
    isActive: true,
    blueprintConfig: {
      categories: {
        TWK: {
          count: 30,
          passingGrade: 65,
          subTopics: {
            TWK_NASIONALISME: 6,
            TWK_INTEGRITAS: 6,
            TWK_BELA_NEGARA: 6,
            TWK_PILAR_NEGARA: 6,
            TWK_BAHASA_INDONESIA: 6,
          },
        },
        TIU: {
          count: 35,
          passingGrade: 80,
          subTopics: {
            TIU_VERBAL: 12,
            TIU_NUMERIK: 13,
            TIU_FIGURAL: 10,
          },
        },
        TKP: {
          count: 45,
          passingGrade: 166,
          subTopics: {
            TKP_PELAYANAN_PUBLIK: 8,
            TKP_JEJARING_KERJA: 7,
            TKP_SOSIAL_BUDAYA: 7,
            TKP_TIK: 8,
            TKP_PROFESIONALISME: 8,
            TKP_ANTI_RADIKALISME: 7,
          },
        },
      },
    },
  },
  {
    name: 'Mini-Tryout CPNS 2024',
    description: '15 soal acak sesuai kisi-kisi CPNS 2024.',
    mode: 'mini_tryout',
    editionCode: '2024',
    editionLabel: 'CPNS 2024',
    editionHighlights: [
      'Analogi Kata',
      'Ketidaksamaan Gambar',
      'TKP Anti-Radikalisme',
    ],
    durationMinutes: 15,
    effectivePeriod: 'KepmenPANRB 321/2024',
    isActive: true,
    blueprintConfig: {
      categories: {
        TWK: {
          count: 5,
          passingGrade: 15,
          subTopics: {
            TWK_NASIONALISME: 1,
            TWK_INTEGRITAS: 1,
            TWK_BELA_NEGARA: 1,
            TWK_PILAR_NEGARA: 1,
            TWK_BAHASA_INDONESIA: 1,
          },
        },
        TIU: {
          count: 5,
          passingGrade: 15,
          subTopics: {
            TIU_VERBAL: 2,
            TIU_NUMERIK: 2,
            TIU_FIGURAL: 1,
          },
        },
        TKP: {
          count: 5,
          passingGrade: 18,
          subTopics: {
            TKP_PELAYANAN_PUBLIK: 1,
            TKP_JEJARING_KERJA: 1,
            TKP_SOSIAL_BUDAYA: 1,
            TKP_TIK: 1,
            TKP_ANTI_RADIKALISME: 1,
          },
        },
      },
    },
  },

  // ================= EDISI CPNS 2019 (PermenPANRB No. 24/2019) =================
  {
    name: 'SKD CPNS 2019',
    description:
      '100 soal (TWK 35, TIU 30, TKP 35), 90 menit, Batas Lulus TKP 126. Tanpa Anti-Radikalisme.',
    mode: 'full_cat',
    editionCode: '2019',
    editionLabel: 'CPNS 2019',
    editionHighlights: [
      '100 soal / 90 menit',
      'Batas Lulus TKP 126 • Tanpa Anti-Radikalisme',
      'TWK Ketatanegaraan & Sejarah',
      'Analogi Kata & Ketidaksamaan',
    ],
    durationMinutes: 90,
    effectivePeriod: 'PermenPANRB 24/2019',
    isActive: true,
    blueprintConfig: {
      categories: {
        TWK: {
          count: 35,
          passingGrade: 65,
          subTopics: {
            TWK_NASIONALISME: 7,
            TWK_INTEGRITAS: 7,
            TWK_BELA_NEGARA: 7,
            TWK_PILAR_NEGARA: 7,
            TWK_BAHASA_INDONESIA: 7,
          },
        },
        TIU: {
          count: 30,
          passingGrade: 80,
          subTopics: {
            TIU_VERBAL: 10,
            TIU_NUMERIK: 12,
            TIU_FIGURAL: 8,
          },
        },
        TKP: {
          count: 35,
          passingGrade: 126,
          subTopics: {
            TKP_PELAYANAN_PUBLIK: 7,
            TKP_JEJARING_KERJA: 7,
            TKP_SOSIAL_BUDAYA: 7,
            TKP_TIK: 7,
            TKP_PROFESIONALISME: 7,
          },
        },
      },
    },
  },
  {
    name: 'Mini-Tryout CPNS 2019',
    description: '15 soal acak sesuai kisi-kisi CPNS 2019.',
    mode: 'mini_tryout',
    editionCode: '2019',
    editionLabel: 'CPNS 2019',
    editionHighlights: [
      'Tanpa Anti-Radikalisme',
      'Analogi Kata & Ketidaksamaan',
      'TWK Ketatanegaraan',
    ],
    durationMinutes: 15,
    effectivePeriod: 'PermenPANRB 24/2019',
    isActive: true,
    blueprintConfig: {
      categories: {
        TWK: {
          count: 5,
          passingGrade: 15,
          subTopics: {
            TWK_NASIONALISME: 1,
            TWK_INTEGRITAS: 1,
            TWK_BELA_NEGARA: 1,
            TWK_PILAR_NEGARA: 1,
            TWK_BAHASA_INDONESIA: 1,
          },
        },
        TIU: {
          count: 5,
          passingGrade: 15,
          subTopics: {
            TIU_VERBAL: 2,
            TIU_NUMERIK: 2,
            TIU_FIGURAL: 1,
          },
        },
        TKP: {
          count: 5,
          passingGrade: 16,
          subTopics: {
            TKP_PELAYANAN_PUBLIK: 1,
            TKP_JEJARING_KERJA: 1,
            TKP_SOSIAL_BUDAYA: 1,
            TKP_TIK: 1,
            TKP_PROFESIONALISME: 1,
          },
        },
      },
    },
  },
];

export const SEED_QUESTIONS: SeedQuestion[] = [
  ...TWK_SEED_QUESTIONS,
  ...TWK_EXTRA_SEED_QUESTIONS,
  ...TIU_SEED_QUESTIONS,
  ...TIU_EXTRA_SEED_QUESTIONS,
  ...TKP_SEED_QUESTIONS,
  ...TKP_EXTRA_SEED_QUESTIONS,
  ...LEGACY_EDITION_SEED_QUESTIONS,
  ...loadRemadeSkdQuestions(),
  ...loadRemadeHotsQuestions(),
  ...loadGapFill2026Questions(),
];
