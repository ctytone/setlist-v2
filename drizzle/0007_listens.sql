CREATE TABLE "listens" (
	"user_id" text NOT NULL,
	"track_id" integer NOT NULL,
	"heard_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "listens_user_id_track_id_pk" PRIMARY KEY("user_id","track_id")
);
--> statement-breakpoint
ALTER TABLE "listens" ADD CONSTRAINT "listens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listens" ADD CONSTRAINT "listens_track_id_tracks_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "listens_user_heard_idx" ON "listens" USING btree ("user_id","heard_at");--> statement-breakpoint
-- Songs rated before listening progress existed count as heard, dated when they were rated.
INSERT INTO "listens" ("user_id", "track_id", "heard_at") SELECT "user_id", "track_id", "created_at" FROM "track_ratings" ON CONFLICT DO NOTHING;
