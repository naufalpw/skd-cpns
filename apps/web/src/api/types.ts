import type {
  BlueprintConfig,
  CanonicalLabel,
  Category,
  Difficulty,
  ExamRuleMode,
  PracticeAnswerValue,
  QuestionStatus,
  ReportReason,
  ReportStatus,
  RuleSnapshot,
  SessionMetricsSnapshot,
  SessionMode,
  SessionStatus,
  SkbAgencyId,
  SkbResolvedSource,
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
    tryoutPackageId?: string | null;
    tryoutPackageCode?: string | null;
    tryoutPackageTitle?: string | null;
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

export interface PracticeProgressResponse {
  scopes: Record<
    string,
    {
      answers: Record<string, PracticeAnswerValue>;
      updatedAt: string;
    }
  >;
}

// --- Structured Tryout Packages (SKD) ---
export interface TryoutPackageUserProgressDto {
  activeSessionId: string | null;
  activeExpiresAt: string | null;
  attemptCount: number;
  bestScore: number | null;
  passedBest: boolean | null;
  lastSessionId: string | null;
  lastStatus: SessionStatus | null;
  lastSubmittedAt: string | null;
  lastScoreTotal: number | null;
  lastPassedOverall: boolean | null;
}

export interface TryoutPackageItemDto {
  id: string;
  code: string;
  packageNumber: number;
  title: string;
  description: string | null;
  editionCode: string;
  editionLabel: string;
  examRuleId: string | null;
  totalQuestions: number;
  durationMinutes: number;
  composition: Record<Category, { count: number; passingGrade: number }>;
  userProgress: TryoutPackageUserProgressDto | null;
}

export interface TryoutPackagesResponse {
  editionCode: string;
  editionLabel: string;
  packages: TryoutPackageItemDto[];
}

// --- Server-Authoritative SKB Simulation DTOs ---
export interface SkbPackageUserProgressDto {
  activeSessionId: string | null;
  activeExpiresAt: string | null;
  attemptCount: number;
  bestCorrect: number | null;
  bestPercent: number | null;
  lastSessionId: string | null;
  lastStatus: SessionStatus | null;
  lastSubmittedAt: string | null;
}

export interface SkbPackageItemDto {
  code: string;
  packageNumber: number;
  title: string;
  themeLabel: string;
  description: string;
  totalQuestions: number;
  durationMinutes: number;
  durationNote: string;
  userProgress: SkbPackageUserProgressDto | null;
}

export interface SkbCatalogPositionDto {
  id: string;
  positionLabel: string;
  overview: string;
  mandatoryStatusBanner: string;
  asOf: string;
  sources: SkbResolvedSource[];
  packages: SkbPackageItemDto[];
}

export interface SkbCatalogAgencyDto {
  id: SkbAgencyId;
  shortName: string;
  fullName: string;
  positions: SkbCatalogPositionDto[];
}

export interface SkbActiveSessionBannerDto {
  sessionId: string;
  agencyId: SkbAgencyId;
  agencyName: string;
  positionId: string;
  positionLabel: string;
  packageCode: string;
  packageTitle: string;
  totalQuestions: number;
  expiresAt: string;
  remainingSeconds: number;
}

export interface SkbPackagesResponse {
  serverNow: string;
  catalogVersion: string;
  asOf: string;
  durationNote: string;
  activeSessions: SkbActiveSessionBannerDto[];
  agencies: SkbCatalogAgencyDto[];
}

export interface SkbExamOptionDto {
  originalIndex: number;
  displayLabel: CanonicalLabel;
  text: string;
}

export interface SkbExamItemDto {
  questionId: string;
  questionOrder: number;
  moduleId: string;
  moduleTitle: string;
  syllabusGroup: string;
  stem: string;
  options: SkbExamOptionDto[];
  selectedOriginalIndex: number | null;
  isDoubtful: boolean;
  clientSeq: number;
}

export interface SkbExamSessionResponse {
  sessionId: string;
  agencyId: SkbAgencyId;
  agencyName: string;
  positionId: string;
  positionLabel: string;
  packageCode: string;
  packageNumber: number;
  packageTitle: string;
  status: SessionStatus;
  totalQuestions: number;
  durationSeconds: number;
  durationNote: string;
  sourceBanner: string;
  currentIndex: number;
  startedAt: string;
  expiresAt: string;
  submittedAt: string | null;
  serverNow: string;
  remainingSeconds: number;
  items: SkbExamItemDto[];
}

export interface SkbSessionSummaryDto {
  sessionId: string;
  agencyId: SkbAgencyId;
  agencyName: string;
  positionId: string;
  positionLabel: string;
  packageCode: string;
  packageNumber: number;
  packageTitle: string;
  status: SessionStatus;
  totalQuestions: number;
  durationSeconds: number;
  durationNote: string;
  sourceBanner: string;
  catalogVersion: string;
  startedAt: string;
  expiresAt: string;
  submittedAt: string | null;
  correctCount: number | null;
  wrongCount: number | null;
  emptyCount: number | null;
  scorePercent: number | null;
  scoreLabel: string;
  remainingSeconds?: number;
}

export interface SkbModuleBreakdownDto {
  moduleId: string;
  moduleTitle: string;
  syllabusGroup: string;
  total: number;
  correct: number;
  wrong: number;
  empty: number;
  accuracyPercent: number;
}

export interface SkbResultResponse extends SkbSessionSummaryDto {
  doubtfulCount: number;
  moduleBreakdown: SkbModuleBreakdownDto[];
}

export interface SkbReviewItemDto {
  questionId: string;
  questionOrder: number;
  moduleId: string;
  moduleTitle: string;
  syllabusGroup: string;
  stem: string;
  options: SkbExamOptionDto[];
  selectedOriginalIndex: number | null;
  selectedDisplayLabel: CanonicalLabel | null;
  correctOriginalIndex: number;
  correctDisplayLabel: CanonicalLabel;
  explanation: string;
  isDoubtful: boolean;
  isEmpty: boolean;
  isCorrect: boolean;
  isWrong: boolean;
}

export interface SkbReviewResponse {
  session: SkbResultResponse;
  counts: {
    all: number;
    correct: number;
    wrong: number;
    empty: number;
    doubtful: number;
  };
  items: SkbReviewItemDto[];
}

export interface UserSkbHistoryResponse {
  page: number;
  pageSize: number;
  total: number;
  items: SkbSessionSummaryDto[];
}
