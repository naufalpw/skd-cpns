import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import type {
  BlueprintConfig,
  RuleSnapshot,
  SessionMetricsSnapshot,
} from '@skd/shared';

// --- Enums ---
export const userRoleEnum = pgEnum('user_role', ['user', 'admin']);
export const categoryEnum = pgEnum('category', ['TWK', 'TIU', 'TKP']);
export const questionStatusEnum = pgEnum('question_status', [
  'draft',
  'review',
  'published',
  'archived',
]);
export const difficultyEnum = pgEnum('difficulty', ['easy', 'medium', 'hard']);
export const examRuleModeEnum = pgEnum('exam_rule_mode', ['full_cat', 'mini_tryout']);
export const sessionModeEnum = pgEnum('session_mode', ['mini_tryout', 'full_cat', 'drill']);
export const sessionStatusEnum = pgEnum('session_status', [
  'in_progress',
  'submitted',
  'auto_submitted',
]);
export const reportReasonEnum = pgEnum('report_reason', [
  'typo',
  'broken_image',
  'dubious_key',
  'unclear_explanation',
  'other',
]);
export const reportStatusEnum = pgEnum('report_status', [
  'open',
  'in_review',
  'resolved',
  'dismissed',
]);

// --- Users & Auth Sessions ---
export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: varchar('email', { length: 255 }).notNull(),
    name: varchar('name', { length: 120 }).notNull(),
    passwordHash: text('password_hash').notNull(),
    role: userRoleEnum('role').notNull().default('user'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('uq_users_email').on(table.email)],
);

export const authSessions = pgTable(
  'auth_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 128 }).notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_auth_sessions_token_hash').on(table.tokenHash),
    index('idx_auth_sessions_user_id').on(table.userId),
    index('idx_auth_sessions_expires_at').on(table.expiresAt),
  ],
);

// --- Sub-Topics Taxonomy ---
export const subTopics = pgTable(
  'sub_topics',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    category: categoryEnum('category').notNull(),
    code: varchar('code', { length: 64 }).notNull(),
    name: varchar('name', { length: 120 }).notNull(),
    description: text('description'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_sub_topics_code').on(table.code),
    index('idx_sub_topics_category').on(table.category),
  ],
);

// --- Questions & Options (Versioned & Soft-Deletable) ---
export const questions = pgTable(
  'questions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    questionGroupId: uuid('question_group_id').defaultRandom().notNull(),
    version: integer('version').notNull().default(1),
    status: questionStatusEnum('status').notNull().default('draft'),
    category: categoryEnum('category').notNull(),
    subTopicId: uuid('sub_topic_id')
      .notNull()
      .references(() => subTopics.id, { onDelete: 'restrict' }),
    stem: text('stem').notNull(),
    imageUrl: text('image_url'),
    imageAlt: text('image_alt'),
    shuffleOptions: boolean('shuffle_options').notNull().default(true),
    difficulty: difficultyEnum('difficulty').notNull().default('medium'),
    applicableEditions: text('applicable_editions')
      .array()
      .notNull()
      .default(sql`ARRAY['2026']::text[]`),
    explanation: text('explanation').notNull(),
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  },
  (table) => [
    // Composite partial index for scalable stratified candidate sampling (no ORDER BY RANDOM())
    index('idx_questions_sampling')
      .on(table.category, table.subTopicId, table.status)
      .where(sql`${table.deletedAt} IS NULL`),
    index('idx_questions_applicable_editions').using('gin', table.applicableEditions),
    uniqueIndex('uq_questions_group_version').on(table.questionGroupId, table.version),
    index('idx_questions_status_updated').on(table.status, table.updatedAt),
  ],
);

export const questionOptions = pgTable(
  'question_options',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    questionId: uuid('question_id')
      .notNull()
      .references(() => questions.id, { onDelete: 'cascade' }),
    canonicalLabel: varchar('canonical_label', { length: 1 }).notNull(),
    displayOrder: smallint('display_order').notNull(),
    optionText: text('option_text').notNull(),
    imageUrl: text('image_url'),
    scoreWeight: smallint('score_weight').notNull(),
    rationale: text('rationale'),
  },
  (table) => [
    uniqueIndex('uq_question_options_order').on(table.questionId, table.displayOrder),
    uniqueIndex('uq_question_options_label').on(table.questionId, table.canonicalLabel),
    index('idx_question_options_question_id').on(table.questionId),
  ],
);

// --- Dynamic Exam Rules ---
export const examRules = pgTable(
  'exam_rules',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 160 }).notNull(),
    description: text('description'),
    mode: examRuleModeEnum('mode').notNull(),
    editionCode: varchar('edition_code', { length: 32 }).notNull().default('2026'),
    editionLabel: varchar('edition_label', { length: 80 }).notNull().default('CPNS 2026'),
    editionHighlights: jsonb('edition_highlights')
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    durationMinutes: integer('duration_minutes').notNull(),
    totalQuestions: integer('total_questions').notNull(),
    blueprintConfig: jsonb('blueprint_config').$type<BlueprintConfig>().notNull(),
    isActive: boolean('is_active').notNull().default(false),
    effectivePeriod: varchar('effective_period', { length: 80 }),
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_exam_rules_active_mode_edition')
      .on(table.mode, table.editionCode)
      .where(sql`${table.isActive} = true`),
    index('idx_exam_rules_mode').on(table.mode),
    index('idx_exam_rules_edition').on(table.editionCode),
  ],
);

