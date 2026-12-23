DROP INDEX "uq_exam_rules_active_mode";--> statement-breakpoint
ALTER TABLE "exam_rules" ADD COLUMN "edition_code" varchar(32) DEFAULT '2026' NOT NULL;--> statement-breakpoint
ALTER TABLE "exam_rules" ADD COLUMN "edition_label" varchar(80) DEFAULT 'CPNS 2026' NOT NULL;--> statement-breakpoint
ALTER TABLE "exam_rules" ADD COLUMN "edition_highlights" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "applicable_editions" text[] DEFAULT ARRAY['2026']::text[] NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_exam_rules_active_mode_edition" ON "exam_rules" USING btree ("mode","edition_code") WHERE "exam_rules"."is_active" = true;--> statement-breakpoint
CREATE INDEX "idx_exam_rules_edition" ON "exam_rules" USING btree ("edition_code");--> statement-breakpoint
CREATE INDEX "idx_questions_applicable_editions" ON "questions" USING gin ("applicable_editions");