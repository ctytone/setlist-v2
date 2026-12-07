CREATE TABLE "album_ratings" (
	"user_id" text NOT NULL,
	"rating" smallint NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"album_id" integer NOT NULL,
	CONSTRAINT "album_ratings_user_id_album_id_pk" PRIMARY KEY("user_id","album_id"),
	CONSTRAINT "album_ratings_rating_range" CHECK ("album_ratings"."rating" between 1 and 10)
);
--> statement-breakpoint
CREATE TABLE "track_ratings" (
	"user_id" text NOT NULL,
	"rating" smallint NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"track_id" integer NOT NULL,
	CONSTRAINT "track_ratings_user_id_track_id_pk" PRIMARY KEY("user_id","track_id"),
	CONSTRAINT "track_ratings_rating_range" CHECK ("track_ratings"."rating" between 1 and 10)
);
--> statement-breakpoint
ALTER TABLE "album_ratings" ADD CONSTRAINT "album_ratings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "album_ratings" ADD CONSTRAINT "album_ratings_album_id_albums_id_fk" FOREIGN KEY ("album_id") REFERENCES "public"."albums"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "track_ratings" ADD CONSTRAINT "track_ratings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "track_ratings" ADD CONSTRAINT "track_ratings_track_id_tracks_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "album_ratings_album_id_idx" ON "album_ratings" USING btree ("album_id");--> statement-breakpoint
CREATE INDEX "track_ratings_track_id_idx" ON "track_ratings" USING btree ("track_id");