// /album/42 — an album page. Always reads from OUR database, never Deezer.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AlbumSkeleton } from "@/components/layout/skeletons";
import { LibrarySidebar } from "@/components/library/library-sidebar";
import { ListeningProgress, ListeningProvider } from "@/components/listening/listening";
import { AlbumActions } from "@/components/music/album-actions";
import { AlbumHeader } from "@/components/music/album-header";
import { Tracklist } from "@/components/music/tracklist";
import { AlbumRating } from "@/components/ratings/rating-controls";
import { getAlbumFromAddress } from "@/server/music/albums";
import { getMyAlbumStatus } from "@/server/ratings/queries";

export async function generateMetadata({ params }: PageProps<"/album/[id]">): Promise<Metadata> {
  const album = await getAlbumFromAddress((await params).id);
  return { title: album ? `${album.title} by ${album.artist.name} · Setlist` : "Album not found · Setlist" };
}

export default function AlbumPage({ params }: PageProps<"/album/[id]">) {
  return (
    <main className="flex w-full flex-1 flex-col">
      {/* The album id comes from the address, so the content waits in Suspense.
          After the first visit, getAlbum() is cached, so this is near-instant. */}
      <Suspense fallback={<AlbumSkeleton sidebar />}>
        <AlbumContent params={params} />
      </Suspense>
    </main>
  );
}

async function AlbumContent({ params }: Pick<PageProps<"/album/[id]">, "params">) {
  const album = await getAlbumFromAddress((await params).id);
  if (!album) notFound();

  // Your ratings and whether it's in My Albums are personal, so they're looked
  // up fresh on every visit (the album itself comes from the cache). The parts below
  // wait for this, and have no <Suspense> of their own, so the whole page appears at once.
  const myStatus = getMyAlbumStatus(album.id);

  return (
    <div className="flex flex-1 gap-2 lg:p-2">
      <LibrarySidebar currentAlbumId={album.id} />

      {/* Shares "which songs are heard" between the progress bar and each song's check. */}
      <ListeningProvider>
        <article className="relative isolate flex min-w-0 flex-1 flex-col font-bold lg:overflow-hidden lg:rounded-lg">
          <AlbumHeader album={album} />

          <div className="flex flex-col gap-6 px-4 py-6 sm:px-6">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <AlbumActions album={album} status={myStatus} />
              <AlbumRating ratings={myStatus} albumId={album.id} albumTitle={album.title} />
              <div className="w-full">
                <ListeningProgress status={myStatus} trackIds={album.tracks.map((t) => t.id)} />
              </div>
            </div>

            <Tracklist tracks={album.tracks} albumArtist={album.artist.name} ratings={myStatus} />

            <div className="flex flex-col gap-1 text-ink-soft">
              {album.genres.length > 0 && <p>{album.genres.join(", ")}</p>}
              {album.label && <p>Released by {album.label}</p>}
              <p>
                Album data from{" "}
                <a href={`https://www.deezer.com/album/${album.deezerId}`} className="underline underline-offset-2" target="_blank" rel="noreferrer">
                  Deezer
                </a>
              </p>
            </div>
          </div>
        </article>
      </ListeningProvider>
    </div>
  );
}
