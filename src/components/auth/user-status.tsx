// The account parts of the top bar. Both are server components (no
// "use client"): they check the login on the server, then send finished HTML.
// Each must be wrapped in <Suspense>.
import Link from "next/link";

import { getCurrentUser } from "@/server/auth/session";

import { SignOutButton } from "./sign-out-button";

/** Middle of the bar: your name, which opens My Albums. Empty when signed out. */
export async function AccountLink() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <Link
      href="/my-albums"
      title="My Albums"
      className="neu-key block max-w-[45vw] truncate rounded-full px-4 py-1.5 text-sm font-semibold sm:max-w-xs"
    >
      {user.name}
    </Link>
  );
}

/** Right of the bar: Sign out, or Sign in / Create account. */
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

  return <SignOutButton />;
}
