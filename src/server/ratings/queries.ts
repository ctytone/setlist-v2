// Reading ratings. Ratings belong to one person and change all the time, so
// these are never cached: they're read fresh on every visit.
import "server-only";

import { and, eq } from "drizzle-orm";

import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { albumRatings, listens, trackRatings, tracks } from "@/server/db/schema";
import { isInMyAlbums } from "@/server/library/queries";

/** Everything personal on an album page: is it in My Albums, your ratings, and which songs you've heard. */
export type MyAlbumStatus = {
  signedIn: boolean;
  inMyAlbums: boolean;
  album: number | null; // your album rating 1–10, or null if not rated
  tracks: Record<number, number>; // track id → 1–10, only for rated songs
  heard: number[]; // ids of the songs you've marked as heard
};

/** The signed-in person's view of one album. */
export async function getMyAlbumStatus(albumId: number): Promise<MyAlbumStatus> {
  const user = await getCurrentUser();
  if (!user) return { signedIn: false, inMyAlbums: false, album: null, tracks: {}, heard: [] };

  // All four lookups at once instead of one after the other.
  const [inMyAlbums, albumRows, trackRows, heardRows] = await Promise.all([
    isInMyAlbums(user.id, albumId),
    db
      .select({ rating: albumRatings.rating })
      .from(albumRatings)
      .where(and(eq(albumRatings.userId, user.id), eq(albumRatings.albumId, albumId))),
    db
      .select({ trackId: trackRatings.trackId, rating: trackRatings.rating })
      .from(trackRatings)
      .innerJoin(tracks, eq(tracks.id, trackRatings.trackId))
      .where(and(eq(trackRatings.userId, user.id), eq(tracks.albumId, albumId))),
    db
      .select({ trackId: listens.trackId })
      .from(listens)
      .innerJoin(tracks, eq(tracks.id, listens.trackId))
      .where(and(eq(listens.userId, user.id), eq(tracks.albumId, albumId))),
  ]);

  return {
    signedIn: true,
    inMyAlbums,
    album: albumRows[0]?.rating ?? null,
    tracks: Object.fromEntries(trackRows.map((row) => [row.trackId, row.rating])),
    heard: heardRows.map((row) => row.trackId),
  };
}
