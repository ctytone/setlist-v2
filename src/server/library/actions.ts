// Adding and removing albums from "My Albums". These are Server Actions:
// buttons in the browser call them, and they run on our server. Like every
// Server Action, they check who's signed in and the input before doing anything.
"use server";

import { and, eq } from "drizzle-orm";

import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { userAlbums } from "@/server/db/schema";

export type LibraryResult = { ok: true } | { ok: false; error: string };

/** Add an album to (inMyAlbums: true) or remove it from (false) your My Albums. */
export async function setInMyAlbums(albumId: number, inMyAlbums: boolean): Promise<LibraryResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Sign in to add albums." };
  if (!Number.isInteger(albumId) || albumId < 1 || typeof inMyAlbums !== "boolean") {
    return { ok: false, error: "That isn't a valid album." };
  }

  try {
    if (inMyAlbums) {
      // Already added? Then there's nothing to do.
      await db.insert(userAlbums).values({ userId: user.id, albumId }).onConflictDoNothing();
    } else {
      await db.delete(userAlbums).where(and(eq(userAlbums.userId, user.id), eq(userAlbums.albumId, albumId)));
    }
    return { ok: true };
  } catch (error) {
    console.error("setInMyAlbums failed", error); // e.g. the album id doesn't exist
    return { ok: false, error: "Couldn't update My Albums. Try again." };
  }
}
