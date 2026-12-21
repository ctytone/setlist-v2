// Adding and removing albums from "My Albums" and the "Listenlist". These are Server Actions:
// buttons in the browser call them, and they run on our server. Like every
// Server Action, they check who's signed in and the input before doing anything.
"use server";

import { and, eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";

import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { albums, listenlistAlbums, userAlbums } from "@/server/db/schema";
import { DeezerError } from "@/server/deezer";
import { saveAlbumFromDeezer } from "@/server/music/albums";

import { isInMyAlbums } from "./queries";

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
      // Already added? Then there's nothing to do. An album is only ever on one of the two lists.
      await db.batch([
        db.insert(userAlbums).values({ userId: user.id, albumId }).onConflictDoNothing(),
        db.delete(listenlistAlbums).where(and(eq(listenlistAlbums.userId, user.id), eq(listenlistAlbums.albumId, albumId))),
      ]);
    } else {
      await db.delete(userAlbums).where(and(eq(userAlbums.userId, user.id), eq(userAlbums.albumId, albumId)));
    }
    refresh(); // the page shows the new state of both lists
    return { ok: true };
  } catch (error) {
    console.error("setInMyAlbums failed", error); // e.g. the album id doesn't exist
    return { ok: false, error: "Couldn't update My Albums. Try again." };
  }
}

/**
 * Add an album to (onListenlist: true) or remove it from (false) your Listenlist.
 * Takes the Deezer id, because an album in search results may not be in our database yet.
 */
export async function setOnListenlist(deezerId: number, onListenlist: boolean): Promise<LibraryResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Sign in to add albums." };
  if (!Number.isSafeInteger(deezerId) || deezerId < 1 || typeof onListenlist !== "boolean") {
    return { ok: false, error: "That isn't a valid album." };
  }

  try {
    if (onListenlist) {
      const albumId = await saveAlbumFromDeezer(deezerId);
      if (await isInMyAlbums(user.id, albumId)) return { ok: false, error: "It's already in My Albums." };
      await db.insert(listenlistAlbums).values({ userId: user.id, albumId }).onConflictDoNothing();
    } else {
      const albumIds = db.select({ id: albums.id }).from(albums).where(eq(albums.deezerId, deezerId));
      await db.delete(listenlistAlbums).where(and(eq(listenlistAlbums.userId, user.id), inArray(listenlistAlbums.albumId, albumIds)));
    }
    refresh();
    return { ok: true };
  } catch (error) {
    if (error instanceof DeezerError && error.notFound) return { ok: false, error: "Deezer doesn't have the songs for this album." };
    console.error("setOnListenlist failed", error);
    return { ok: false, error: "Couldn't update your Listenlist. Try again." };
  }
}
