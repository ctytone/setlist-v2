// Album search. Results come live from Deezer (we only save an album once
// someone opens it), and each search is cached for a while. On Vercel that
// cache lives in one server's memory, so it only saves a Deezer call when a
// repeat search lands on the same warm server.
import "server-only";

import { cacheLife } from "next/cache";

import { searchAlbums as searchDeezerAlbums } from "@/server/deezer";

export async function searchAlbums(query: string) {
  // "  OK  Computer " and "ok computer" are the same search, so they share a cache entry.
  const normalized = query.trim().replace(/\s+/g, " ").toLowerCase();
  if (normalized.length === 0) return [];
  return cachedSearch(normalized);
}

async function cachedSearch(query: string) {
  "use cache";
  cacheLife("hours"); // a search result is reused for about an hour
  return searchDeezerAlbums(query);
}
