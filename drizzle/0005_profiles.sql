CREATE TABLE "favorite_albums" (
	"user_id" text NOT NULL,
	"position" smallint NOT NULL,
	"album_id" integer NOT NULL,
	CONSTRAINT "favorite_albums_user_id_position_pk" PRIMARY KEY("user_id","position"),
	CONSTRAINT "favorite_albums_position_range" CHECK ("favorite_albums"."position" between 1 and 4)
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"user_id" text PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"avatar_album_id" integer,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "profiles_username_unique" UNIQUE("username"),
	CONSTRAINT "profiles_bio_length" CHECK (length("profiles"."bio") <= 160)
);
--> statement-breakpoint
ALTER TABLE "favorite_albums" ADD CONSTRAINT "favorite_albums_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "favorite_albums" ADD CONSTRAINT "favorite_albums_album_id_albums_id_fk" FOREIGN KEY ("album_id") REFERENCES "public"."albums"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_avatar_album_id_albums_id_fk" FOREIGN KEY ("avatar_album_id") REFERENCES "public"."albums"("id") ON DELETE set null ON UPDATE no action;