// --- Exam Sessions & Immutable Snapshots ---
export const examSessions = pgTable(
  'exam_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    guestTokenHash: varchar('guest_token_hash', { length: 128 }),
    examRuleId: uuid('exam_rule_id').references(() => examRules.id, { onDelete: 'set null' }),
    mode: sessionModeEnum('mode').notNull(),
    instantFeedback: boolean('instant_feedback').notNull().default(false),
    status: sessionStatusEnum('status').notNull().default('in_progress'),
    ruleSnapshot: jsonb('rule_snapshot').$type<RuleSnapshot>().notNull(),
    totalQuestions: integer('total_questions').notNull(),
    durationSeconds: integer('duration_seconds').notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    submittedAt: timestamp('submitted_at', { withTimezone: true }),
    scoreTwk: integer('score_twk'),
    scoreTiu: integer('score_tiu'),
    scoreTkp: integer('score_tkp'),
    scoreTotal: integer('score_total'),
    passedTwk: boolean('passed_twk'),
    passedTiu: boolean('passed_tiu'),
    passedTkp: boolean('passed_tkp'),
    passedOverall: boolean('passed_overall'),
    metricsSnapshot: jsonb('metrics_snapshot').$type<SessionMetricsSnapshot>(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_exam_sessions_user_created').on(table.userId, table.createdAt),
    index('idx_exam_sessions_guest_hash').on(table.guestTokenHash),
    index('idx_exam_sessions_status_expires').on(table.status, table.expiresAt),
  ],
);

export const examSessionItems = pgTable(
  'exam_session_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => examSessions.id, { onDelete: 'cascade' }),
    questionId: uuid('question_id')
      .notNull()
      .references(() => questions.id, { onDelete: 'restrict' }),
    questionGroupId: uuid('question_group_id').notNull(),
    category: categoryEnum('category').notNull(),
    subTopicId: uuid('sub_topic_id')
      .notNull()
      .references(() => subTopics.id, { onDelete: 'restrict' }),
    questionOrder: integer('question_order').notNull(),
    optionOrder: jsonb('option_order').$type<string[]>().notNull(),
    selectedOptionId: uuid('selected_option_id').references(() => questionOptions.id, {
      onDelete: 'restrict',
    }),
    isDoubtful: boolean('is_doubtful').notNull().default(false),
    timeSpentSeconds: integer('time_spent_seconds').notNull().default(0),
    isRevealed: boolean('is_revealed').notNull().default(false),
    awardedScore: smallint('awarded_score'),
    clientSeq: bigint('client_seq', { mode: 'number' }).notNull().default(0),
    answeredAt: timestamp('answered_at', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_session_items_order').on(table.sessionId, table.questionOrder),
    uniqueIndex('uq_session_items_question').on(table.sessionId, table.questionId),
    index('idx_session_items_session_id').on(table.sessionId),
    index('idx_session_items_question_id').on(table.questionId),
  ],
);

// --- User Question History (for O(1) Stratified Priority Lookup) ---
export const userQuestionHistory = pgTable(
  'user_question_history',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    questionGroupId: uuid('question_group_id').notNull(),
    subTopicId: uuid('sub_topic_id')
      .notNull()
      .references(() => subTopics.id, { onDelete: 'restrict' }),
    timesSeen: integer('times_seen').notNull().default(1),
    lastScore: smallint('last_score').notNull(),
    isWeak: boolean('is_weak').notNull().default(false),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.questionGroupId] }),
    index('idx_uqh_sampling_priority').on(
      table.userId,
      table.subTopicId,
      table.isWeak,
      table.lastSeenAt,
    ),
  ],
);

// --- Question Reports Queue ---
export const questionReports = pgTable(
  'question_reports',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    questionId: uuid('question_id')
      .notNull()
      .references(() => questions.id, { onDelete: 'restrict' }),
    sessionId: uuid('session_id').references(() => examSessions.id, { onDelete: 'set null' }),
    reporterUserId: uuid('reporter_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    reason: reportReasonEnum('reason').notNull(),
    description: text('description').notNull(),
    status: reportStatusEnum('status').notNull().default('open'),
    adminNote: text('admin_note'),
    resolvedBy: uuid('resolved_by').references(() => users.id, { onDelete: 'set null' }),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_question_reports_status_created').on(table.status, table.createdAt),
    index('idx_question_reports_question_id').on(table.questionId),
  ],
);

// --- Study Hub Checklist Progress (Cross-Device Sync for Authenticated Users) ---
export const userStudyProgress = pgTable(
  'user_study_progress',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    itemKey: varchar('item_key', { length: 120 }).notNull(),
    completed: boolean('completed').notNull().default(true),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.itemKey] }),
    index('idx_user_study_progress_user').on(table.userId),
  ],
);
