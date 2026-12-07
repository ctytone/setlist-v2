// "My Albums": the albums each person has added to their own collection.
//
//   user_albums   one row per (person, album) they've added, with when
//
// Adding the same album twice is impossible: the pair is the primary key.
// Deleting a user or album removes the row too ("cascade").
import { relations } from "drizzle-orm";
import { index, integer, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

import { users } from "./auth";
import { albums } from "./music";

export const userAlbums = pgTable(
  "user_albums",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    albumId: integer("album_id")
      .notNull()
      .references(() => albums.id, { onDelete: "cascade" }),
    addedAt: timestamp("added_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.albumId] }),
    // "This person's albums, newest first" is the main question asked of this table.
    index("user_albums_user_added_idx").on(table.userId, table.addedAt),
  ],
);

export const userAlbumsRelations = relations(userAlbums, ({ one }) => ({
  user: one(users, { fields: [userAlbums.userId], references: [users.id] }),
  album: one(albums, { fields: [userAlbums.albumId], references: [albums.id] }),
}));
