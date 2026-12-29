// Who follows whom.
//
//   follows   one row per (follower, followed). Following is one-way, like Letterboxd:
//             it needs no approval, and two people who follow each other are friends.
//
// Following someone twice is impossible: the pair is the primary key.
// Deleting either person removes the row too ("cascade").
import { sql } from "drizzle-orm";
import { check, index, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

import { users } from "./auth";

export const follows = pgTable(
  "follows",
  {
    followerId: text("follower_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    followedId: text("followed_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.followerId, table.followedId] }),
    index("follows_followed_idx").on(table.followedId), // "who follows me?"
    check("follows_not_yourself", sql`${table.followerId} <> ${table.followedId}`),
  ],
);
