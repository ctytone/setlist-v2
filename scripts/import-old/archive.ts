// Reading SETLIST-ARCHIVE.md (the old app's export) and comparing names.
// Kept apart from import.mts so it can be tested without a database.

export type ArchiveTrack = { number: number; title: string; stars: number; ratedOn: string };
export type ArchiveAlbum = { title: string; artist: string; albumStars: number; tracks: ArchiveTrack[] };

/** Reads every "### [Album](link)" section with its artist line and track table. */
export function parseArchive(markdown: string): ArchiveAlbum[] {
  const albums: ArchiveAlbum[] = [];
  let current: ArchiveAlbum | null = null;
  for (const line of markdown.split(/\r?\n/)) {
    const heading = line.match(/^### \[(.+)\]\(https?:\/\/[^)]+\)\s*$/);
    if (heading) {
      current = { title: heading[1], artist: "", albumStars: 0, tracks: [] };
      albums.push(current);
      continue;
    }
    if (!current) continue;
    // **Artist** · Released 2022-02-04 · Album rating **3.15 / 5**
    const info = line.match(/^\*\*(.+?)\*\* · .*Album rating \*\*([\d.]+) \/ 5\*\*/);
    if (info) {
      current.artist = info[1];
      current.albumStars = Number(info[2]);
      continue;
    }
    // | 1 | Intro | 3.0 / 5 | 2026-07-08 |   (track titles can contain "|"? not in this archive)
    const row = line.match(/^\| (\d+) \| (.+) \| ([\d.]+) \/ 5 \| (\d{4}-\d{2}-\d{2}) \|$/);
    if (row) current.tracks.push({ number: Number(row[1]), title: row[2], stars: Number(row[3]), ratedOn: row[4] });
  }
  return albums;
}

/** Compares names loosely: "Ca$ino" ≈ "Casino", "Mark’s Theme" ≈ "Marks Theme", accents and case ignored. */
export function normalize(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // accents
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\$/g, "s")
    .replace(/[^a-z0-9]+/g, "");
}

/**
 * A song title without the extras services add differently:
 * "Song (feat. X)", "Song - Remastered 2011", "Song [Bonus Track]" → "song".
 */
export function normalizeTrack(title: string): string {
  const cut = title.replace(/\s[-–]\s.*$/, "").replace(/\s*[([].*?[)\]]/g, "");
  return normalize(cut) || normalize(title); // a title that is only brackets keeps them
}

/** Stars (0.5–5) → our stored rating (1–10). */
export function starsToRating(stars: number): number {
  return Math.min(10, Math.max(1, Math.round(stars * 2)));
}
