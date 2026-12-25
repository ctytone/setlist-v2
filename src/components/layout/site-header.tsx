// The black bar at the top of every page:
//   [icon + setlist]      [home] [ search…… ]      MY ALBUMS  FRIENDS  STATS  [account]
// Home has no search box or logo up here, because it has its own big ones in the middle.
// "No search form in the header" is how the CSS below knows it is on Home (see header-search.tsx).
// On phones: just the wordmark, centered on top, the search box full width underneath,
// and the links and account move to the tab bar at the bottom (components/layout/mobile-nav.tsx).
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { UserStatus } from "@/components/auth/user-status";
import { SearchForm } from "@/components/search/search-form";

import { HeaderSearch } from "./header-search";

const linkClass = "text-sm font-bold text-ink-soft hover:text-ink";

export function SiteHeader() {
  return (
    <header className="group max-md:header-bar flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 max-md:not-has-[form]:hidden md:flex-nowrap md:px-4 md:py-2">
      <Link href="/" aria-label="Setlist home" className="mx-auto flex shrink-0 items-center gap-3 rounded-lg group-not-has-[form]:hidden md:mx-0">
        <Image src="/brand/icon-192.png" alt="" width={192} height={192} loading="eager" className="hidden size-10 rounded-[10px] md:block" />
        {/* A taller drawing of the wordmark (public/brand), so it reads well this small. */}
        <Image src="/brand/wordmark-stretched-white.svg" alt="" width={1178} height={400} loading="eager" className="h-10 w-auto max-md:header-wordmark" />
      </Link>

      {/* Phones: its own full-width row (order-3). From tablet width: the middle of the bar. */}
      <div className="order-3 flex w-full items-center justify-center gap-2 max-md:not-has-[form]:hidden md:order-2 md:w-auto md:flex-1">
        <Link
          href="/"
          aria-label="Home"
          className="hidden size-12 shrink-0 place-items-center rounded-full bg-raised text-ink hover:scale-105 md:grid"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z" />
          </svg>
        </Link>
        <div className="w-full max-md:header-search md:max-w-[460px]">
          {/* The fallback only shows on pages whose address is known per visit (like an album), never on Home. */}
          <Suspense fallback={<SearchForm inTopBar />}>
            <HeaderSearch />
          </Suspense>
        </div>
      </div>

      <div className="hidden shrink-0 items-center gap-5 md:order-3 md:flex">
        <nav aria-label="Main" className="flex items-center gap-5">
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
