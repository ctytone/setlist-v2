// The account part of the top bar. A server component (no "use client"):
// it checks the login on the server, then sends finished HTML.
// Must be wrapped in <Suspense>.
import Link from "next/link";

import { getCurrentUser } from "@/server/auth/session";
import { getAvatarUrl } from "@/server/profiles/queries";

import { Avatar } from "./avatar";

/** Right of the bar: your picture (opens your account page), or Sign in / Create account. */
export async function UserStatus() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-3 text-sm">
        <Link href="/sign-in" className="font-medium text-ink-soft hover:text-ink">
          Sign in
        </Link>
        <Link href="/sign-up" className="neu-key hidden rounded-full px-4 py-1.5 font-medium sm:inline-block">
          Create account
        </Link>
      </div>
    );
  }

  return (
    <Link href="/account" aria-label="Your account" title={user.name} className="neu-key block rounded-full p-1">
      <Avatar name={user.name} image={await getAvatarUrl(user.id)} className="size-9" />
    </Link>
  );
}
