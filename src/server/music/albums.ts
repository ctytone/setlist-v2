// Albums in OUR catalog: saving them the first time someone opens one, and
// reading them back. Pages use these functions and never call Deezer for an
// album that's already saved.
import "server-only";

import { eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { DeezerError, getAlbumDetails } from "@/server/deezer";
import { db } from "@/server/db";
import { albums, artists, tracks } from "@/server/db/schema";

/**
 * Makes sure a Deezer album is in our database and returns OUR id for it.
 * Only the very first visit calls Deezer; later visits just look up the id.
 */
export async function saveAlbumFromDeezer(deezerId: number): Promise<number> {
  const existing = await findAlbumIdByDeezerId(deezerId);
  if (existing) return existing;

  const album = await getAlbumDetails(deezerId); // throws DeezerError if missing
  // Deezer sometimes sends an album with no songs (e.g. blocked in our server's
  // region). Saved like that, it would stay empty forever, so treat it as missing.
  if (album.tracks.length === 0) throw new DeezerError(`Album ${deezerId} has no tracks`, true);

  // Subqueries that look up our ids by Deezer id inside the database. They let
  // all three inserts run as ONE batch, which the database treats as a single
  // all-or-nothing step: we can never end up with an album missing its tracks.
  const artistIdSql = sql`(select id from ${artists} where ${artists.deezerId} = ${album.artist.deezerId})`;
  const albumIdSql = sql`(select id from ${albums} where ${albums.deezerId} = ${album.deezerId})`;

  const saveArtist = db
    .insert(artists)
    .values({ deezerId: album.artist.deezerId, name: album.artist.name, pictureUrl: album.artist.pictureUrl })
    // Artist already saved from another album? Refresh its name and picture.
    .onConflictDoUpdate({
      target: artists.deezerId,
      set: { name: album.artist.name, pictureUrl: album.artist.pictureUrl },
    });

  const saveAlbum = db
    .insert(albums)
    .values({
      deezerId: album.deezerId,
      artistId: artistIdSql,
      title: album.title,
      coverUrl: album.coverUrl,
      coverThumbUrl: album.coverThumbUrl,
      releaseDate: album.releaseDate,
      recordType: album.recordType,
      label: album.label,
      upc: album.upc,
      genres: album.genres,
      explicit: album.explicit,
    })
    // If two people open the same new album at the same moment, the second
    // save quietly does nothing instead of failing.
    .onConflictDoNothing({ target: albums.deezerId });

  const saveTracks = db
    .insert(tracks)
    .values(
      album.tracks.map((t) => ({
        deezerId: t.deezerId,
        albumId: albumIdSql,
        title: t.title,
        artistName: t.artistName,
        diskNumber: t.diskNumber,
        trackPosition: t.trackPosition,
        durationSeconds: t.durationSeconds,
        isrc: t.isrc,
        explicit: t.explicit,
      })),
    )
    .onConflictDoNothing({ target: tracks.deezerId });
  await db.batch([saveArtist, saveAlbum, saveTracks]);

  const savedId = await findAlbumIdByDeezerId(deezerId);
  if (!savedId) throw new Error(`Album ${deezerId} was not saved`);
  return savedId;
}

async function findAlbumIdByDeezerId(deezerId: number): Promise<number | null> {
  const [row] = await db.select({ id: albums.id }).from(albums).where(eq(albums.deezerId, deezerId)).limit(1);
  return row?.id ?? null;
}

/**
 * An album with its artist and tracks (in disc and track order), or null.
 *
 * Saved album data never changes, so the result is cached for a long time
 * ("max" = up to 30 days before re-checking). On Vercel this cache lives in
 * one server's memory, so it only helps repeat visits that land on the same
 * warm server; other visits still read the database.
 */
export async function getAlbum(id: number) {
  "use cache";
  cacheTag(`album-${id}`); // lets us clear this album's cache later if needed

  const album = await db.query.albums.findFirst({
    where: eq(albums.id, id),
    columns: { createdAt: false, upc: false },
    with: {
      artist: { columns: { id: true, name: true } },
      tracks: {
        columns: { id: true, title: true, artistName: true, diskNumber: true, trackPosition: true, durationSeconds: true, explicit: true },
        orderBy: (t, { asc }) => [asc(t.diskNumber), asc(t.trackPosition)],
      },
    },
  });
  // Only remember "not found" briefly: this id may belong to the next album someone saves.
  if (album) cacheLife("max");
  else cacheLife("seconds");
  return album ?? null;
}

export type Album = NonNullable<Awaited<ReturnType<typeof getAlbum>>>;

/** Turns the id from a page's address into a number and loads the album. Anything that isn't a plain positive number simply isn't an album. */
export async function getAlbumFromAddress(rawId: string) {
  if (!/^\d{1,9}$/.test(rawId)) return null;
  return getAlbum(Number(rawId));
}
