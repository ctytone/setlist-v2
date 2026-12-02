// The bar at the top of every page: search key on the left, the Setlist
// wordmark in the middle, sign-in status on the right.
// Styled as a raised faceplate floating just below the top of the screen.
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { UserStatus } from "@/components/auth/user-status";

import { NavKey, NavKeyLink } from "./nav-key";

export function SiteHeader() {
  return (
    <header className="px-4 pt-4 sm:px-6 sm:pt-6">
      {/* Three columns: the outer two share the leftover space equally, so the
          wordmark stays exactly centered whatever is on either side. */}
      <div className="neu-raised mx-auto grid w-full max-w-4xl grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-[28px] px-4 py-3 sm:px-5">
        <div>
          {/* Which key looks pressed depends on the page address. On album pages
              that's only known per visit, so it waits in Suspense, showing an
              unpressed key in the meantime. */}
          <Suspense fallback={<NavKeyLink href="/search">Search</NavKeyLink>}>
            <NavKey href="/search">Search</NavKey>
          </Suspense>
        </div>

        <Link href="/" aria-label="Setlist home" className="rounded-lg">
          {/* Black wordmark on the light theme, white on the dark theme. */}
          <Image src="/brand/wordmark-black.png" alt="" width={471} height={120} loading="eager" className="h-7 w-auto sm:h-9 dark:hidden" />
          <Image src="/brand/wordmark-white.png" alt="" width={471} height={120} loading="eager" className="hidden h-7 w-auto sm:h-9 dark:block" />
        </Link>

        <div className="flex justify-end">
          {/* Checks the login, so it waits in Suspense; the rest of the header shows instantly. */}
          <Suspense fallback={null}>
            <UserStatus />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
