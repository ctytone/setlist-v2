// "Who's logged in?" for server code. Always ask through here instead of
// reading cookies yourself, so there's one place that decides.
import "server-only";

import { headers } from "next/headers";

import { auth } from "./index";

/** The signed-in user, or null if nobody is signed in. */
export async function getCurrentUser() {
  // Better Auth reads the login cookie from the request headers and checks
  // it against the sessions table.
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}
