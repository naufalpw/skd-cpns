CREATE TYPE "public"."category" AS ENUM('TWK', 'TIU', 'TKP');--> statement-breakpoint
CREATE TYPE "public"."difficulty" AS ENUM('easy', 'medium', 'hard');--> statement-breakpoint
CREATE TYPE "public"."exam_rule_mode" AS ENUM('full_cat', 'mini_tryout');--> statement-breakpoint
CREATE TYPE "public"."question_status" AS ENUM('draft', 'review', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."report_reason" AS ENUM('typo', 'broken_image', 'dubious_key', 'unclear_explanation', 'other');--> statement-breakpoint
CREATE TYPE "public"."report_status" AS ENUM('open', 'in_review', 'resolved', 'dismissed');--> statement-breakpoint
CREATE TYPE "public"."session_mode" AS ENUM('mini_tryout', 'full_cat', 'drill');--> statement-breakpoint
CREATE TYPE "public"."session_status" AS ENUM('in_progress', 'submitted', 'auto_submitted');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('user', 'admin');--> statement-breakpoint
CREATE TABLE "auth_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token_hash" varchar(128) NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exam_rules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(160) NOT NULL,
	"description" text,
	"mode" "exam_rule_mode" NOT NULL,
	"duration_minutes" integer NOT NULL,
	"total_questions" integer NOT NULL,
	"blueprint_config" jsonb NOT NULL,
	"is_active" boolean DEFAULT false NOT NULL,
	"effective_period" varchar(80),
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exam_session_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"question_id" uuid NOT NULL,
	"question_group_id" uuid NOT NULL,
	"category" "category" NOT NULL,
	"sub_topic_id" uuid NOT NULL,
	"question_order" integer NOT NULL,
	"option_order" jsonb NOT NULL,
	"selected_option_id" uuid,
	"is_doubtful" boolean DEFAULT false NOT NULL,
	"time_spent_seconds" integer DEFAULT 0 NOT NULL,
	"is_revealed" boolean DEFAULT false NOT NULL,
	"awarded_score" smallint,
	"client_seq" bigint DEFAULT 0 NOT NULL,
	"answered_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exam_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"guest_token_hash" varchar(128),
	"exam_rule_id" uuid,
	"mode" "session_mode" NOT NULL,
	"instant_feedback" boolean DEFAULT false NOT NULL,
	"status" "session_status" DEFAULT 'in_progress' NOT NULL,
	"rule_snapshot" jsonb NOT NULL,
	"total_questions" integer NOT NULL,
	"duration_seconds" integer NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"submitted_at" timestamp with time zone,
	"score_twk" integer,
	"score_tiu" integer,
	"score_tkp" integer,
	"score_total" integer,
	"passed_twk" boolean,
	"passed_tiu" boolean,
	"passed_tkp" boolean,
	"passed_overall" boolean,
	"metrics_snapshot" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "question_options" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_id" uuid NOT NULL,
	"canonical_label" varchar(1) NOT NULL,
	"display_order" smallint NOT NULL,
	"option_text" text NOT NULL,
	"image_url" text,
	"score_weight" smallint NOT NULL,
	"rationale" text
);
--> statement-breakpoint
CREATE TABLE "question_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_id" uuid NOT NULL,
	"session_id" uuid,
	"reporter_user_id" uuid,
	"reason" "report_reason" NOT NULL,
	"description" text NOT NULL,
	"status" "report_status" DEFAULT 'open' NOT NULL,
	"admin_note" text,
	"resolved_by" uuid,
	"resolved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_group_id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"status" "question_status" DEFAULT 'draft' NOT NULL,
	"category" "category" NOT NULL,
	"sub_topic_id" uuid NOT NULL,
	"stem" text NOT NULL,
	"image_url" text,
	"image_alt" text,
	"shuffle_options" boolean DEFAULT true NOT NULL,
	"difficulty" "difficulty" DEFAULT 'medium' NOT NULL,
	"explanation" text NOT NULL,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "sub_topics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category" "category" NOT NULL,
	"code" varchar(64) NOT NULL,
	"name" varchar(120) NOT NULL,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_question_history" (
	"user_id" uuid NOT NULL,
	"question_group_id" uuid NOT NULL,
	"sub_topic_id" uuid NOT NULL,
	"times_seen" integer DEFAULT 1 NOT NULL,
	"last_score" smallint NOT NULL,
	"is_weak" boolean DEFAULT false NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_question_history_user_id_question_group_id_pk" PRIMARY KEY("user_id","question_group_id")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255) NOT NULL,
	"name" varchar(120) NOT NULL,
	"password_hash" text NOT NULL,
	"role" "user_role" DEFAULT 'user' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_rules" ADD CONSTRAINT "exam_rules_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_session_items" ADD CONSTRAINT "exam_session_items_session_id_exam_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."exam_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_session_items" ADD CONSTRAINT "exam_session_items_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_session_items" ADD CONSTRAINT "exam_session_items_sub_topic_id_sub_topics_id_fk" FOREIGN KEY ("sub_topic_id") REFERENCES "public"."sub_topics"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_session_items" ADD CONSTRAINT "exam_session_items_selected_option_id_question_options_id_fk" FOREIGN KEY ("selected_option_id") REFERENCES "public"."question_options"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_sessions" ADD CONSTRAINT "exam_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_sessions" ADD CONSTRAINT "exam_sessions_exam_rule_id_exam_rules_id_fk" FOREIGN KEY ("exam_rule_id") REFERENCES "public"."exam_rules"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_options" ADD CONSTRAINT "question_options_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_reports" ADD CONSTRAINT "question_reports_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_reports" ADD CONSTRAINT "question_reports_session_id_exam_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."exam_sessions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_reports" ADD CONSTRAINT "question_reports_reporter_user_id_users_id_fk" FOREIGN KEY ("reporter_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_reports" ADD CONSTRAINT "question_reports_resolved_by_users_id_fk" FOREIGN KEY ("resolved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_sub_topic_id_sub_topics_id_fk" FOREIGN KEY ("sub_topic_id") REFERENCES "public"."sub_topics"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_question_history" ADD CONSTRAINT "user_question_history_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_question_history" ADD CONSTRAINT "user_question_history_sub_topic_id_sub_topics_id_fk" FOREIGN KEY ("sub_topic_id") REFERENCES "public"."sub_topics"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_auth_sessions_token_hash" ON "auth_sessions" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "idx_auth_sessions_user_id" ON "auth_sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_auth_sessions_expires_at" ON "auth_sessions" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_exam_rules_active_mode" ON "exam_rules" USING btree ("mode") WHERE "exam_rules"."is_active" = true;--> statement-breakpoint
CREATE INDEX "idx_exam_rules_mode" ON "exam_rules" USING btree ("mode");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_session_items_order" ON "exam_session_items" USING btree ("session_id","question_order");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_session_items_question" ON "exam_session_items" USING btree ("session_id","question_id");--> statement-breakpoint
CREATE INDEX "idx_session_items_session_id" ON "exam_session_items" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "idx_session_items_question_id" ON "exam_session_items" USING btree ("question_id");--> statement-breakpoint
CREATE INDEX "idx_exam_sessions_user_created" ON "exam_sessions" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_exam_sessions_guest_hash" ON "exam_sessions" USING btree ("guest_token_hash");--> statement-breakpoint
CREATE INDEX "idx_exam_sessions_status_expires" ON "exam_sessions" USING btree ("status","expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_question_options_order" ON "question_options" USING btree ("question_id","display_order");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_question_options_label" ON "question_options" USING btree ("question_id","canonical_label");--> statement-breakpoint
CREATE INDEX "idx_question_options_question_id" ON "question_options" USING btree ("question_id");--> statement-breakpoint
CREATE INDEX "idx_question_reports_status_created" ON "question_reports" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "idx_question_reports_question_id" ON "question_reports" USING btree ("question_id");--> statement-breakpoint
CREATE INDEX "idx_questions_sampling" ON "questions" USING btree ("category","sub_topic_id","status") WHERE "questions"."deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_questions_group_version" ON "questions" USING btree ("question_group_id","version");--> statement-breakpoint
CREATE INDEX "idx_questions_status_updated" ON "questions" USING btree ("status","updated_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_sub_topics_code" ON "sub_topics" USING btree ("code");--> statement-breakpoint
CREATE INDEX "idx_sub_topics_category" ON "sub_topics" USING btree ("category");--> statement-breakpoint
CREATE INDEX "idx_uqh_sampling_priority" ON "user_question_history" USING btree ("user_id","sub_topic_id","is_weak","last_seen_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_users_email" ON "users" USING btree ("email");