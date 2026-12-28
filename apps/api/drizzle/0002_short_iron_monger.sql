CREATE TABLE "user_study_progress" (
	"user_id" uuid NOT NULL,
	"item_key" varchar(120) NOT NULL,
	"completed" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_study_progress_user_id_item_key_pk" PRIMARY KEY("user_id","item_key")
);
--> statement-breakpoint
ALTER TABLE "user_study_progress" ADD CONSTRAINT "user_study_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_user_study_progress_user" ON "user_study_progress" USING btree ("user_id");