import { z } from 'zod';
import {
  CANONICAL_LABELS,
  CATEGORIES,
  DIFFICULTIES,
  EXAM_RULE_MODES,
  QUESTION_STATUSES,
  REPORT_REASONS,
  REPORT_STATUSES,
  SESSION_MODES,
  type Category,
} from '../constants';

// --- Auth ---
export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter').max(100),
  email: z.string().trim().email('Format email tidak valid').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password minimal 8 karakter')
    .max(128, 'Password maksimal 128 karakter'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').toLowerCase(),
  password: z.string().min(1, 'Password wajib diisi').max(128),
});

// --- Question & Options ---
export const questionOptionInputSchema = z.object({
  canonicalLabel: z.enum(CANONICAL_LABELS),
  optionText: z.string().trim().min(1, 'Teks opsi wajib diisi').max(2000),
  imageUrl: z.string().trim().max(500).nullable().optional(),
  scoreWeight: z.number().int().min(0).max(5),
  rationale: z.string().trim().max(2000).nullable().optional(),
});

export function validateOptionWeightsForCategory(
  category: Category,
  weights: number[],
): { valid: boolean; error?: string } {
  if (weights.length !== 5) {
    return { valid: false, error: 'Soal wajib memiliki tepat 5 opsi (A–E).' };
  }

  if (category === 'TWK' || category === 'TIU') {
    const fives = weights.filter((w) => w === 5).length;
    const zeros = weights.filter((w) => w === 0).length;
    if (fives !== 1 || zeros !== 4) {
      return {
        valid: false,
        error: `Soal ${category} harus memiliki tepat 1 opsi bernilai 5 dan 4 opsi bernilai 0 (ditemukan bobot: [${weights.join(', ')}]).`,
      };
    }
    return { valid: true };
  }

  // TKP: exact permutation of 1, 2, 3, 4, 5
  const sorted = [...weights].sort((a, b) => a - b);
  const expected = [1, 2, 3, 4, 5];
  const isExact = sorted.every((val, idx) => val === expected[idx]);
  if (!isExact) {
    return {
      valid: false,
      error: `Soal TKP harus memiliki bobot unik 1, 2, 3, 4, dan 5 tanpa duplikat (ditemukan bobot: [${weights.join(', ')}]).`,
    };
  }
  return { valid: true };
}

export const questionUpsertSchema = z
  .object({
    category: z.enum(CATEGORIES),
    subTopicId: z.string().uuid('Sub-topik tidak valid'),
    stem: z.string().trim().min(5, 'Teks soal minimal 5 karakter').max(5000),
    imageUrl: z.string().trim().max(500).nullable().optional(),
    imageAlt: z.string().trim().max(300).nullable().optional(),
    shuffleOptions: z.boolean().default(true),
    difficulty: z.enum(DIFFICULTIES).default('medium'),
    status: z.enum(QUESTION_STATUSES).default('draft'),
    applicableEditions: z
      .array(z.string().trim().min(2).max(32))
      .min(1, 'Minimal pilih 1 edisi tahun')
      .default(['2026']),
    explanation: z.string().trim().min(5, 'Pembahasan minimal 5 karakter').max(5000),
    options: z.array(questionOptionInputSchema).length(5, 'Harus memiliki tepat 5 opsi (A–E)'),
  })
  .superRefine((data, ctx) => {
    const labels = new Set(data.options.map((o) => o.canonicalLabel));
    if (labels.size !== 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['options'],
        message: 'Label opsi A, B, C, D, E harus unik dan lengkap.',
      });
    }
    const check = validateOptionWeightsForCategory(
      data.category,
      data.options.map((o) => o.scoreWeight),
    );
    if (!check.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['options'],
        message: check.error ?? 'Bobot opsi tidak valid.',
      });
    }
  });

export const questionStatusPatchSchema = z.object({
  status: z.enum(QUESTION_STATUSES),
});

// --- Exam Rules & Blueprint ---
export const categoryBlueprintSchema = z
  .object({
    count: z.number().int().min(0).max(200),
    passingGrade: z.number().int().min(0).max(1000),
    subTopics: z.record(z.string().min(1), z.number().int().min(0).max(200)),
  })
  .superRefine((val, ctx) => {
    const subSum = Object.values(val.subTopics).reduce((a, b) => a + b, 0);
    if (subSum !== val.count) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['subTopics'],
        message: `Jumlah kuota sub-topik (${subSum}) harus sama dengan kuota kategori (${val.count}).`,
      });
    }
  });

