// Listening progress: which songs each person has heard.
//
//   listens   one row per (person, song) they've marked as heard, with when
//
// Album progress = heard songs ÷ songs on the album. Marking a song unheard
// deletes its row. Rating a song also marks it heard.
// Deleting a user or song removes the row too ("cascade").
import { relations } from "drizzle-orm";
import { index, integer, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

import { users } from "./auth";
import { tracks } from "./music";

export const listens = pgTable(
  "listens",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    trackId: integer("track_id")
      .notNull()
      .references(() => tracks.id, { onDelete: "cascade" }),
    heardAt: timestamp("heard_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.trackId] }),
    // "This person's listening over time", for the stats page.
    index("listens_user_heard_idx").on(table.userId, table.heardAt),
  ],
);

export const listensRelations = relations(listens, ({ one }) => ({
  user: one(users, { fields: [listens.userId], references: [users.id] }),
  track: one(tracks, { fields: [listens.trackId], references: [tracks.id] }),
}));
