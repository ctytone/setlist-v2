// Reading "My Albums" and the "Listenlist". Personal and changes often, so never cached.
import "server-only";

import { and, desc, eq, inArray, sql } from "drizzle-orm";

import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { albumRatings, albums, artists, listenlistAlbums, listens, tracks, userAlbums } from "@/server/db/schema";

/** Is this album in this person's My Albums? */
export async function isInMyAlbums(userId: string, albumId: number): Promise<boolean> {
  const rows = await db
    .select({ albumId: userAlbums.albumId })
    .from(userAlbums)
    .where(and(eq(userAlbums.userId, userId), eq(userAlbums.albumId, albumId)));
  return rows.length > 0;
}

/** Is this album on this person's Listenlist? */
export async function isOnListenlist(userId: string, albumId: number): Promise<boolean> {
  const rows = await db
    .select({ albumId: listenlistAlbums.albumId })
    .from(listenlistAlbums)
    .where(and(eq(listenlistAlbums.userId, userId), eq(listenlistAlbums.albumId, albumId)));
  return rows.length > 0;
}

/** This person's Listenlist, newest first. */
export async function getListenlist(userId: string) {
  return db
    .select({ id: albums.id, title: albums.title, coverThumbUrl: albums.coverThumbUrl, artistName: artists.name })
    .from(listenlistAlbums)
    .innerJoin(albums, eq(albums.id, listenlistAlbums.albumId))
    .innerJoin(artists, eq(artists.id, albums.artistId))
    .where(eq(listenlistAlbums.userId, userId))
    .orderBy(desc(listenlistAlbums.addedAt));
}

/** Which of these search results the signed-in person already has on a list (as Deezer ids), or null if signed out. */
export async function getMyLists(deezerIds: number[]) {
  const user = await getCurrentUser();
  if (!user) return null;
  const [mine, later] = await Promise.all([
    db
      .select({ deezerId: albums.deezerId })
      .from(userAlbums)
      .innerJoin(albums, eq(albums.id, userAlbums.albumId))
      .where(and(eq(userAlbums.userId, user.id), inArray(albums.deezerId, deezerIds))),
    db
      .select({ deezerId: albums.deezerId })
      .from(listenlistAlbums)
      .innerJoin(albums, eq(albums.id, listenlistAlbums.albumId))
      .where(and(eq(listenlistAlbums.userId, user.id), inArray(albums.deezerId, deezerIds))),
  ]);
  return { myAlbums: new Set(mine.map((a) => a.deezerId)), listenlist: new Set(later.map((a) => a.deezerId)) };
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
