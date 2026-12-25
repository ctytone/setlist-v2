// Run with `npm test`. We send visitors to these addresses, so nothing but Spotify may get through.
import assert from "node:assert/strict";
import { test } from "node:test";

import { pickSpotifyAlbumUrl, spotifyAppUrl, spotifySearchUrl } from "./spotify.ts";

const good = "https://open.spotify.com/album/2noRn2Aes5aoNVsU6iWThc";

test("pickSpotifyAlbumUrl finds the album link among others", () => {
  assert.equal(pickSpotifyAlbumUrl(["https://www.deezer.com/album/302127", good]), good);
});

test("pickSpotifyAlbumUrl refuses everything else", () => {
  const bad = ["https://evil.example/https://open.spotify.com/album/2noRn2Aes5aoNVsU6iWThc", `${good}.evil.example`, "https://open.spotify.com/track/2noRn2Aes5aoNVsU6iWThc"];
  assert.equal(pickSpotifyAlbumUrl(bad), null);
});

test("spotifySearchUrl keeps slashes and symbols in names from changing the address", () => {
  assert.equal(spotifySearchUrl("AC/DC", "Who?"), "https://open.spotify.com/search/AC%2FDC%20Who%3F/albums");
});

test("spotifyAppUrl opens the album, or searches when we don't have a real album link", () => {
  assert.equal(spotifyAppUrl(good, "Daft Punk", "Discovery"), "spotify:album:2noRn2Aes5aoNVsU6iWThc");
  assert.equal(spotifyAppUrl(null, "AC/DC", "Who?"), "spotify:search:AC%2FDC%20Who%3F");
  assert.equal(spotifyAppUrl("https://evil.example/", "AC/DC", "Who?"), "spotify:search:AC%2FDC%20Who%3F");
});
