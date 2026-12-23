// The homepage ("/"). For now: the big Setlist wordmark and a search box.
// The activity feed replaces this in phase 4.
import Image from "next/image";

import { SearchForm } from "@/components/search/search-form";

export default function HomePage() {
  return (
    // Phones: the title, text, search box and feedback button each animate on their own (see "Phones" in
    // globals.css), so the page's ripple is off.
    <main className="max-md:animate-none! relative flex w-full flex-1 flex-col items-center justify-center gap-10 px-6 py-20 text-center">
      <div className="flex flex-col items-center gap-6">
        {/* The wordmark is the page title. */}
        <h1 className="w-full max-w-lg">
          <Image src="/brand/wordmark-white.png" alt="Setlist" width={1178} height={300} loading="eager" className="h-auto w-full max-md:[view-transition-name:wordmark]" />
        </h1>
        <p className="max-md:[view-transition-name:home-text] max-w-md text-lg text-ink-soft text-balance">
          Rate albums and songs, keep track of what you&apos;ve listened to, and see what your friends are playing.
        </p>
      </div>
      <div className="w-full max-w-156 max-md:[view-transition-name:home-search]">
        <SearchForm />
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
