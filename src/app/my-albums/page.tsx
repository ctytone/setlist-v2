// /my-albums — the albums you've added, newest first, with your rating.
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AlbumCover } from "@/components/music/album-cover";
import { Stars } from "@/components/ratings/stars";
import { SearchForm } from "@/components/search/search-form";
import { plural } from "@/lib/format";
import { describeRating, toStars } from "@/lib/rating";
import { getCurrentUser } from "@/server/auth/session";
import { getMyAlbums } from "@/server/library/queries";

export const metadata = { title: "My Albums · Setlist" };

export default function MyAlbumsPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6 pt-10">
      {/* Who's signed in is only known per visit, so the list waits in Suspense. */}
      <Suspense fallback={<h1 className="font-display text-2xl font-semibold tracking-tight">My Albums</h1>}>
        <MyAlbumsContent />
      </Suspense>
    </main>
  );
}

async function MyAlbumsContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const albums = await getMyAlbums(user.id);

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-display text-2xl font-semibold tracking-tight">My Albums</h1>
        {albums.length > 0 && (
          <p className="text-sm text-ink-soft">
            {plural(albums.length, "album")} ·{" "}
            <Link href="/stats" className="font-medium text-ink underline underline-offset-2">
              Your stats
            </Link>
          </p>
        )}
      </div>

      {albums.length === 0 ? (
        <div className="neu-raised flex flex-col gap-4 rounded-[28px] p-6">
          <p>
            No albums yet. Search for one, open it, and press <span className="font-semibold">Add to My Albums</span>.
          </p>
          <SearchForm />
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
          {albums.map((album, index) => (
            <li key={album.id}>
              <Link href={`/album/${album.id}`} className="neu-key flex h-full flex-col gap-3 rounded-[22px] p-3">
                <AlbumCover src={album.coverThumbUrl} title={album.title} size={250} eager={index < 4} />
                <div className="flex flex-col gap-1 px-1 pb-1 text-sm">
                  <p className="line-clamp-2 font-semibold">{album.title}</p>
                  <p className="truncate text-ink-soft">{album.artistName}</p>
                  <p className="text-xs text-ink-soft tabular-nums">
                    {album.heardCount === album.trackCount && album.trackCount > 0
                      ? "All songs heard"
                      : `${album.heardCount} of ${album.trackCount} songs heard`}
                  </p>
                  {album.rating ? (
                    <span className="mt-1 flex items-center gap-2">
                      <Stars value={album.rating} size="xs" />
                      <span className="sr-only">{describeRating(album.rating)}</span>
                      <span aria-hidden="true" className="text-xs text-ink-soft tabular-nums">
                        {toStars(album.rating)}
                      </span>
                    </span>
                  ) : (
                    <span className="mt-1 text-xs text-ink-soft">Not rated yet</span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
