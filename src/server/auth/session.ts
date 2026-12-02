// "Who's logged in?" for server code. Always ask through here instead of
// reading cookies yourself, so there's one place that decides.
import "server-only";

import { io } from "next/cache";
import { headers } from "next/headers";

import { auth } from "./index";

/** The signed-in user, or null if nobody is signed in. */
export async function getCurrentUser() {
  // Better Auth checks session expiry against the current time, which Next.js
  // only allows at request time, so make sure this never runs during a prerender.
  await io();
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}
