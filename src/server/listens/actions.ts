// Marking songs as heard or not heard. A Server Action: the check buttons on
// an album page call it. Like every Server Action it checks who's signed in
// and the input first, because anyone can call it with anything.
"use server";

import { and, eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";

import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { listens, tracks } from "@/server/db/schema";
import { moveToMyAlbums } from "@/server/library/listenlist";

export type ListenResult = { ok: true } | { ok: false; error: string };

/** Marks one song, or every song on an album, as heard (true) or not heard (false). */
export async function setHeard(trackIds: number[], heard: boolean): Promise<ListenResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Sign in to track listening." };
  // 500 is far more songs than any album has; it stops one call doing huge amounts of work.
  const valid =
    Array.isArray(trackIds) &&
    trackIds.length > 0 &&
    trackIds.length <= 500 &&
    trackIds.every((id) => Number.isInteger(id) && id > 0) &&
    typeof heard === "boolean";
  if (!valid) return { ok: false, error: "That isn't a valid song." };

  try {
    if (heard) {
      // Already heard ones keep their original date.
      const [, moved] = await db.batch([
        db
          .insert(listens)
          .values(trackIds.map((trackId) => ({ userId: user.id, trackId })))
          .onConflictDoNothing(),
        moveToMyAlbums(user.id, db.select({ id: tracks.albumId }).from(tracks).where(inArray(tracks.id, trackIds))),
      ]);
      if (moved.rowCount) refresh(); // the album page's list buttons changed
    } else {
      await db.delete(listens).where(and(eq(listens.userId, user.id), inArray(listens.trackId, trackIds)));
    }
    return { ok: true };
  } catch (error) {
    console.error("setHeard failed", error); // e.g. a song id that doesn't exist
    return { ok: false, error: "Couldn't save that. Try again." };
  }
}
