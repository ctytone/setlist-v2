// Reading profiles. Personal and editable, so never cached between visits.
import "server-only";

import { asc, eq } from "drizzle-orm";
import { cache } from "react";

import { db } from "@/server/db";
import { albums, artists, avatars, favoriteAlbums, profiles, users } from "@/server/db/schema";

/**
 * The address of someone's uploaded picture, or null if they haven't uploaded
 * one (shown as the first letter of their name). "?v=" changes with every
 * upload, so browsers can keep a picture for good and still see a new one.
 * cache(): the top bar and the account page can both ask in one visit.
 */
export const getAvatarUrl = cache(async (userId: string) => {
  const [row] = await db.select({ updatedAt: avatars.updatedAt }).from(avatars).where(eq(avatars.userId, userId));
  return row ? `/avatar/${encodeURIComponent(userId)}?v=${row.updatedAt.getTime()}` : null;
});

/** The JPEG bytes of someone's picture, or null. Used by the /avatar/<id> route. */
export async function getAvatarImage(userId: string) {
  const [row] = await db.select({ jpegBase64: avatars.jpegBase64 }).from(avatars).where(eq(avatars.userId, userId));
  return row ? Buffer.from(row.jpegBase64, "base64") : null;
}

/** Your own profile settings, for the edit form. Favourites are 4 slots, empty = null. */
export async function getMyProfile(userId: string) {
  const [profile, favorites] = await Promise.all([
    db.query.profiles.findFirst({ where: eq(profiles.userId, userId) }),
    db.select().from(favoriteAlbums).where(eq(favoriteAlbums.userId, userId)),
  ]);
  const slots: (number | null)[] = [null, null, null, null];
  for (const f of favorites) slots[f.position - 1] = f.albumId;
  return {
    username: profile?.username ?? "",
    bio: profile?.bio ?? "",
    favorites: slots,
  };
}

/** Everything on someone's public profile page, or null if the username doesn't exist. */
export async function getPublicProfile(username: string) {
  const [person] = await db
    .select({
      userId: users.id,
      name: users.name,
      username: profiles.username,
      bio: profiles.bio,
    })
    .from(profiles)
    .innerJoin(users, eq(users.id, profiles.userId))
    .where(eq(profiles.username, username));
  if (!person) return null;

  const [avatarUrl, favorites] = await Promise.all([
    getAvatarUrl(person.userId),
    db
      .select({ id: albums.id, title: albums.title, coverThumbUrl: albums.coverThumbUrl, artistName: artists.name })
      .from(favoriteAlbums)
      .innerJoin(albums, eq(albums.id, favoriteAlbums.albumId))
      .innerJoin(artists, eq(artists.id, albums.artistId))
      .where(eq(favoriteAlbums.userId, person.userId))
      .orderBy(asc(favoriteAlbums.position)),
  ]);
  return { ...person, avatarUrl, favorites };
}
