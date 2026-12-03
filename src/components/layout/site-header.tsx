// The bar at the top of every page: the Setlist icon on the left (takes you
// home), your account and sign-out on the right.
// Styled as a raised faceplate floating just below the top of the screen.
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { UserStatus } from "@/components/auth/user-status";

export function SiteHeader() {
  return (
    <header className="px-4 pt-4 sm:px-6 sm:pt-6">
      <div className="neu-raised mx-auto flex w-full max-w-4xl items-center justify-between gap-3 rounded-[28px] px-3 py-3 sm:px-4">
        <Link href="/" aria-label="Setlist home" className="neu-key rounded-2xl p-1">
          <Image src="/brand/icon-192.png" alt="" width={192} height={192} loading="eager" className="size-10 rounded-xl" />
        </Link>

        {/* Checks the login, so it waits in Suspense; the rest of the header shows instantly. */}
        <Suspense fallback={null}>
          <UserStatus />
        </Suspense>
      </div>
    </header>
  );
}
