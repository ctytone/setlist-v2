// The black bar at the top of every page:
//   setlist               [home] [ search…… ]      MY ALBUMS  FRIENDS  STATS  [account]
// Home has no search box, logo or home button up here, and the three links sit in the middle:
//                              MY ALBUMS  FRIENDS  STATS                          [account]
// Leaving Home, the links slide right, Home's title and search box slide up into the bar,
// and the home button slides in from the left (see "site-tabs" and "home-button" in globals.css).
// The CSS below knows it is on Home when nothing in the header is marked data-off-home (see header-search.tsx).
// Signed out, there is no search box: only signed-in users can search.
// On phones: just the wordmark, centered on top, the search box full width underneath,
// and the links and account move to the tab bar at the bottom (components/layout/mobile-nav.tsx).
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { UserStatus } from "@/components/auth/user-status";
import { NewFollowerDot } from "@/components/follows/new-follower-dot";
import { SearchForm } from "@/components/search/search-form";
import { getCurrentUser } from "@/server/auth/session";

import { HeaderSearch } from "./header-search";

const linkClass = "text-sm font-bold text-ink-soft hover:text-ink";

// Holds the search box's place until the server knows who's signed in.
const emptySearchBar = <div data-search className="h-12 rounded-full bg-raised" />;

async function SearchIfSignedIn() {
  if (!(await getCurrentUser())) return null;
  return (
    <div data-search>
      <SearchForm inTopBar />
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="group max-md:header-bar flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 max-md:not-has-data-off-home:hidden md:relative md:min-h-16 md:flex-nowrap md:px-4 md:py-2">
      <Link href="/" aria-label="Setlist home" className="mx-auto shrink-0 rounded-lg group-not-has-data-off-home:hidden md:mx-0">
        {/* A taller drawing of the wordmark (public/brand), so it reads well this small. */}
        <Image src="/brand/wordmark-stretched-white.svg" alt="" width={1178} height={400} loading="eager" className="h-10 w-auto header-wordmark" />
      </Link>

      {/* Phones: its own full-width row (order-3). From tablet width: the middle of the bar. */}
      <div className="order-3 flex w-full items-center justify-center gap-2 max-md:not-has-data-search:hidden md:order-2 md:w-auto md:flex-1">
        <Link
          href="/"
          aria-label="Home"
          className="header-home hidden size-12 shrink-0 place-items-center rounded-full bg-raised text-ink group-not-has-data-off-home:hidden! hover:scale-105 md:grid"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z" />
          </svg>
        </Link>
        <div className="w-full has-data-search:header-search md:max-w-[460px]">
          {/* The fallback only shows on pages whose address is known per visit (like an album), never on Home. */}
          <Suspense fallback={<div data-off-home>{emptySearchBar}</div>}>
            <HeaderSearch>
              <Suspense fallback={emptySearchBar}>
                <SearchIfSignedIn />
              </Suspense>
            </HeaderSearch>
          </Suspense>
        </div>
      </div>

      <div className="hidden shrink-0 items-center gap-5 md:order-3 md:flex">
        <nav aria-label="Main" className="header-tabs flex items-center gap-5 group-not-has-data-off-home:absolute group-not-has-data-off-home:left-1/2 group-not-has-data-off-home:-translate-x-1/2">
          <Link href="/my-albums" className={linkClass}>
            My Albums
          </Link>
          <Link href="/friends" className={`${linkClass} relative`}>
            Friends
            <Suspense fallback={null}>
              <NewFollowerDot className="-top-1 -right-2.5" />
            </Suspense>
          </Link>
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
