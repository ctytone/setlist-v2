// Links to Spotify. We only ever link to it; the app doesn't use Spotify's API.

const ALBUM_URL = /^https:\/\/open\.spotify\.com\/album\/([A-Za-z0-9]{22})$/;

/** The first real Spotify album address in a list, or null. Strict, because anyone can edit the database these come from. */
export function pickSpotifyAlbumUrl(urls: string[]): string | null {
  return urls.find((url) => ALBUM_URL.test(url)) ?? null;
}

/** Spotify's album search for this album, for when we don't have the exact link. */
export function spotifySearchUrl(artist: string, title: string): string {
  return `https://open.spotify.com/search/${encodeURIComponent(`${artist} ${title}`)}/albums`;
}

/** The address that opens the Spotify app itself: the album if we know its link, or else a search for it. */
export function spotifyAppUrl(albumUrl: string | null, artist: string, title: string): string {
  const id = albumUrl?.match(ALBUM_URL)?.[1];
  return id ? `spotify:album:${id}` : `spotify:search:${encodeURIComponent(`${artist} ${title}`)}`;
}
