// The black bar at the top of every page:
//   [icon + setlist]      [home] [ search…… ]      MY ALBUMS  FRIENDS  STATS  [account]
// On phones: logo and account on top, the search box full width underneath,
// and the links move to the tab bar at the bottom (components/layout/mobile-nav.tsx).
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { UserStatus } from "@/components/auth/user-status";
import { SearchForm } from "@/components/search/search-form";

const linkClass = "text-sm font-bold text-ink-soft hover:text-ink";

export function SiteHeader() {
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 md:flex-nowrap md:px-4 md:py-2">
      <Link href="/" aria-label="Setlist home" className="flex shrink-0 items-center gap-3 rounded-lg">
        <Image src="/brand/icon-192.png" alt="" width={192} height={192} loading="eager" className="size-10 rounded-[10px]" />
        {/* Stretched taller than its real shape (118×40) so it reads better at this size. */}
        <Image src="/brand/wordmark-white.png" alt="" width={1178} height={300} loading="eager" className="h-10 w-[118px]" />
      </Link>

      {/* Phones: its own full-width row (order-3). From tablet width: the middle of the bar. */}
      <div className="order-3 flex w-full items-center justify-center gap-2 md:order-2 md:w-auto md:flex-1">
        <Link
          href="/"
          aria-label="Home"
          className="hidden size-12 shrink-0 place-items-center rounded-full bg-raised text-ink hover:scale-105 md:grid"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z" />
          </svg>
        </Link>
        <div className="w-full md:max-w-[460px]">
          <SearchForm compact />
        </div>
      </div>

      <div className="order-2 ml-auto flex shrink-0 items-center gap-5 md:order-3 md:ml-0">
        <nav aria-label="Main" className="hidden items-center gap-5 md:flex">
          <Link href="/my-albums" className={linkClass}>
            My Albums
          </Link>
          {/* No friends page yet (phase 4): shown dimmed so the bar keeps its final shape. */}
          <span title="Coming soon" className={`${linkClass} cursor-default opacity-50 hover:text-ink-soft`}>
            Friends
          </span>
          <Link href="/stats" className={linkClass}>
            Stats
          </Link>
        </nav>
        {/* Checks the login, so it waits in Suspense; everything else shows instantly. */}
        <Suspense fallback={<span className="size-11" />}>
          <UserStatus />
        </Suspense>
      </div>
    </header>
  );
}