export const blueprintConfigSchema = z.object({
  categories: z.object({
    TWK: categoryBlueprintSchema,
    TIU: categoryBlueprintSchema,
    TKP: categoryBlueprintSchema,
  }),
});

export type BlueprintConfig = z.infer<typeof blueprintConfigSchema>;

export const examRuleUpsertSchema = z
  .object({
    name: z.string().trim().min(3, 'Nama aturan minimal 3 karakter').max(160),
    description: z.string().trim().max(1000).nullable().optional(),
    mode: z.enum(EXAM_RULE_MODES),
    editionCode: z.string().trim().min(2, 'Kode edisi minimal 2 karakter').max(32).default('2026'),
    editionLabel: z.string().trim().min(2, 'Label edisi minimal 2 karakter').max(80).default('CPNS 2026'),
    editionHighlights: z.array(z.string().trim().min(1).max(240)).max(8).default([]),
    durationMinutes: z.number().int().min(1).max(300),
    effectivePeriod: z.string().trim().max(80).nullable().optional(),
    isActive: z.boolean().optional(),
    blueprintConfig: blueprintConfigSchema,
  })
  .superRefine((data, ctx) => {
    const total =
      data.blueprintConfig.categories.TWK.count +
      data.blueprintConfig.categories.TIU.count +
      data.blueprintConfig.categories.TKP.count;
    if (total < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['blueprintConfig'],
        message: 'Total soal dalam blueprint minimal 1.',
      });
    }
  });

// --- Sessions & Answers ---
export const createSessionSchema = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('mini_tryout'),
    examRuleId: z.string().uuid().optional(),
    editionCode: z.string().trim().min(2).max(32).optional(),
  }),
  z.object({
    mode: z.literal('full_cat'),
    examRuleId: z.string().uuid().optional(),
    editionCode: z.string().trim().min(2).max(32).optional(),
    tryoutPackageId: z.string().uuid().optional(),
    tryoutPackageCode: z.string().trim().min(3).max(64).optional(),
  }),
  z.object({
    mode: z.literal('drill'),
    editionCode: z.string().trim().min(2).max(32).optional(),
    category: z.enum(CATEGORIES).optional(),
    subTopicIds: z.array(z.string().uuid()).optional(),
    questionCount: z.number().int().min(1).max(110).default(10),
    durationMinutes: z.number().int().min(1).max(180).default(20),
    instantFeedback: z.boolean().default(false),
  }),
]);

export const answerUpdateItemSchema = z.object({
  itemId: z.string().uuid(),
  selectedOptionId: z.string().uuid().nullable().optional(),
  isDoubtful: z.boolean().optional(),
  timeSpentSeconds: z.number().int().min(0).max(86400).optional(),
  clientSeq: z.number().int().min(0),
});

export const batchSaveAnswersSchema = z.object({
  items: z.array(answerUpdateItemSchema).min(1).max(150),
});

export const drillCheckItemSchema = z.object({
  selectedOptionId: z.string().uuid(),
  timeSpentSeconds: z.number().int().min(0).max(86400).optional(),
});

// --- Reports ---
export const createReportSchema = z.object({
  reason: z.enum(REPORT_REASONS),
  description: z.string().trim().min(5, 'Deskripsi laporan minimal 5 karakter').max(1500),
});

export const updateReportSchema = z.object({
  status: z.enum(REPORT_STATUSES),
  adminNote: z.string().trim().max(1500).nullable().optional(),
});

// --- Study Progress Checklist ---
const studyItemKeySchema = z
  .string()
  .trim()
  .regex(/^[a-z0-9:_-]{3,120}$/i, 'Format kunci item belajar tidak valid');

export const updateStudyProgressSchema = z.union([
  z.object({
    itemKey: studyItemKeySchema,
    completed: z.boolean(),
  }),
  z.object({
    completedKeys: z.array(studyItemKeySchema).max(250),
  }),
]);

