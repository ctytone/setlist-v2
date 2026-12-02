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
      <div className="flex gap-4 text-sm">
        <Link href="/sign-in" className="hover:underline">
          Sign in
        </Link>
        <Link href="/sign-up" className="font-medium hover:underline">
          Create account
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 text-sm">
      <span className="font-medium">{user.name}</span>
      <SignOutButton />
    </div>
  );
}
