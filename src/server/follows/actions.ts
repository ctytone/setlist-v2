// Following and unfollowing people. A Server Action: the button in the browser calls it,
// and it checks who's signed in and the input before doing anything.
"use server";

import { and, eq, sql } from "drizzle-orm";
import { refresh } from "next/cache";

import { normalizeUsername } from "@/lib/username";
import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { follows, profiles } from "@/server/db/schema";

/** Follow (following: true) or unfollow (false) the person with this username. */
export async function setFollowing(rawUsername: string, following: boolean): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Sign in to follow people." };
  const username = typeof rawUsername === "string" ? normalizeUsername(rawUsername) : null;
  if (!username || typeof following !== "boolean") return { ok: false, error: "That isn't a valid username." };

  try {
    const [person] = await db.select({ id: profiles.userId }).from(profiles).where(eq(profiles.username, username));
    if (!person) return { ok: false, error: "Nobody has that username." };
    if (person.id === user.id) return { ok: false, error: "You can't follow yourself." };

    if (following) {
      await db.insert(follows).values({ followerId: user.id, followedId: person.id }).onConflictDoNothing();
    } else {
      await db.delete(follows).where(and(eq(follows.followerId, user.id), eq(follows.followedId, person.id)));
    }
    refresh();
    return { ok: true };
  } catch (error) {
    console.error("setFollowing failed", error);
    return { ok: false, error: "That didn't work. Try again." };
  }
}

/** You've opened Friends, so everyone who follows you so far is no longer new. */
export async function markFollowersSeen(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  try {
    // The database's own clock, because it also dates the follows this is compared with.
    await db.update(profiles).set({ followersSeenAt: sql`now()` }).where(eq(profiles.userId, user.id));
    refresh(); // the dot goes away now, not on the next page load
  } catch (error) {
    console.error("markFollowersSeen failed", error); // the dot just stays until next time
  }
}
