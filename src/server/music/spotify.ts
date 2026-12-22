// Finds an album's Spotify link through MusicBrainz, a free public music
// database (no key). It starts from the barcode (UPC), so it's really this album,
// not a guess by name. The only place that talks to MusicBrainz.
import "server-only";

import { eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";

import { pickSpotifyAlbumUrl } from "@/lib/spotify";
import { db } from "@/server/db";
import { albums } from "@/server/db/schema";

const BASE_URL = "https://musicbrainz.org/ws/2/";
const TOTAL_MS = 8000; // someone is waiting on a click, so give up after 8 seconds in total
const PAUSE_MS = 1100; // MusicBrainz allows one request per second

type Edition = { title: string; barcode?: string | null; relations?: { ended?: boolean; url?: { resource: string } }[] };

const withoutZeros = (barcode: string) => barcode.replace(/^0+/, ""); // the same barcode is written with or without them

/** Looks up the link and saves it, so later visits link straight to Spotify. Null if there's no match or the lookup failed. */
export async function findAndSaveSpotifyUrl(album: { id: number; title: string; upc: string }): Promise<string | null> {
  const code = withoutZeros(album.upc);
  if (!/^\d+$/.test(code)) return null;

  try {
    const signal = AbortSignal.timeout(TOTAL_MS);
    const spellings = [...new Set([code, code.padStart(12, "0"), code.padStart(13, "0")])];
    const query = encodeURIComponent(spellings.map((c) => `barcode:${c}`).join(" OR "));
    const found = await get<{ releases?: { "release-group": { id: string } }[] }>(`release?fmt=json&limit=1&query=${query}`, signal);
    const groupId = found.releases?.[0]?.["release-group"].id;
    if (!groupId) return null;

    // An album has many editions (CD, vinyl, digital...) and often only some have the
    // Spotify link. Take the one with our barcode, or else one with exactly our title.
    await pause();
    const { releases: editions = [] } = await get<{ releases?: Edition[] }>(`release?fmt=json&limit=100&inc=url-rels&release-group=${groupId}`, signal);
    const sameBarcode = editions.filter((e) => withoutZeros(e.barcode ?? "") === code);
    const sameTitle = editions.filter((e) => e.title.toLowerCase() === album.title.toLowerCase());
    const links = [...sameBarcode, ...sameTitle].flatMap((e) => e.relations ?? []).flatMap((r) => (r.url && !r.ended ? [r.url.resource] : []));
    const url = pickSpotifyAlbumUrl(links);
    if (!url) return null;

    await db.update(albums).set({ spotifyUrl: url }).where(eq(albums.id, album.id));
    revalidateTag(`album-${album.id}`, { expire: 0 }); // the cached album doesn't have the link yet
    return url;
  } catch (error) {
    console.error("Spotify link lookup failed", error); // the next click tries again
    return null;
  }
}

async function get<T>(path: string, signal: AbortSignal): Promise<T> {
  for (;;) {
    const response = await fetch(BASE_URL + path, { signal, headers: { "User-Agent": "album-link-lookup/1.0" } });
    if (response.ok) return response.json();
    if (response.status !== 503) throw new Error(`MusicBrainz returned HTTP ${response.status}`);
    await pause(); // 503 = going too fast. `signal` stops this from repeating forever.
  }
}

const pause = () => new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