// --- SKB Server Simulation Schemas ---
export const skbAgencyIdSchema = z.enum(['kemenkum', 'koperasi']);

export const skbCreateSessionSchema = z.object({
  agencyId: skbAgencyIdSchema,
  positionId: z.string().trim().min(3).max(100),
  packageCode: z.string().trim().min(3).max(80).optional(),
});

export const skbSaveAnswerItemSchema = z.object({
  questionId: z.string().trim().min(3).max(80),
  selectedOriginalIndex: z.number().int().min(0).max(4).nullable().optional(),
  isDoubtful: z.boolean().optional(),
  clientSeq: z.number().int().min(0),
});

export const skbBatchSaveAnswersSchema = z.object({
  items: z.array(skbSaveAnswerItemSchema).min(1).max(150),
  currentIndex: z.number().int().min(0).max(200).optional(),
});

export const skbImportLegacySchema = z.object({
  agencyId: skbAgencyIdSchema,
  positionId: z.string().trim().min(3).max(100),
  packageCode: z.string().trim().min(3).max(80).optional(),
  answers: z.record(z.string().trim().min(1).max(80), z.number().int().min(0).max(4)).default({}),
  doubtful: z.array(z.string().trim().min(1).max(80)).max(150).default([]),
  index: z.number().int().min(0).max(200).default(0),
  deadline: z.number().int().positive().optional(),
  submitted: z.boolean().default(false),
});

// --- Practice & Submaterial Quiz Account Sync ---
export const practiceScopeKeySchema = z
  .string()
  .trim()
  .regex(
    /^(skb:primary:[a-z0-9_-]{3,90}|skb:supporting:[a-z0-9_-]{3,90}|skd:quiz:[a-z0-9_-]{3,60})$/i,
    'Format scope progres latihan tidak valid',
  );

export const practiceAnswerValueSchema = z.union([
  z.number().int().min(0).max(4),
  z.enum(CANONICAL_LABELS),
]);

export const updatePracticeProgressSchema = z.object({
  answers: z.record(z.string().trim().min(1).max(80), practiceAnswerValueSchema),
});

export type PracticeAnswerValue = z.infer<typeof practiceAnswerValueSchema>;

export interface SkbSnapshotOption {
  originalIndex: number;
  displayLabel: (typeof CANONICAL_LABELS)[number];
  text: string;
}

export interface SkbSnapshotQuestion {
  id: string;
  questionOrder: number;
  moduleId: string;
  moduleTitle: string;
  syllabusGroup: string;
  stem: string;
  options: SkbSnapshotOption[];
  correctOriginalIndex: number;
  correctDisplayLabel: (typeof CANONICAL_LABELS)[number];
  explanation: string;
  origin: 'original_practice';
}

// --- Shared DTO Types ---
export interface RuleSnapshot {
  ruleId: string | null;
  ruleName: string;
  mode: (typeof SESSION_MODES)[number];
  editionCode?: string | null;
  editionLabel?: string | null;
  tryoutPackageId?: string | null;
  tryoutPackageCode?: string | null;
  tryoutPackageTitle?: string | null;
  effectivePeriod: string | null;
  durationMinutes: number;
  targetTotalQuestions: number;
  actualTotalQuestions: number;
  categories: Record<
    Category,
    {
      targetCount: number;
      actualCount: number;
      passingGrade: number;
      maxScore: number;
    }
  >;
}

export interface SessionMetricsSnapshot {
  answeredCount: number;
  unansweredCount: number;
  doubtfulCount: number;
  totalTimeSpentSeconds: number;
  avgTimePerCategory: Record<
    Category,
    {
      questionCount: number;
      totalSeconds: number;
      avgSeconds: number;
    }
  >;
}

export interface ImportRowError {
  row: number;
  field: string;
  code: string;
  message: string;
}

export interface BulkImportResult {
  dryRun: boolean;
  totalRows: number;
  validCount: number;
  errorCount: number;
  errors: ImportRowError[];
  importedCount: number;
  importedIds: string[];
  preview?: Array<{
    row: number;
    category: Category;
    subTopicCode: string;
    stemPreview: string;
    shuffleOptions: boolean;
    applicableEditions?: string[];
    status: string;
  }>;
}
