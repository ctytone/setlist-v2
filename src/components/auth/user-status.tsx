// Shows "Signed in as ..." with a sign-out button, or sign-in/sign-up links.
// This is a server component (no "use client"): it checks the login on the
// server, then sends finished HTML. It must be wrapped in <Suspense>.
import Link from "next/link";

import { getCurrentUser } from "@/server/auth/session";

import { SignOutButton } from "./sign-out-button";

export async function UserStatus() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex gap-4 text-sm">
        <Link href="/sign-in" className="underline">
          Sign in
        </Link>
        <Link href="/sign-up" className="underline">
          Create account
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 text-sm">
      <span>
        Signed in as <strong>{user.name}</strong>
      </span>
      <SignOutButton />
    </div>
  );
}
