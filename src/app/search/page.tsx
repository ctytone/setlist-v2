// /search?q=radiohead: the results, for signed-in users only. The search box itself is in the top bar.
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchSkeleton } from "@/components/layout/skeletons";
import { AlbumSearchResults } from "@/components/search/album-search-results";
import { getCurrentUser } from "@/server/auth/session";

export const metadata = { title: "Search · Setlist" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      {/* The query comes from the address (?q=...), which is only known when
          someone visits, so everything that reads it waits inside Suspense. */}
      <Suspense fallback={<SearchSkeleton />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SearchContent({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  if (!(await getCurrentUser())) redirect("/sign-in");

  const { q } = await searchParams;
  const query = (typeof q === "string" ? q : "").slice(0, 100);

  return (
    <>
      <h1 className="font-display text-2xl font-semibold tracking-tight wrap-anywhere">
        {query.trim() ? `Results for “${query.trim()}”` : "Search for an album or artist"}
      </h1>
      {query.trim() && <AlbumSearchResults query={query} />}
    </>
  );
}
