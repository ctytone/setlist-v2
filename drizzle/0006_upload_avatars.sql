CREATE TABLE "avatars" (
	"user_id" text PRIMARY KEY NOT NULL,
	"jpeg_base64" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "avatars_size_limit" CHECK (length("avatars"."jpeg_base64") <= 200000)
);
--> statement-breakpoint
ALTER TABLE "profiles" DROP CONSTRAINT "profiles_avatar_album_id_albums_id_fk";
--> statement-breakpoint
ALTER TABLE "avatars" ADD CONSTRAINT "avatars_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" DROP COLUMN "avatar_album_id";