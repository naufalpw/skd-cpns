export const CATEGORIES = ['TWK', 'TIU', 'TKP'] as const;
export type Category = (typeof CATEGORIES)[number];

export const DEFAULT_EDITION_CODES = ['2026', '2024', '2019'] as const;
export const DEFAULT_EDITION_LABELS: Record<string, string> = {
  '2026': 'CPNS 2026',
  '2024': 'CPNS 2024',
  '2019': 'CPNS 2019',
};

export const USER_ROLES = ['user', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const QUESTION_STATUSES = ['draft', 'review', 'published', 'archived'] as const;
export type QuestionStatus = (typeof QUESTION_STATUSES)[number];

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const EXAM_RULE_MODES = ['full_cat', 'mini_tryout'] as const;
export type ExamRuleMode = (typeof EXAM_RULE_MODES)[number];

export const SESSION_MODES = ['mini_tryout', 'full_cat', 'drill'] as const;
export type SessionMode = (typeof SESSION_MODES)[number];

export const SESSION_STATUSES = ['in_progress', 'submitted', 'auto_submitted'] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

export const CANONICAL_LABELS = ['A', 'B', 'C', 'D', 'E'] as const;
export type CanonicalLabel = (typeof CANONICAL_LABELS)[number];

export const REPORT_REASONS = [
  'typo',
  'broken_image',
  'dubious_key',
  'unclear_explanation',
  'other',
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_STATUSES = ['open', 'in_review', 'resolved', 'dismissed'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  TWK: 'Tes Wawasan Kebangsaan',
  TIU: 'Tes Intelegensia Umum',
  TKP: 'Tes Karakteristik Pribadi',
};

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  typo: 'Salah Ketik',
  broken_image: 'Gambar Rusak / Tidak Muncul',
  dubious_key: 'Jawaban Meragukan',
  unclear_explanation: 'Pembahasan Kurang Jelas',
  other: 'Lainnya',
};

export const QUESTION_STATUS_LABELS: Record<QuestionStatus, string> = {
  draft: 'Draf',
  review: 'Tinjau',
  published: 'Aktif',
  archived: 'Arsip',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Mudah',
  medium: 'Sedang',
  hard: 'Sulit',
};

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  open: 'Baru',
  in_review: 'Ditinjau',
  resolved: 'Selesai',
  dismissed: 'Ditolak',
};

export function normalizeSessionRuleName(ruleName: string): string {
  return ruleName
    .replace(/^Drill Campuran SKD\b/i, 'Latihan Soal SKD')
    .replace(/^Drill Kategori\s+/i, 'Latihan ')
    .replace(/^Drill:\s*/i, 'Latihan ')
    .replace(/^Mode Latihan\s*\/\s*Drill$/i, 'Latihan Soal SKD');
}

export interface ParsedOptionRationale {
  lead: string | null;
  detail: string;
}

export function parseOptionRationale(rationale: string): ParsedOptionRationale {
  const trimmed = rationale.trim();
  const match = trimmed.match(/^([^—–]+?)\s*[—–]\s*(.+)$/s);
  if (!match) {
    return { lead: null, detail: trimmed };
  }
  const rawLead = match[1]!.trim();
  if (rawLead.length > 25) {
    return { lead: null, detail: trimmed };
  }
  const lead = /^keliru$/i.test(rawLead) ? 'Tidak Tepat' : rawLead;
  const detail = match[2]!.trim().replace(/\.+$/, '');
  return { lead, detail };
}

export const ERROR_CODES = {
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  CONFLICT: 'CONFLICT',
  RATE_LIMITED: 'RATE_LIMITED',
  PAYLOAD_TOO_LARGE: 'PAYLOAD_TOO_LARGE',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT',
  SESSION_EXPIRED: 'SESSION_EXPIRED',
  SESSION_ALREADY_SUBMITTED: 'SESSION_ALREADY_SUBMITTED',
  SUBMIT_NOT_READY: 'SUBMIT_NOT_READY',
  REVIEW_LOCKED: 'REVIEW_LOCKED',
  INSUFFICIENT_QUESTIONS: 'INSUFFICIENT_QUESTIONS',
  INVALID_IMPORT: 'INVALID_IMPORT',
} as const;
export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
