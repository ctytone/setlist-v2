// What people think of albums and songs.
//
//   album_ratings   one row per (person, album) they've rated
//   track_ratings   one row per (person, song) they've rated
//
// Ratings are stored as whole numbers 1–10 and shown as 0.5–5 stars
// (rating ÷ 2). See src/lib/rating.ts for the conversion.
// Each person has at most one rating per album/song: the pair is the primary
// key, so rating again replaces the old rating instead of adding a second.
// Deleting a user, album or song deletes its ratings too ("cascade").
import { relations, sql } from "drizzle-orm";
import { check, index, integer, pgTable, primaryKey, smallint, text, timestamp } from "drizzle-orm/pg-core";

import { users } from "./auth";
import { albums, tracks } from "./music";

// Shared columns. The database itself refuses anything outside 1–10.
const ratingColumns = () => ({
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  rating: smallint("rating").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const albumRatings = pgTable(
  "album_ratings",
  {
    ...ratingColumns(),
    albumId: integer("album_id")
      .notNull()
      .references(() => albums.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.albumId] }),
    index("album_ratings_album_id_idx").on(table.albumId), // "everyone's ratings of this album"
    check("album_ratings_rating_range", sql`${table.rating} between 1 and 10`),
  ],
);

export const trackRatings = pgTable(
  "track_ratings",
  {
    ...ratingColumns(),
    trackId: integer("track_id")
      .notNull()
      .references(() => tracks.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.trackId] }),
    index("track_ratings_track_id_idx").on(table.trackId),
    check("track_ratings_rating_range", sql`${table.rating} between 1 and 10`),
  ],
);

export const albumRatingsRelations = relations(albumRatings, ({ one }) => ({
  user: one(users, { fields: [albumRatings.userId], references: [users.id] }),
  album: one(albums, { fields: [albumRatings.albumId], references: [albums.id] }),
}));

export const trackRatingsRelations = relations(trackRatings, ({ one }) => ({
  user: one(users, { fields: [trackRatings.userId], references: [users.id] }),
  track: one(tracks, { fields: [trackRatings.trackId], references: [tracks.id] }),
}));
