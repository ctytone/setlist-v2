// /search?q=radiohead
import { Suspense } from "react";

import { AlbumSearchResults } from "@/components/search/album-search-results";
import { SearchForm } from "@/components/search/search-form";

export const metadata = { title: "Search · Setlist" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Search</h1>
      {/* The query comes from the address (?q=...), which is only known when
          someone visits, so everything that reads it waits inside Suspense. */}
      <Suspense fallback={<SearchForm />}>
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
      <SearchForm defaultValue={query} autoFocus={!query} />
      {query.trim() && (
        // key={query}: a new search shows the loading message again.
        <Suspense key={query} fallback={<p className="text-ink-soft">Searching…</p>}>
          <AlbumSearchResults query={query} />
        </Suspense>
      )}
    </>
  );
}
