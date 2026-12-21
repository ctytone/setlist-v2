// /search?q=radiohead: the results. The search box itself is in the top bar.
import { Suspense } from "react";

import { AlbumSearchResults } from "@/components/search/album-search-results";

export const metadata = { title: "Search · Setlist" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      {/* The query comes from the address (?q=...), which is only known when
          someone visits, so everything that reads it waits inside Suspense. */}
      <Suspense fallback={<p className="text-ink-soft">Searching…</p>}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SearchContent({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const { q } = await searchParams;
  const query = (typeof q === "string" ? q : "").slice(0, 100);

  return (
    <>
      <h1 className="font-display text-2xl font-semibold tracking-tight wrap-anywhere">
        {query.trim() ? `Results for “${query.trim()}”` : "Search for an album or artist"}
      </h1>
      {query.trim() && (
        // key={query}: a new search shows the loading message again.
        <Suspense key={query} fallback={<p className="text-ink-soft">Searching…</p>}>
          <AlbumSearchResults query={query} />
        </Suspense>
      )}
    </>
  );
}
