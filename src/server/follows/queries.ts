// Reading who follows whom. Personal and always changing, so never cached between visits.
import "server-only";

import { and, asc, eq, gt, isNotNull, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { cache } from "react";

import { db } from "@/server/db";
import { avatars, follows, profiles, users } from "@/server/db/schema";
import { avatarPath } from "@/server/profiles/queries";

/** How you and another person are connected. Both true = friends. */
export async function getFollowStatus(myId: string, theirId: string) {
  const rows = await db
    .select({ followerId: follows.followerId })
    .from(follows)
    .where(or(and(eq(follows.followerId, myId), eq(follows.followedId, theirId)), and(eq(follows.followerId, theirId), eq(follows.followedId, myId))));
  return {
    following: rows.some((row) => row.followerId === myId),
    followsYou: rows.some((row) => row.followerId === theirId),
  };
}

/**
 * Has anyone followed you since you last opened Friends?
 * cache(): the top bar, the phone tab bar and the Friends page all ask in one visit.
 */
export const hasNewFollowers = cache(async (myId: string) => {
  const rows = await db
    .select({ followerId: follows.followerId })
    .from(follows)
    .innerJoin(profiles, eq(profiles.userId, follows.followedId))
    .where(and(eq(follows.followedId, myId), gt(follows.createdAt, profiles.followersSeenAt)))
    .limit(1);
  return rows.length > 0;
});

/** Everyone you follow or who follows you, by name. Both flags true = friends. */
export async function getConnections(myId: string) {
  // The same table joined twice: once for "I follow them", once for "they follow me".
  const mine = alias(follows, "mine");
  const theirs = alias(follows, "theirs");
  const rows = await db
    .select({
      userId: users.id,
      name: users.name,
      username: profiles.username, // null until they pick one
      avatarUpdatedAt: avatars.updatedAt,
      iFollow: mine.followedId,
      followsMe: theirs.followerId,
    })
    .from(users)
    .leftJoin(mine, and(eq(mine.followerId, myId), eq(mine.followedId, users.id)))
    .leftJoin(theirs, and(eq(theirs.followerId, users.id), eq(theirs.followedId, myId)))
    .leftJoin(profiles, eq(profiles.userId, users.id))
    .leftJoin(avatars, eq(avatars.userId, users.id))
    .where(or(isNotNull(mine.followedId), isNotNull(theirs.followerId)))
    .orderBy(asc(users.name));
  return rows.map(({ avatarUpdatedAt, iFollow, followsMe, ...person }) => ({
    ...person,
    avatarUrl: avatarUpdatedAt ? avatarPath(person.userId, avatarUpdatedAt) : null,
    following: iFollow !== null,
    followsYou: followsMe !== null,
  }));
}
