// What the rest of the app may ask Deezer for. Each function translates
// Deezer's response into our own simple shapes (types below), so the rest of
// the app never depends on Deezer's field names. Swapping providers later
// means rewriting only this folder.
import "server-only";

import { deezerGet } from "./client";

export { DeezerError } from "./client";

// ---------- Our shapes ----------

export type AlbumSearchResult = {
  deezerId: number;
  title: string;
  artistName: string;
  coverUrl: string; // 250px
  recordType: string; // "album" | "ep" | "single" | "compile"
  trackCount: number;
};

export type AlbumDetails = {
  deezerId: number;
  title: string;
  artist: { deezerId: number; name: string; pictureUrl: string | null };
  coverUrl: string; // 500px, for the album page
  coverThumbUrl: string; // 250px, for lists
  releaseDate: string | null; // "YYYY-MM-DD"
  recordType: string;
  label: string | null;
  upc: string | null;
  genres: string[];
  explicit: boolean;
  tracks: TrackDetails[];
};

export type TrackDetails = {
  deezerId: number;
  title: string;
  artistName: string;
  diskNumber: number;
  trackPosition: number;
  durationSeconds: number;
  isrc: string | null;
  explicit: boolean;
};

// ---------- Deezer's raw shapes (only the fields we use) ----------

type RawArtist = { id: number; name: string; picture_medium?: string };

type RawSearch = {
  data: {
    id: number;
    title: string;
    cover_medium: string;
    record_type: string;
    nb_tracks: number;
    artist: RawArtist;
  }[];
};

type RawAlbum = {
  id: number;
  title: string;
  cover_medium: string;
  cover_big: string;
  release_date?: string;
  record_type: string;
  label?: string;
  upc?: string;
  explicit_lyrics: boolean;
  genres?: { data: { name: string }[] };
  artist: RawArtist;
};

type RawTrackPage = {
  data: {
    id: number;
    title: string;
    disk_number: number;
    track_position: number;
    duration: number;
    isrc?: string;
    explicit_lyrics: boolean;
    artist: RawArtist;
  }[];
  next?: string;
};

// ---------- Functions ----------

/** Search Deezer for albums matching the text the user typed. */
export async function searchAlbums(query: string, limit = 24): Promise<AlbumSearchResult[]> {
  const raw = await deezerGet<RawSearch>("/search/album", { q: query, limit });
  return raw.data.map((a) => ({
    deezerId: a.id,
    title: a.title,
    artistName: a.artist.name,
    coverUrl: a.cover_medium,
    recordType: a.record_type,
    trackCount: a.nb_tracks,
  }));
}

/** Everything we save about an album, including every track. */
export async function getAlbumDetails(deezerId: number): Promise<AlbumDetails> {
  const [album, tracks] = await Promise.all([
    deezerGet<RawAlbum>(`/album/${deezerId}`),
    getAllAlbumTracks(deezerId),
  ]);

  return {
    deezerId: album.id,
    title: album.title,
    artist: {
      deezerId: album.artist.id,
      name: album.artist.name,
      pictureUrl: album.artist.picture_medium ?? null,
    },
    coverUrl: album.cover_big,
    coverThumbUrl: album.cover_medium,
    // Deezer uses "0000-00-00" when it doesn't know the date.
    releaseDate: album.release_date && album.release_date !== "0000-00-00" ? album.release_date : null,
    recordType: album.record_type,
    label: album.label || null,
    upc: album.upc || null,
    genres: album.genres?.data.map((g) => g.name) ?? [],
    explicit: album.explicit_lyrics,
    tracks,
  };
}

// The /album/{id} response stops at 25 tracks, so tracks come from
// /album/{id}/tracks instead, which also has track and disc numbers.
// Long albums (deluxe editions, box sets) come in pages; follow them all.
async function getAllAlbumTracks(deezerId: number): Promise<TrackDetails[]> {
  const tracks: TrackDetails[] = [];
  const pageSize = 100;

  for (let index = 0; ; index += pageSize) {
    const page = await deezerGet<RawTrackPage>(`/album/${deezerId}/tracks`, { limit: pageSize, index });
    for (const t of page.data) {
      tracks.push({
        deezerId: t.id,
        title: t.title,
        artistName: t.artist.name,
        diskNumber: t.disk_number,
        trackPosition: t.track_position,
        durationSeconds: t.duration,
        isrc: t.isrc || null,
        explicit: t.explicit_lyrics,
      });
    }
    if (!page.next || page.data.length === 0) return tracks;
  }
}
