// Small helpers for showing values to people. Safe to use anywhere.

/** 245 → "4:05" */
export function formatTrackLength(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${rest}`;
}

/** 3725 → "1 hr 2 min", 2520 → "42 min" */
export function formatTotalLength(seconds: number): string {
  const totalMinutes = Math.round(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours} hr ${minutes} min` : `${minutes} min`;
}

/** "2001-03-07" → "2001" */
export function releaseYear(date: string | null): string | null {
  return date ? date.slice(0, 4) : null;
}

/** Deezer's record types, as people say them. */
export function formatRecordType(type: string): string {
  const names: Record<string, string> = { album: "Album", ep: "EP", single: "Single", compile: "Compilation" };
  return names[type] ?? type;
}

/** 1 → "1 song", 12 → "12 songs" */
export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}
