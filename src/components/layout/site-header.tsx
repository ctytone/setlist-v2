// The bar at the top of every page: logo, search link, and sign-in status.
import Link from "next/link";
import { Suspense } from "react";

import { UserStatus } from "@/components/auth/user-status";

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex w-full max-w-4xl items-center gap-6 px-6 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Setlist
        </Link>
        <Link href="/search" className="text-sm text-zinc-500 hover:text-foreground">
          Search
        </Link>
        <div className="ml-auto">
          {/* Checks the login, so it waits in Suspense; the rest of the header shows instantly. */}
          <Suspense fallback={null}>
            <UserStatus />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
