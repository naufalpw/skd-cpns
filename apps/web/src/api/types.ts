import type {
  BlueprintConfig,
  CanonicalLabel,
  Category,
  Difficulty,
  ExamRuleMode,
  QuestionStatus,
  ReportReason,
  ReportStatus,
  RuleSnapshot,
  SessionMetricsSnapshot,
  SessionMode,
  SessionStatus,
  UserRole,
} from '@skd/shared';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface SubTopicItem {
  id: string;
  category: Category;
  code: string;
  name: string;
  description: string | null;
  publishedCount: number;
}

export interface EditionSummaryDto {
  editionCode: string;
  editionLabel: string;
  effectivePeriod: string | null;
}

export interface TaxonomyResponse {
  editionCode?: string | null;
  editions?: EditionSummaryDto[];
  subTopics: SubTopicItem[];
  categoryTotals: Record<Category, number>;
  totalPublished: number;
}

export interface ExamRuleDto {
  id: string;
  name: string;
  description: string | null;
  mode: ExamRuleMode;
  editionCode: string;
  editionLabel: string;
  editionHighlights: string[];
  durationMinutes: number;
  totalQuestions: number;
  blueprintConfig: BlueprintConfig;
  isActive: boolean;
  effectivePeriod: string | null;
  createdAt?: string;
  updatedAt: string;
}

export interface EditionBundleDto {
  editionCode: string;
  editionLabel: string;
  effectivePeriod: string | null;
  editionHighlights: string[];
  fullCat: ExamRuleDto | null;
  miniTryout: ExamRuleDto | null;
  availableQuestions: Record<Category, number>;
  totalAvailableQuestions: number;
}

export interface ActiveRulesResponse {
  defaultEditionCode: string;
  editions: EditionBundleDto[];
  fullCat: ExamRuleDto | null;
  miniTryout: ExamRuleDto | null;
  availableQuestions: Record<Category, number>;
  totalAvailableQuestions: number;
}

export interface CatOptionDto {
  id: string;
  displayLabel: CanonicalLabel;
  optionText: string;
  imageUrl: string | null;
}

export interface RevealedFeedbackDto {
  awardedScore: number;
  bestOptionId: string | null;
  bestDisplayLabel: CanonicalLabel | null;
  explanation: string;
  optionWeights: Array<{
    optionId: string;
    displayLabel: CanonicalLabel;
    scoreWeight: number;
    rationale: string | null;
  }>;
}

export interface CatSessionItemDto {
  id: string;
  questionOrder: number;
  category: Category;
  subTopicId: string;
  subTopicCode: string;
  subTopicName: string;
  stem: string;
  imageUrl: string | null;
  imageAlt: string | null;
  options: CatOptionDto[];
  selectedOptionId: string | null;
  isDoubtful: boolean;
  timeSpentSeconds: number;
  clientSeq: number;
  isRevealed: boolean;
  revealedFeedback?: RevealedFeedbackDto;
}

export interface CatSessionResponse {
  id: string;
  mode: SessionMode;
  instantFeedback: boolean;
  status: SessionStatus;
  ruleSnapshot: RuleSnapshot;
  totalQuestions: number;
  durationSeconds: number;
  startedAt: string;
  expiresAt: string;
  submittedAt: string | null;
  serverNow: string;
  remainingSeconds: number;
  networkGraceSeconds: number;
  items: CatSessionItemDto[];
}

export interface CategoryScoreCardDto {
  score: number;
  maxScore: number;
  passingGrade: number;
  passed: boolean | null;
  questionCount: number;
}

export interface SessionResultResponse {
  id: string;
  mode: SessionMode;
  status: SessionStatus;
  startedAt: string;
  expiresAt: string;
  submittedAt: string | null;
  ruleSnapshot: RuleSnapshot;
  scores: {
    total: number;
    maxTotal: number;
    twk: CategoryScoreCardDto;
    tiu: CategoryScoreCardDto;
    tkp: CategoryScoreCardDto;
    passedOverall: boolean | null;
  };
  metrics: SessionMetricsSnapshot | null;
}

