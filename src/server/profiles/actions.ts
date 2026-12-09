// Saving your profile. A Server Action: the form on /account calls it, and it
// runs on our server. Like every Server Action it checks who's signed in and
// every value, because anyone can call it with anything.
"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { headers } from "next/headers";

import { normalizeUsername, USERNAME_RULES } from "@/lib/username";
import { auth } from "@/server/auth";
import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { favoriteAlbums, profiles } from "@/server/db/schema";

export type ProfileResult = { ok: boolean; message: string } | null;

export async function saveProfile(_previous: ProfileResult, form: FormData): Promise<ProfileResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Sign in to edit your profile." };

  const name = String(form.get("name") ?? "").trim();
  const username = normalizeUsername(String(form.get("username") ?? ""));
  const bio = String(form.get("bio") ?? "").trim();
  const favoriteIds = [1, 2, 3, 4].map((slot) => optionalId(form.get(`favorite${slot}`)));

  if (name.length < 1 || name.length > 50) return { ok: false, message: "Your name needs 1–50 characters." };
  if (!username) return { ok: false, message: `Usernames need ${USERNAME_RULES}.` };
  if (bio.length > 160) return { ok: false, message: "Keep your bio to 160 characters." };
  if (favoriteIds.includes(undefined)) return { ok: false, message: "That isn't a valid album." };

  // Empty slots close up and repeats are dropped, so favourites fill slots 1, 2, 3...
  const favorites = [...new Set(favoriteIds.filter((id) => typeof id === "number"))];

  try {
    if (name !== user.name) await auth.api.updateUser({ body: { name }, headers: await headers() });

    const saveProfileRow = db
      .insert(profiles)
      .values({ userId: user.id, username, bio })
      .onConflictDoUpdate({ target: profiles.userId, set: { username, bio, updatedAt: new Date() } });
    const clearFavorites = db.delete(favoriteAlbums).where(eq(favoriteAlbums.userId, user.id));
    // One batch = all or nothing, so a failure can't leave you with no favourites.
    if (favorites.length > 0) {
      const addFavorites = db
        .insert(favoriteAlbums)
        .values(favorites.map((albumId, index) => ({ userId: user.id, position: index + 1, albumId })));
      await db.batch([saveProfileRow, clearFavorites, addFavorites]);
    } else {
      await db.batch([saveProfileRow, clearFavorites]);
    }
  } catch (error) {
    if (isUniqueViolation(error)) return { ok: false, message: `@${username} is taken. Try another.` };
    console.error("saveProfile failed", error);
    return { ok: false, message: "Couldn't save your profile. Try again." };
  }

  refresh(); // redraw the page (and the top bar's picture) with the new details
  return { ok: true, message: "Saved." };
}

// "" → null (nothing picked), "42" → 42, anything else → undefined (invalid).
function optionalId(value: FormDataEntryValue | null): number | null | undefined {
  if (value === null || value === "") return null;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : undefined;
}

// Postgres error 23505 = "that value must be unique and already exists".
function isUniqueViolation(error: unknown): boolean {
  const code = (e: unknown) => (e as { code?: string } | null)?.code;
  return code(error) === "23505" || code((error as { cause?: unknown } | null)?.cause) === "23505";
}
