// The bar at the top of every page: the Setlist icon on the left (takes you
// home), your name in the middle (opens My Albums), sign-out on the right.
// Styled as a raised faceplate floating just below the top of the screen.
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { AccountLink, UserStatus } from "@/components/auth/user-status";

export function SiteHeader() {
  return (
    <header className="px-4 pt-4 sm:px-6 sm:pt-6">
      {/* Three columns: the outer two share the leftover space equally, so the
          middle stays exactly centered whatever is on either side. */}
      <div className="neu-raised mx-auto grid w-full max-w-4xl grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-[28px] px-3 py-3 sm:px-4">
        <Link href="/" aria-label="Setlist home" className="neu-key justify-self-start rounded-2xl p-1">
          <Image src="/brand/icon-192.png" alt="" width={192} height={192} loading="eager" className="size-10 rounded-xl" />
        </Link>

        {/* These check the login, so they wait in Suspense; the icon shows instantly. */}
        {/* Each column has a wrapper so the three stay in place even while
            (or when) one of them is empty. */}
        <div className="flex justify-center">
          <Suspense fallback={null}>
            <AccountLink />
          </Suspense>
        </div>

        <div className="flex justify-end">
          <Suspense fallback={null}>
            <UserStatus />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
