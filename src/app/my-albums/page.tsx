// /my-albums — the albums you've added, newest first, with your rating,
// plus a "Keep listening" dropdown of albums you've started but not finished,
// and your Listenlist (albums to hear later).
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { MyAlbumsSkeleton } from "@/components/layout/skeletons";
import { LibraryDropdown } from "@/components/library/library-dropdown";
import { AlbumCover } from "@/components/music/album-cover";
import { Stars } from "@/components/ratings/stars";
import { SearchForm } from "@/components/search/search-form";
import { plural } from "@/lib/format";
import { describeRating } from "@/lib/rating";
import { getCurrentUser } from "@/server/auth/session";
import { getListenlist, getMyAlbums } from "@/server/library/queries";

export const metadata = { title: "My Albums · Setlist" };

export default function MyAlbumsPage() {
  return (
    // The top fades from the brand's plum into the dark panel.
    <main className="flex w-full flex-1 flex-col gap-8 bg-linear-to-b from-[#3a1f4f] to-surface to-[320px] px-4 py-8 sm:px-6">
      {/* Who's signed in is only known per visit, so the list waits in Suspense. */}
      <Suspense fallback={<MyAlbumsSkeleton />}>
        <MyAlbumsContent />
      </Suspense>
    </main>
  );
}

async function MyAlbumsContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const [albums, listenlist] = await Promise.all([getMyAlbums(user.id), getListenlist(user.id)]);
  // Started but not finished, most recently added first.
  const inProgress = albums.filter((a) => a.heardCount > 0 && a.heardCount < a.trackCount).slice(0, 6);

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">My Albums</h1>
        {albums.length > 0 && (
          <p className="text-[15px] text-ink/85">{plural(albums.length, "album")}</p>
        )}
      </div>

      {inProgress.length > 0 && (
        <LibraryDropdown title="Keep listening">
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {inProgress.map((album) => (
              // min-w-0 lets long titles shorten instead of pushing the row off the screen.
              <li key={album.id} className="min-w-0">
                <Link href={`/album/${album.id}`} className="flex items-center gap-3 overflow-hidden rounded-md bg-ink/[0.07] pr-3 hover:bg-ink/[0.14]">
                  <Image src={album.coverThumbUrl} alt="" width={64} height={64} className="size-16 shrink-0" />
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="truncate font-bold">{album.title}</span>
                    <span className="h-1 rounded-full bg-ink/20">
                      <span className="block h-1 rounded-full bg-accent" style={{ width: `${(album.heardCount / album.trackCount) * 100}%` }} />
                    </span>
                  </span>
                  <span className="font-bold text-ink-soft">
                    {album.heardCount}/{album.trackCount}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </LibraryDropdown>
      )}

      <LibraryDropdown title="Listenlist">
        {listenlist.length === 0 ? (
          <p className="mt-3 text-ink-soft">Nothing here yet. Search for an album and press + Listenlist to save it for later.</p>
        ) : (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {listenlist.map((album) => (
              <li key={album.id} className="min-w-0">
                <Link href={`/album/${album.id}`} className="flex items-center gap-3 overflow-hidden rounded-md bg-ink/[0.07] pr-3 hover:bg-ink/[0.14]">
                  <Image src={album.coverThumbUrl} alt="" width={64} height={64} className="size-16 shrink-0" />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-bold">{album.title}</span>
                    <span className="truncate font-bold text-ink-soft">{album.artistName}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </LibraryDropdown>

      {albums.length === 0 ? (
        <div className="neu-raised flex max-w-xl flex-col gap-4 rounded-lg p-6">
          <p>
            No albums yet. Search for one, open it, and press <span className="font-semibold">Add to My Albums</span>.
          </p>
          <SearchForm />
        </div>
      ) : (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="text-2xl font-bold">All albums</h2>
            <ul className="-mx-1.5 grid grid-cols-3 sm:-mx-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7">
              {albums.map((album, index) => (
                <li key={album.id}>
                  <Link href={`/album/${album.id}`} className="flex h-full flex-col gap-2 rounded-lg p-1.5 hover:bg-raised sm:p-3">
                    <AlbumCover src={album.coverThumbUrl} title={album.title} size={250} eager={index < 21} />
                    <span className="mt-1 truncate font-bold">{album.title}</span>
                    <span className="truncate font-bold text-ink-soft">{album.artistName}</span>
                    {album.rating ? (
                      <span className="flex items-center gap-2">
                        <Stars value={album.rating} size="sm" />
                        <span className="sr-only">{describeRating(album.rating)}</span>
                      </span>
                    ) : (
                      <span className="text-[13px] text-ink-soft">
                        {album.heardCount === album.trackCount ? "All heard" : `${album.heardCount} of ${album.trackCount} heard`}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  );
}
