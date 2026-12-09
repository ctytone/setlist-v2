// One-time import of Chris's ratings from the old Setlist (SETLIST-ARCHIVE.md).
//
//   npm run import-old -- <path to SETLIST-ARCHIVE.md> <your account email>           (dry run: report only)
//   npm run import-old -- <path to SETLIST-ARCHIVE.md> <your account email> --apply   (actually import)
//
// For each old album it searches Deezer by artist + title, then checks that
// every rated song is on the candidate album. Only albums where the artist
// matches AND every rated song is found are imported. Anything else is listed
// in report.md for a human to check; never guess silently. To import one of
// those, put its Deezer id in overrides.json ({"Album title": 302127}) and run again.
//
// Safe to run more than once: existing ratings made in the new app are never
// overwritten, and nothing is added twice.
import { readFileSync, writeFileSync } from "node:fs";

import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/server/db";
import { albumRatings, listens, trackRatings, tracks, userAlbums, users } from "@/server/db/schema";
import { getAlbumDetails, searchAlbums, type AlbumDetails } from "@/server/deezer";
import { saveAlbumFromDeezer } from "@/server/music/albums";

import { normalize, normalizeTrack, parseArchive, starsToRating, type ArchiveAlbum, type ArchiveTrack } from "./archive.ts";

const [archivePath, email, flag] = process.argv.slice(2);
const apply = flag === "--apply";
if (!archivePath || !email) {
  console.error("Usage: npm run import-old -- <SETLIST-ARCHIVE.md> <account email> [--apply]");
  process.exit(1);
}
const here = new URL(".", import.meta.url);
const overrides: Record<string, number> = readJson(new URL("overrides.json", here)) ?? {};

const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
if (!user) throw new Error("No Setlist account with that email. Sign in once on the new site first.");

const archive = parseArchive(readFileSync(archivePath, "utf8"));
const report: string[] = [`# Import report (${apply ? "applied" : "dry run"})`, ""];
let imported = 0;
let skipped = 0;

for (const old of archive) {
  const label = `${old.title} — ${old.artist}`;
  const match = await findMatch(old);
  if (!match.album) {
    skipped++;
    report.push(`## ❌ ${label}`, match.why, ...match.candidates, "");
    console.log(`skip    ${label}: ${match.why}`);
    continue;
  }

  const { album, pairs, missing } = match;
  if (missing.length > 0) {
    report.push(`## ⚠️ ${label} → Deezer ${album.deezerId} (override)`, `Songs not found, not imported: ${missing.map((t) => t.title).join(", ")}`, "");
  }
  if (apply) await importAlbum(old, album, pairs);
  imported++;
  console.log(`${apply ? "import " : "would  "} ${label} → ${album.title} (Deezer ${album.deezerId}), ${pairs.length} songs`);
}

report.push("", `${imported} albums ${apply ? "imported" : "ready to import"}, ${skipped} need a look.`);
writeFileSync(new URL("report.md", here), report.join("\n"));
console.log(`\n${imported} albums ${apply ? "imported" : "ready (dry run, nothing written)"}, ${skipped} skipped. See scripts/import-old/report.md`);

// ---------- Matching ----------

type Pair = { old: ArchiveTrack; deezerTrackId: number };
type Match =
  | { album: AlbumDetails; pairs: Pair[]; missing: ArchiveTrack[] }
  | { album: null; why: string; candidates: string[] };

async function findMatch(old: ArchiveAlbum): Promise<Match> {
  const forced = overrides[old.title];
  if (forced) {
    const album = await getAlbumDetails(forced);
    return { album, ...pairTracks(old, album) };
  }

  // Deezer's search understands artist:"..." album:"..."; fall back to plain words.
  let results = await searchAlbums(`artist:"${old.artist}" album:"${old.title}"`, 10);
  if (results.length === 0) results = await searchAlbums(`${old.artist} ${old.title}`, 10);
  const sameArtist = results.filter((r) => normalize(r.artistName) === normalize(old.artist));
  const candidates = results.slice(0, 5).map((r) => `- ${r.title} — ${r.artistName} (${r.trackCount} songs), Deezer id ${r.deezerId}`);
  if (sameArtist.length === 0) return { album: null, why: "No Deezer album by this artist found.", candidates };

  // Check the top few by the same artist: the one holding every rated song wins.
  for (const result of sameArtist.slice(0, 4)) {
    const album = await getAlbumDetails(result.deezerId);
    const { pairs, missing } = pairTracks(old, album);
    if (missing.length === 0) return { album, pairs, missing };
  }
  return { album: null, why: "No album by this artist has every rated song. Check the candidates below.", candidates };
}

/** Finds each rated song on the Deezer album by title (track number breaks ties). */
function pairTracks(old: ArchiveAlbum, album: AlbumDetails) {
  const pairs: Pair[] = [];
  const missing: ArchiveTrack[] = [];
  for (const track of old.tracks) {
    const sameTitle = album.tracks.filter((t) => normalizeTrack(t.title) === normalizeTrack(track.title));
    const found = sameTitle.find((t) => t.trackPosition === track.number) ?? sameTitle[0];
    if (found) pairs.push({ old: track, deezerTrackId: found.deezerId });
    else missing.push(track);
  }
  return { pairs, missing };
}

// ---------- Writing ----------

async function importAlbum(old: ArchiveAlbum, album: AlbumDetails, pairs: Pair[]) {
  const albumId = await saveAlbumFromDeezer(album.deezerId); // our catalog, like opening it on the site
  const ourTracks = await db
    .select({ id: tracks.id, deezerId: tracks.deezerId })
    .from(tracks)
    .where(and(eq(tracks.albumId, albumId), inArray(tracks.deezerId, pairs.map((p) => p.deezerTrackId))));
  const ourId = new Map(ourTracks.map((t) => [t.deezerId, t.id]));

  const day = (date: string) => new Date(`${date}T12:00:00Z`);
  const dates = old.tracks.map((t) => t.ratedOn).sort();
  const first = day(dates[0]);
  const last = day(dates[dates.length - 1]);

  const rows = pairs.flatMap((p) => {
    const trackId = ourId.get(p.deezerTrackId);
    return trackId ? [{ trackId, rating: starsToRating(p.old.stars), when: day(p.old.ratedOn) }] : [];
  });

  // One batch = all or nothing for this album. onConflictDoNothing everywhere:
  // anything you've already done in the new app wins over the old data.
  await db.batch([
    db.insert(userAlbums).values({ userId: user.id, albumId, addedAt: first }).onConflictDoNothing(),
    db
      .insert(albumRatings)
      .values({ userId: user.id, albumId, rating: starsToRating(old.albumStars), createdAt: last, updatedAt: last })
      .onConflictDoNothing(),
    db
      .insert(trackRatings)
      .values(rows.map((r) => ({ userId: user.id, trackId: r.trackId, rating: r.rating, createdAt: r.when, updatedAt: r.when })))
      .onConflictDoNothing(),
    db
      .insert(listens)
      .values(rows.map((r) => ({ userId: user.id, trackId: r.trackId, heardAt: r.when })))
      .onConflictDoNothing(),
  ]);
}

function readJson(url: URL) {
  try {
    return JSON.parse(readFileSync(url, "utf8"));
  } catch {
    return null;
  }
}
