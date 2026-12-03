// The homepage ("/"). For now: the big Setlist wordmark and a search box.
// The activity feed replaces this in phase 4.
import Image from "next/image";

import { SearchForm } from "@/components/search/search-form";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-10 p-6 text-center">
      <div className="flex flex-col items-center gap-6">
        {/* The wordmark is the page title. Black on the light theme, white on dark. */}
        <h1 className="w-full max-w-lg">
          <Image src="/brand/wordmark-black.png" alt="Setlist" width={1178} height={300} loading="eager" className="h-auto w-full dark:hidden" />
          <Image src="/brand/wordmark-white.png" alt="Setlist" width={1178} height={300} loading="eager" className="hidden h-auto w-full dark:block" />
        </h1>
        <p className="max-w-md text-lg text-ink-soft text-balance">
          Rate albums and songs, keep track of what you&apos;ve listened to, and see what your friends are playing.
        </p>
      </div>
      <SearchForm />
    </main>
  );
}
