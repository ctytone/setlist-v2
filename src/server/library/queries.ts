// Reading "My Albums". Personal and changes often, so never cached.
import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";

import { db } from "@/server/db";
import { albumRatings, albums, artists, listens, tracks, userAlbums } from "@/server/db/schema";

/** Is this album in this person's My Albums? */
export async function isInMyAlbums(userId: string, albumId: number): Promise<boolean> {
  const rows = await db
    .select({ albumId: userAlbums.albumId })
    .from(userAlbums)
    .where(and(eq(userAlbums.userId, userId), eq(userAlbums.albumId, albumId)));
  return rows.length > 0;
}

/** Everything in this person's My Albums, newest first, with their album rating and listening progress. */
export async function getMyAlbums(userId: string) {
  return db
    .select({
      id: albums.id,
      title: albums.title,
      coverThumbUrl: albums.coverThumbUrl,
      releaseDate: albums.releaseDate,
      artistName: artists.name,
      rating: albumRatings.rating, // null if they haven't rated it
      addedAt: userAlbums.addedAt,
      // Counted inside the database for each album ("subqueries"), so it's still one query.
      trackCount: sql<number>`(select count(*) from ${tracks} where ${tracks.albumId} = ${albums.id})::int`,
      heardCount: sql<number>`(select count(*) from ${listens} inner join ${tracks} on ${tracks.id} = ${listens.trackId}
        where ${tracks.albumId} = ${albums.id} and ${listens.userId} = ${userId})::int`,
    })
    .from(userAlbums)
    .innerJoin(albums, eq(albums.id, userAlbums.albumId))
    .innerJoin(artists, eq(artists.id, albums.artistId))
    // "left" join: albums without a rating still show up.
    .leftJoin(albumRatings, and(eq(albumRatings.userId, userId), eq(albumRatings.albumId, albums.id)))
    .where(eq(userAlbums.userId, userId))
    .orderBy(desc(userAlbums.addedAt));
}

export type MyAlbum = Awaited<ReturnType<typeof getMyAlbums>>[number];
