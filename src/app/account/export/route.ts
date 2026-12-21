// /account/export — downloads all your ratings, My Albums and Listenlist as one CSV file.
// A "route handler": it sends a file instead of a page.
import { eq } from "drizzle-orm";

import { toCsv } from "@/lib/csv";
import { toStars } from "@/lib/rating";
import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { albumRatings, albums, artists, listenlistAlbums, trackRatings, tracks, userAlbums } from "@/server/db/schema";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new Response("Sign in to download your data.", { status: 401 });

  const [albumRows, trackRows, libraryRows, listenlistRows] = await Promise.all([
    db
      .select({ artist: artists.name, album: albums.title, rating: albumRatings.rating, date: albumRatings.updatedAt })
      .from(albumRatings)
      .innerJoin(albums, eq(albums.id, albumRatings.albumId))
      .innerJoin(artists, eq(artists.id, albums.artistId))
      .where(eq(albumRatings.userId, user.id)),
    db
      .select({ artist: artists.name, album: albums.title, song: tracks.title, rating: trackRatings.rating, date: trackRatings.updatedAt })
      .from(trackRatings)
      .innerJoin(tracks, eq(tracks.id, trackRatings.trackId))
      .innerJoin(albums, eq(albums.id, tracks.albumId))
      .innerJoin(artists, eq(artists.id, albums.artistId))
      .where(eq(trackRatings.userId, user.id)),
    db
      .select({ artist: artists.name, album: albums.title, date: userAlbums.addedAt })
      .from(userAlbums)
      .innerJoin(albums, eq(albums.id, userAlbums.albumId))
      .innerJoin(artists, eq(artists.id, albums.artistId))
      .where(eq(userAlbums.userId, user.id)),
    db
      .select({ artist: artists.name, album: albums.title, date: listenlistAlbums.addedAt })
      .from(listenlistAlbums)
      .innerJoin(albums, eq(albums.id, listenlistAlbums.albumId))
      .innerJoin(artists, eq(artists.id, albums.artistId))
      .where(eq(listenlistAlbums.userId, user.id)),
  ]);

  const day = (date: Date) => date.toISOString().slice(0, 10);
  const csv = toCsv([
    ["type", "artist", "album", "song", "stars", "date"],
    ...albumRows.map((r) => ["album rating", r.artist, r.album, null, toStars(r.rating), day(r.date)]),
    ...trackRows.map((r) => ["song rating", r.artist, r.album, r.song, toStars(r.rating), day(r.date)]),
    ...libraryRows.map((r) => ["my albums", r.artist, r.album, null, null, day(r.date)]),
    ...listenlistRows.map((r) => ["listenlist", r.artist, r.album, null, null, day(r.date)]),
  ]);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="setlist-data-${day(new Date())}.csv"`,
      "Cache-Control": "private, no-store", // personal data: never keep a copy along the way
    },
  });
}
