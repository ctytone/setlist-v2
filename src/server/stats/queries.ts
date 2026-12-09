// Your stats: everything is worked out from your ratings and listens when you
// open the page, so there are no extra tables to keep up to date.
import "server-only";

import { and, avg, count, desc, eq, gte, sql } from "drizzle-orm";

import { db } from "@/server/db";
import { albumRatings, albums, artists, listens, trackRatings, tracks, userAlbums } from "@/server/db/schema";

const MONTHS = 12; // the listening chart covers the last 12 months
const MIN_SONGS_FOR_TOP_ARTIST = 5; // one great song shouldn't make someone your top artist

export async function getMyStats(userId: string) {
  const since = new Date();
  since.setUTCDate(1);
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCMonth(since.getUTCMonth() - (MONTHS - 1)); // the 1st of the month, 11 months ago

  const [[totals], [library], [heard], [albumTotals], distribution, months, topArtists, topAlbums] = await Promise.all([
    db
      .select({ songsRated: count(), averageSong: avg(trackRatings.rating) })
      .from(trackRatings)
      .where(eq(trackRatings.userId, userId)),
    db.select({ albums: count() }).from(userAlbums).where(eq(userAlbums.userId, userId)),
    db.select({ songs: count() }).from(listens).where(eq(listens.userId, userId)),
    db
      .select({ albumsRated: count(), averageAlbum: avg(albumRatings.rating) })
      .from(albumRatings)
      .where(eq(albumRatings.userId, userId)),
    // How many songs got each rating (1–10).
    db
      .select({ rating: trackRatings.rating, songs: count() })
      .from(trackRatings)
      .where(eq(trackRatings.userId, userId))
      .groupBy(trackRatings.rating),
    // Songs heard per month. Months are counted in UTC, which can put a
    // late-evening listen on the 31st into the next month for US time zones.
    db
      .select({ month: sql<string>`to_char(date_trunc('month', ${listens.heardAt}), 'YYYY-MM')`, songs: count() })
      .from(listens)
      .where(and(eq(listens.userId, userId), gte(listens.heardAt, since)))
      .groupBy(sql`1`),
    db
      .select({ name: artists.name, songs: count(), average: avg(trackRatings.rating) })
      .from(trackRatings)
      .innerJoin(tracks, eq(tracks.id, trackRatings.trackId))
      .innerJoin(albums, eq(albums.id, tracks.albumId))
      .innerJoin(artists, eq(artists.id, albums.artistId))
      .where(eq(trackRatings.userId, userId))
      .groupBy(artists.id, artists.name)
      .having(sql`count(*) >= ${MIN_SONGS_FOR_TOP_ARTIST}`)
      .orderBy(desc(avg(trackRatings.rating)), desc(count()))
      .limit(10),
    db
      .select({ id: albums.id, title: albums.title, coverThumbUrl: albums.coverThumbUrl, artistName: artists.name, rating: albumRatings.rating })
      .from(albumRatings)
      .innerJoin(albums, eq(albums.id, albumRatings.albumId))
      .innerJoin(artists, eq(artists.id, albums.artistId))
      .where(eq(albumRatings.userId, userId))
      .orderBy(desc(albumRatings.rating), desc(albumRatings.updatedAt))
      .limit(8),
  ]);

  // Every rating 1–10 and every month gets a bar, even with nothing in it.
  const byRating = new Map(distribution.map((row) => [row.rating, row.songs]));
  const byMonth = new Map(months.map((row) => [row.month, row.songs]));
  const monthKeys = Array.from({ length: MONTHS }, (_, i) => {
    const d = new Date(since);
    d.setUTCMonth(d.getUTCMonth() + i);
    return d.toISOString().slice(0, 7); // "2026-12"
  });

  return {
    songsRated: totals.songsRated,
    songsHeard: heard.songs,
    albumsInLibrary: library.albums,
    albumsRated: albumTotals.albumsRated,
    // avg() comes back as text like "6.8421", or null when there's nothing to average.
    averageSong: totals.averageSong === null ? null : Number(totals.averageSong),
    averageAlbum: albumTotals.averageAlbum === null ? null : Number(albumTotals.averageAlbum),
    ratingCounts: Array.from({ length: 10 }, (_, i) => ({ rating: i + 1, songs: byRating.get(i + 1) ?? 0 })),
    monthlyListens: monthKeys.map((month) => ({ month, songs: byMonth.get(month) ?? 0 })),
    topArtists: topArtists.map((a) => ({ name: a.name, songs: a.songs, average: Number(a.average) })),
    topAlbums,
  };
}

export type MyStats = Awaited<ReturnType<typeof getMyStats>>;
