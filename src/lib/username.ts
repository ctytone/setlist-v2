// Usernames: the "chris" in setlist.website/u/chris. Safe to use anywhere.

/** 3–20 characters: lowercase letters, numbers and underscores. */
export const USERNAME_RULES = "3–20 characters: letters, numbers and _";

/** " Chris_T " → "chris_t" (what we store), or null if it breaks the rules. */
export function normalizeUsername(raw: string): string | null {
  const username = raw.trim().toLowerCase();
  return /^[a-z0-9_]{3,20}$/.test(username) ? username : null;
}
