// The homepage ("/"). For now: the big Setlist wordmark and a search box,
// or a sign-in button in its place for visitors who are signed out.
// The activity feed replaces this in phase 4.
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { Earbuds } from "@/components/home/earbuds";
import { SearchForm } from "@/components/search/search-form";
import { getCurrentUser } from "@/server/auth/session";

export default function HomePage() {
  return (
    // The search box slides to and from the top bar, and so does the title. On phones the text and feedback button
    // also animate on their own (see globals.css). So data-home turns off the page's
    // usual fade-in: it would hide them again.
    <main data-home className="relative isolate flex w-full flex-1 flex-col items-center justify-center gap-10 px-6 py-20 text-center">
      <Earbuds />
      <div className="flex flex-col items-center gap-6">
        {/* The wordmark is the page title. */}
        <h1 className="w-full max-w-lg">
          <Image src="/brand/wordmark-white.png" alt="Setlist" width={1178} height={300} loading="eager" className="h-auto w-full [view-transition-name:wordmark]" />
        </h1>
        <p className="home-tagline max-md:[view-transition-name:home-text] max-w-md text-lg text-ink-soft text-balance">
          Your music diary.
        </p>
      </div>
      {/* Phones: 1rem wider, to match the top bar's box exactly, so the text stays sharp while it slides up. */}
      <div data-earbuds-anchor className="w-full max-w-156 max-md:w-[calc(100%+1rem)] not-has-[a]:[view-transition-name:search-bar]">
        {/* Only the server knows who's signed in, so an empty bar holds the spot until it answers. */}
        <Suspense fallback={<div className="h-12 rounded-full bg-raised" />}>
          <SearchOrSignIn />
        </Suspense>
      </div>
      {/* A Google Form; its answers land in Chris's Google Sheet. */}
      <a
        href="https://forms.gle/7DJeE29DFS4ug5df7"
        target="_blank"
        rel="noreferrer"
        className="neu-key absolute bottom-6 left-6 rounded-full px-5 py-2 text-sm font-semibold max-md:[view-transition-name:home-feedback]"
      >
        Send feedback
      </a>
    </main>
  );
}

async function SearchOrSignIn() {
  if (await getCurrentUser()) return <SearchForm />;
  return (
    <Link href="/sign-in" className="neu-key-brand mx-auto max-md:[view-transition-name:home-sign-in] flex h-12 w-full max-w-xs items-center justify-center rounded-full font-bold">
      Sign in / Sign up
    </Link>
  );
}