export interface ReviewOptionDto {
  id: string;
  displayLabel: CanonicalLabel;
  canonicalLabel: CanonicalLabel;
  optionText: string;
  imageUrl: string | null;
  scoreWeight: number;
  rationale: string | null;
}

export interface ReviewItemDto {
  id: string;
  questionId: string;
  questionVersion: number;
  questionOrder: number;
  category: Category;
  subTopicId: string;
  subTopicCode: string;
  subTopicName: string;
  stem: string;
  imageUrl: string | null;
  imageAlt: string | null;
  explanation: string;
  selectedOptionId: string | null;
  selectedDisplayLabel: CanonicalLabel | null;
  bestOptionId: string | null;
  bestDisplayLabel: CanonicalLabel | null;
  awardedScore: number;
  isDoubtful: boolean;
  isEmpty: boolean;
  isWrong: boolean;
  timeSpentSeconds: number;
  options: ReviewOptionDto[];
}

export interface SessionReviewResponse {
  session: SessionResultResponse;
  counts: {
    all: number;
    wrong: number;
    empty: number;
    doubtful: number;
  };
  items: ReviewItemDto[];
}

export interface UserHistoryResponse {
  page: number;
  pageSize: number;
  total: number;
  items: Array<{
    id: string;
    mode: SessionMode;
    status: SessionStatus;
    ruleName: string;
    editionCode: string | null;
    editionLabel: string | null;
    totalQuestions: number;
    scoreTwk: number | null;
    scoreTiu: number | null;
    scoreTkp: number | null;
    scoreTotal: number | null;
    maxTotal: number;
    passedTwk: boolean | null;
    passedTiu: boolean | null;
    passedTkp: boolean | null;
    passedOverall: boolean | null;
    startedAt: string;
    submittedAt: string | null;
  }>;
}

export interface UserAnalyticsResponse {
  summary: {
    totalCompletedSessions: number;
    passedSessions: number;
    bestScore: number;
    averageScore: number;
  };
  scoreTrend: Array<{
    index: number;
    sessionId: string;
    mode: SessionMode;
    ruleName: string;
    date: string;
    scoreTwk: number;
    scoreTiu: number;
    scoreTkp: number;
    scoreTotal: number;
    maxTotal: number;
    passedOverall: boolean | null;
  }>;
  subTopicPerformance: Array<{
    subTopicId: string;
    subTopicCode: string;
    subTopicName: string;
    category: Category;
    attempts: number;
    totalAwarded: number;
    maxPossible: number;
    accuracyPct: number;
    perfectRatePct: number;
  }>;
  weakestSubTopics: Array<{
    subTopicId: string;
    subTopicCode: string;
    subTopicName: string;
    category: Category;
    attempts: number;
    totalAwarded: number;
    maxPossible: number;
    accuracyPct: number;
    perfectRatePct: number;
  }>;
}

// --- Admin DTOs ---
export interface AdminQuestionListItem {
  id: string;
  questionGroupId: string;
  version: number;
  status: QuestionStatus;
  category: Category;
  subTopicId: string;
  subTopicCode: string;
  subTopicName: string;
  stem: string;
  imageUrl: string | null;
  imageAlt: string | null;
  shuffleOptions: boolean;
  difficulty: Difficulty;
  applicableEditions: string[];
  usageCount: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface AdminQuestionDetail extends AdminQuestionListItem {
  explanation: string;
  options: Array<{
    id: string;
    canonicalLabel: CanonicalLabel;
    displayOrder: number;
    optionText: string;
    imageUrl: string | null;
    scoreWeight: number;
    rationale: string | null;
  }>;
  versions: Array<{
    id: string;
    version: number;
    status: QuestionStatus;
    updatedAt: string;
    deletedAt: string | null;
  }>;
}

export interface AdminReportItem {
  id: string;
  questionId: string;
  sessionId: string | null;
  reason: ReportReason;
  description: string;
  status: ReportStatus;
  adminNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
  reporter: { name: string | null; email: string | null } | null;
  question: {
    id: string;
    category: Category;
    stem: string;
    version: number;
    status: QuestionStatus;
    subTopicName: string;
  };
}

export interface StudyProgressResponse {
  completedKeys: string[];
}
