// Run with `npm test`. Checks reading the old archive and loose name matching.
import assert from "node:assert/strict";
import { test } from "node:test";

import { normalize, normalizeTrack, parseArchive, starsToRating } from "./archive.ts";

const sample = `## Rated albums

### [Ca$ino](https://open.spotify.com/album/abc)

**Baby Keem** · Released 2026-02-20 · Album rating **3.15 / 5**

| # | Track | Rating | Rated |
| ---: | --- | ---: | --- |
| 1 | Intro | 3.0 / 5 | 2026-07-08 |
| 12 | u + me = <3 | 0.5 / 5 | 2026-07-09 |

### [Next](https://open.spotify.com/album/def)

**Someone** · Released 2020-01-01 · Album rating **4.00 / 5**
`;

test("parseArchive reads albums, artists and track rows", () => {
  const albums = parseArchive(sample);
  assert.equal(albums.length, 2);
  assert.deepEqual(albums[0], {
    title: "Ca$ino",
    artist: "Baby Keem",
    albumStars: 3.15,
    tracks: [
      { number: 1, title: "Intro", stars: 3, ratedOn: "2026-07-08" },
      { number: 12, title: "u + me = <3", stars: 0.5, ratedOn: "2026-07-09" },
    ],
  });
  assert.equal(albums[1].tracks.length, 0);
});

test("normalize ignores case, accents, punctuation and $ / &", () => {
  assert.equal(normalize("Ca$ino"), normalize("CASINO"));
  assert.equal(normalize("Mark’s Theme"), normalize("Marks Theme"));
  assert.equal(normalize("Café & Co"), "cafeandco");
});

test("normalizeTrack drops features, remaster notes and brackets", () => {
  assert.equal(normalizeTrack("SICKO MODE (feat. Drake)"), "sickomode");
  assert.equal(normalizeTrack("Heaven - Remastered 2011"), "heaven");
  assert.equal(normalizeTrack("(Intro)"), "intro");
});

test("starsToRating doubles stars into 1–10", () => {
  assert.equal(starsToRating(0.5), 1);
  assert.equal(starsToRating(3.15), 6); // album averages round to the nearest half star
  assert.equal(starsToRating(5), 10);
});
