// Public profiles: what friends see on /u/<username>.
//
//   profiles         one row per person who has set up their profile
//   favorite_albums  up to four albums per person, in slots 1–4
//   avatars          the profile picture each person uploaded (if any)
//
// Display name stays on `users` (Better Auth owns that table). Its `image`
// column (the Google photo) is deliberately not used for pictures.
// Deleting a user removes these rows too ("cascade").
import { relations, sql } from "drizzle-orm";
import { check, integer, pgTable, primaryKey, smallint, text, timestamp } from "drizzle-orm/pg-core";

import { users } from "./auth";
import { albums } from "./music";

export const profiles = pgTable(
  "profiles",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    // Always lowercase, so "Chris" and "chris" can't both exist. See src/lib/username.ts.
    username: text("username").notNull().unique(),
    bio: text("bio").notNull().default(""),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
    // When you last opened Friends. Anyone who followed you after this is new (the red dot).
    // It can live here because only people with a profile can be followed.
    followersSeenAt: timestamp("followers_seen_at").defaultNow().notNull(),
  },
  (table) => [check("profiles_bio_length", sql`length(${table.bio}) <= 160`)],
);

export const favoriteAlbums = pgTable(
  "favorite_albums",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    position: smallint("position").notNull(), // 1–4, left to right
    albumId: integer("album_id")
      .notNull()
      .references(() => albums.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.position] }),
    check("favorite_albums_position_range", sql`${table.position} between 1 and 4`),
  ],
);

// Uploaded pictures live in our own database to stay free: the browser shrinks
// each one to a 256×256 JPEG first (about 20 KB), so even hundreds of people
// use only a few MB. Kept apart from `profiles` so you can upload a picture
// before picking a username, and so normal profile reads skip the image data.
export const avatars = pgTable(
  "avatars",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    jpegBase64: text("jpeg_base64").notNull(), // the JPEG file, written as text
    updatedAt: timestamp("updated_at").defaultNow().notNull(), // also busts browser caches
  },
  (table) => [check("avatars_size_limit", sql`length(${table.jpegBase64}) <= 200000`)],
);

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, { fields: [profiles.userId], references: [users.id] }),
}));

export const favoriteAlbumsRelations = relations(favoriteAlbums, ({ one }) => ({
  album: one(albums, { fields: [favoriteAlbums.albumId], references: [albums.id] }),
}));
