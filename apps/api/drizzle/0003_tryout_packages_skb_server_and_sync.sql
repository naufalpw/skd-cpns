CREATE TABLE "tryout_packages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(64) NOT NULL,
	"package_number" integer NOT NULL,
	"title" varchar(120) NOT NULL,
	"description" text,
	"edition_code" varchar(32) DEFAULT '2026' NOT NULL,
	"exam_rule_id" uuid,
	"total_questions" integer DEFAULT 110 NOT NULL,
	"duration_minutes" integer DEFAULT 100 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tryout_package_questions" (
	"package_id" uuid NOT NULL,
	"question_id" uuid NOT NULL,
	"question_order" integer NOT NULL,
	CONSTRAINT "tryout_package_questions_package_id_question_order_pk" PRIMARY KEY("package_id","question_order")
);
--> statement-breakpoint
ALTER TABLE "exam_sessions" ADD COLUMN "tryout_package_id" uuid;
--> statement-breakpoint
CREATE TABLE "skb_exam_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"agency_id" varchar(40) NOT NULL,
	"agency_name" varchar(160) NOT NULL,
	"position_id" varchar(100) NOT NULL,
	"position_label" varchar(160) NOT NULL,
	"package_code" varchar(80) NOT NULL,
	"package_number" integer DEFAULT 1 NOT NULL,
	"package_title" varchar(120) NOT NULL,
	"status" "session_status" DEFAULT 'in_progress' NOT NULL,
	"total_questions" integer NOT NULL,
	"duration_seconds" integer NOT NULL,
	"duration_note" text NOT NULL,
	"source_banner" text NOT NULL,
	"catalog_version" varchar(40) NOT NULL,
	"current_index" integer DEFAULT 0 NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"submitted_at" timestamp with time zone,
	"correct_count" integer,
	"wrong_count" integer,
	"empty_count" integer,
	"score_percent" integer,
	"questions_snapshot" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "skb_exam_session_answers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"question_id" varchar(80) NOT NULL,
	"question_order" integer NOT NULL,
	"selected_original_index" smallint,
	"is_doubtful" boolean DEFAULT false NOT NULL,
	"client_seq" bigint DEFAULT 0 NOT NULL,
	"answered_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_practice_progress" (
	"user_id" uuid NOT NULL,
	"scope_key" varchar(120) NOT NULL,
	"answers_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_practice_progress_user_id_scope_key_pk" PRIMARY KEY("user_id","scope_key")
);
--> statement-breakpoint
ALTER TABLE "tryout_packages" ADD CONSTRAINT "tryout_packages_exam_rule_id_exam_rules_id_fk" FOREIGN KEY ("exam_rule_id") REFERENCES "public"."exam_rules"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "tryout_package_questions" ADD CONSTRAINT "tryout_package_questions_package_id_tryout_packages_id_fk" FOREIGN KEY ("package_id") REFERENCES "public"."tryout_packages"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "tryout_package_questions" ADD CONSTRAINT "tryout_package_questions_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "exam_sessions" ADD CONSTRAINT "exam_sessions_tryout_package_id_tryout_packages_id_fk" FOREIGN KEY ("tryout_package_id") REFERENCES "public"."tryout_packages"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "skb_exam_sessions" ADD CONSTRAINT "skb_exam_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "skb_exam_session_answers" ADD CONSTRAINT "skb_exam_session_answers_session_id_skb_exam_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."skb_exam_sessions"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "user_practice_progress" ADD CONSTRAINT "user_practice_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "uq_tryout_packages_code" ON "tryout_packages" USING btree ("code");
--> statement-breakpoint
CREATE UNIQUE INDEX "uq_tryout_packages_edition_number" ON "tryout_packages" USING btree ("edition_code","package_number");
--> statement-breakpoint
CREATE INDEX "idx_tryout_packages_active" ON "tryout_packages" USING btree ("is_active","package_number");
--> statement-breakpoint
CREATE UNIQUE INDEX "uq_tryout_package_questions_question" ON "tryout_package_questions" USING btree ("package_id","question_id");
--> statement-breakpoint
CREATE INDEX "idx_tryout_package_questions_pkg" ON "tryout_package_questions" USING btree ("package_id");
--> statement-breakpoint
CREATE INDEX "idx_exam_sessions_user_package" ON "exam_sessions" USING btree ("user_id","tryout_package_id","created_at");
--> statement-breakpoint
CREATE INDEX "idx_skb_exam_sessions_user_created" ON "skb_exam_sessions" USING btree ("user_id","created_at");
--> statement-breakpoint
CREATE INDEX "idx_skb_exam_sessions_user_pkg" ON "skb_exam_sessions" USING btree ("user_id","package_code","created_at");
--> statement-breakpoint
CREATE INDEX "idx_skb_exam_sessions_status_expires" ON "skb_exam_sessions" USING btree ("status","expires_at");
--> statement-breakpoint
CREATE UNIQUE INDEX "uq_skb_session_answers_question" ON "skb_exam_session_answers" USING btree ("session_id","question_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "uq_skb_session_answers_order" ON "skb_exam_session_answers" USING btree ("session_id","question_order");
--> statement-breakpoint
CREATE INDEX "idx_skb_session_answers_session" ON "skb_exam_session_answers" USING btree ("session_id");
--> statement-breakpoint
CREATE INDEX "idx_user_practice_progress_user" ON "user_practice_progress" USING btree ("user_id");
