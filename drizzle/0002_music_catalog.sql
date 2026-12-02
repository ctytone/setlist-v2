CREATE TABLE "albums" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "albums_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"deezer_id" bigint NOT NULL,
	"artist_id" integer NOT NULL,
	"title" text NOT NULL,
	"cover_url" text NOT NULL,
	"cover_thumb_url" text NOT NULL,
	"release_date" date,
	"record_type" text NOT NULL,
	"label" text,
	"upc" text,
	"genres" text[] DEFAULT '{}' NOT NULL,
	"explicit" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "albums_deezer_id_unique" UNIQUE("deezer_id")
);
--> statement-breakpoint
CREATE TABLE "artists" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "artists_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"deezer_id" bigint NOT NULL,
	"name" text NOT NULL,
	"picture_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "artists_deezer_id_unique" UNIQUE("deezer_id")
);
--> statement-breakpoint
CREATE TABLE "tracks" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "tracks_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"deezer_id" bigint NOT NULL,
	"album_id" integer NOT NULL,
	"title" text NOT NULL,
	"artist_name" text NOT NULL,
	"disk_number" integer DEFAULT 1 NOT NULL,
	"track_position" integer NOT NULL,
	"duration_seconds" integer NOT NULL,
	"isrc" text,
	"explicit" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tracks_deezer_id_unique" UNIQUE("deezer_id")
);
--> statement-breakpoint
ALTER TABLE "albums" ADD CONSTRAINT "albums_artist_id_artists_id_fk" FOREIGN KEY ("artist_id") REFERENCES "public"."artists"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tracks" ADD CONSTRAINT "tracks_album_id_albums_id_fk" FOREIGN KEY ("album_id") REFERENCES "public"."albums"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "albums_artist_id_idx" ON "albums" USING btree ("artist_id");--> statement-breakpoint
CREATE INDEX "tracks_album_id_idx" ON "tracks" USING btree ("album_id");