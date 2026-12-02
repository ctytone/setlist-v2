// Shows the signed-in person's name with a sign-out button, or sign-in links.
// This is a server component (no "use client"): it checks the login on the
// server, then sends finished HTML. It must be wrapped in <Suspense>.
import Link from "next/link";

import { getCurrentUser } from "@/server/auth/session";

import { SignOutButton } from "./sign-out-button";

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
    <div className="flex items-center gap-3 text-sm">
      <span className="hidden font-medium sm:inline">{user.name}</span>
      <SignOutButton />
    </div>
  );
}
