// The account part of the top bar, and of the phone tab bar. Server components (no "use client"):
// they check the login on the server, then send finished HTML.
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

/** Inside of the last tab on phones: your picture, or a person icon when signed out. The outline matches the other icons' lines: same thickness (2/24 of 28px), grey, and white on the account page. */
export async function AccountTab() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
        <span className="sr-only">Sign in</span>
      </>
    );
  }

  return (
    <>
      <Avatar name={user.name} image={await getAvatarUrl(user.id)} className="size-8 text-sm ring-[2.33px] ring-ink-soft group-aria-[current=page]:ring-ink" />
      <span className="sr-only">Profile</span>
    </>
  );
}
