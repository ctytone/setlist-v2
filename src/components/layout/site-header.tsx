// The bar at the top of every page, laid out like Letterboxd's:
//   [icon + Setlist]   ALBUMS  FRIENDS  MY ALBUMS   [search]   [account]
// On big screens that's one row. On smaller screens the logo and account
// stay on top, and the links and search move to the next row(s).
// Styled as a raised faceplate floating just below the top of the screen.
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { UserStatus } from "@/components/auth/user-status";
import { SearchForm } from "@/components/search/search-form";

const linkClass = "text-xs font-semibold tracking-[0.12em] uppercase text-ink-soft hover:text-ink";

export function SiteHeader() {
  return (
    <header className="px-4 pt-4 sm:px-6 sm:pt-6">
      {/* "order-*" classes move pieces around per screen size without
          repeating them; "lg:" means "on large screens". */}
      <div className="neu-raised mx-auto flex w-full max-w-4xl flex-wrap items-center gap-x-5 gap-y-3 rounded-[28px] px-3 py-3 sm:px-4">
        <Link href="/" aria-label="Setlist home" className="order-1 flex shrink-0 items-center gap-3 rounded-2xl">
          <span className="neu-key rounded-2xl p-1">
            <Image src="/brand/icon-192.png" alt="" width={192} height={192} loading="eager" className="size-10 rounded-xl" />
          </span>
          {/* Black wordmark on the light theme, white on dark. Stretched taller than
              its real shape (94px wide, 32px tall) so it reads better at this size. */}
          <Image src="/brand/wordmark-black.png" alt="" width={1178} height={300} loading="eager" className="h-8 w-[94px] dark:hidden" />
          <Image src="/brand/wordmark-white.png" alt="" width={1178} height={300} loading="eager" className="hidden h-8 w-[94px] dark:block" />
        </Link>

        {/* Checks the login, so it waits in Suspense; everything else shows instantly. */}
        <div className="order-2 ml-auto lg:order-3 lg:ml-0">
          <Suspense fallback={null}>
            <UserStatus />
          </Suspense>
        </div>

        {/* Below large screens: its own row under the logo. On large screens
            "contents" removes this box, so the links and search join the top row. */}
        <div className="order-3 flex w-full flex-wrap items-center gap-x-5 gap-y-3 lg:contents">
          <nav aria-label="Main" className="flex items-center gap-5 lg:order-2 lg:ml-auto">
            <Link href="/search" className={linkClass}>
              Albums
            </Link>
            {/* No friends page yet (phase 4): shown dimmed so the bar keeps its final shape. */}
            <span title="Coming soon" className={`${linkClass} cursor-default opacity-50 hover:text-ink-soft`}>
              Friends
            </span>
            <Link href="/my-albums" className={linkClass}>
              My Albums
            </Link>
          </nav>

          <div className="w-full sm:w-auto sm:flex-1 lg:order-2 lg:w-52 lg:flex-none">
            <SearchForm compact />
          </div>
        </div>
      </div>
    </header>
  );
}
