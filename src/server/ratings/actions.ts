// Saving ratings. "use server" turns these functions into Server Actions:
// the star buttons in the browser can call them, and they run on our server.
//
// Anyone on the internet can call a Server Action with any values they like,
// not just our buttons. So every action checks who's signed in and that the
// values make sense before touching the database.
"use server";

import { and, eq, sql } from "drizzle-orm";

import { refresh } from "next/cache";

import { isValidRating } from "@/lib/rating";
import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { albumRatings, listens, trackRatings, tracks } from "@/server/db/schema";
import { moveToMyAlbums } from "@/server/library/listenlist";

export type RateResult = { ok: true } | { ok: false; error: string };

/** Rate an album 1–10, or pass null to remove your rating. */
export async function rateAlbum(albumId: number, rating: number | null): Promise<RateResult> {
  const check = await checkInput(albumId, rating);
  if (!check.ok) return check;
  const { userId } = check;

  try {
    if (rating === null) {
      await db.delete(albumRatings).where(and(eq(albumRatings.userId, userId), eq(albumRatings.albumId, albumId)));
    } else {
      // "Upsert": add the rating, or replace it if this person already rated this album.
      const [, moved] = await db.batch([
        db
          .insert(albumRatings)
          .values({ userId, albumId, rating })
          .onConflictDoUpdate({
            target: [albumRatings.userId, albumRatings.albumId],
            set: { rating, updatedAt: sql`now()` },
          }),
        moveToMyAlbums(userId, sql`(${albumId})`),
      ]);
      if (moved.rowCount) refresh(); // the album page's list buttons changed
    }
    return { ok: true };
  } catch (error) {
    console.error("rateAlbum failed", error); // e.g. the album id doesn't exist
    return { ok: false, error: "Couldn't save your rating. Try again." };
  }
}

/** Rate a song 1–10, or pass null to remove your rating. */
export async function rateTrack(trackId: number, rating: number | null): Promise<RateResult> {
  const check = await checkInput(trackId, rating);
  if (!check.ok) return check;
  const { userId } = check;

  try {
    if (rating === null) {
      await db.delete(trackRatings).where(and(eq(trackRatings.userId, userId), eq(trackRatings.trackId, trackId)));
    } else {
      // Rating a song means you've heard it, so mark it heard in the same step.
      const [, , moved] = await db.batch([
        db
          .insert(trackRatings)
          .values({ userId, trackId, rating })
          .onConflictDoUpdate({
            target: [trackRatings.userId, trackRatings.trackId],
            set: { rating, updatedAt: sql`now()` },
          }),
        db.insert(listens).values({ userId, trackId }).onConflictDoNothing(),
        moveToMyAlbums(userId, db.select({ id: tracks.albumId }).from(tracks).where(eq(tracks.id, trackId))),
      ]);
      if (moved.rowCount) refresh();
    }
    return { ok: true };
  } catch (error) {
    console.error("rateTrack failed", error);
    return { ok: false, error: "Couldn't save your rating. Try again." };
  }
}

// The checks both actions share: signed in, a sensible id, a 1–10 rating or null.
async function checkInput(id: number, rating: number | null) {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const, error: "Sign in to rate." };
  if (!Number.isInteger(id) || id < 1) return { ok: false as const, error: "That isn't a valid album or song." };
  if (rating !== null && !isValidRating(rating)) return { ok: false as const, error: "Ratings go from half a star to 5 stars." };
  return { ok: true as const, userId: user.id };
}
