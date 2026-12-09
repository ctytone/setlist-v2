// Uploading and removing your profile picture. Server Actions: the picture
// control on /account calls them. The browser already shrank the picture to a
// 256×256 JPEG, but anyone can call these with any file, so check it again.
"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";

import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { avatars } from "@/server/db/schema";

export type AvatarResult = { ok: true } | { ok: false; error: string };

const MAX_BYTES = 100_000; // a 256×256 JPEG is about 20 KB; this leaves plenty of room

export async function uploadAvatar(form: FormData): Promise<AvatarResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Sign in first." };

  const file = form.get("picture");
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_BYTES) {
    return { ok: false, error: "That picture is too big. Try another." };
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  // Every JPEG starts with these three bytes. Checking the bytes, not the file
  // name or type the browser claims, means we only ever store and serve real JPEGs.
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
    return { ok: false, error: "That isn't a picture we can use." };
  }

  const jpegBase64 = bytes.toString("base64");
  try {
    await db
      .insert(avatars)
      .values({ userId: user.id, jpegBase64 })
      .onConflictDoUpdate({ target: avatars.userId, set: { jpegBase64, updatedAt: new Date() } });
  } catch (error) {
    console.error("uploadAvatar failed", error);
    return { ok: false, error: "Couldn't save your picture. Try again." };
  }
  refresh(); // show the new picture here and in the top bar
  return { ok: true };
}

export async function removeAvatar(): Promise<AvatarResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Sign in first." };
  try {
    await db.delete(avatars).where(eq(avatars.userId, user.id));
  } catch (error) {
    console.error("removeAvatar failed", error);
    return { ok: false, error: "Couldn't remove your picture. Try again." };
  }
  refresh();
  return { ok: true };
}
