// /album/42 — an album page. Always reads from OUR database, never Deezer.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LibrarySidebar } from "@/components/library/library-sidebar";
import { MyAlbumsButton } from "@/components/library/my-albums-button";
import { ListeningProgress, ListeningProvider } from "@/components/listening/listening";
import { AlbumCover } from "@/components/music/album-cover";
import { Tracklist } from "@/components/music/tracklist";
import { AlbumRating } from "@/components/ratings/rating-controls";
import { formatRecordType, formatTotalLength, plural, releaseYear } from "@/lib/format";
import { getAlbum } from "@/server/music/albums";
import { getMyAlbumStatus } from "@/server/ratings/queries";

export async function generateMetadata({ params }: PageProps<"/album/[id]">): Promise<Metadata> {
  const album = await loadAlbum((await params).id);
  return { title: album ? `${album.title} by ${album.artist.name} · Setlist` : "Album not found · Setlist" };
}

export default function AlbumPage({ params }: PageProps<"/album/[id]">) {
  return (
    <main className="flex w-full flex-1 flex-col">
      {/* The album id comes from the address, so the content waits in Suspense.
          After the first visit, getAlbum() is cached, so this is near-instant. */}
      <Suspense fallback={<p className="p-6 text-ink-soft">Loading album…</p>}>
        <AlbumContent params={params} />
      </Suspense>
    </main>
  );
}

async function AlbumContent({ params }: Pick<PageProps<"/album/[id]">, "params">) {
  const album = await loadAlbum((await params).id);
  if (!album) notFound();

  // Your ratings and whether it's in My Albums are personal, so they're looked
  // up fresh on every visit (the album itself comes from the cache). Not awaited
  // here: the page shows straight away and your parts fill in when they arrive.
  const myStatus = getMyAlbumStatus(album.id);

  const totalSeconds = album.tracks.reduce((sum, t) => sum + t.durationSeconds, 0);
  const details = [
    releaseYear(album.releaseDate),
    plural(album.tracks.length, "song"),
    formatTotalLength(totalSeconds),
  ].filter(Boolean);

  return (
    <div className="flex flex-1 gap-2 lg:p-2">
      <Suspense fallback={null}>
        <LibrarySidebar currentAlbumId={album.id} />
      </Suspense>

      {/* Shares "which songs are heard" between the progress bar and each song's check. */}
      <ListeningProvider>
        <article className="flex min-w-0 flex-1 flex-col lg:overflow-hidden lg:rounded-lg">
          {/* The header fades from the brand's violet into the dark panel. */}
          <header className="flex flex-col gap-6 bg-linear-to-b from-[#4b3a8a] to-[#2b2154] px-4 pt-10 pb-6 sm:flex-row sm:items-end sm:px-6 sm:pt-14">
            <div className="w-48 shrink-0 self-center sm:w-56 sm:self-auto">
              <AlbumCover src={album.coverUrl} title={album.title} size={500} eager />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <span className="text-sm font-semibold">{formatRecordType(album.recordType)}</span>
              <h1 className="text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-6xl xl:text-7xl">{album.title}</h1>
              <p className="mt-2 text-sm text-ink/85">
                <span className="font-bold text-ink">{album.artist.name}</span>
                {details.map((detail) => ` · ${detail}`)}
              </p>
            </div>
          </header>

          <div className="flex flex-col gap-6 bg-linear-to-b from-[#2b2154]/40 to-surface to-[220px] px-4 py-6 sm:px-6">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <Suspense fallback={<div className="h-14" />}>
                <AlbumRating ratings={myStatus} albumId={album.id} albumTitle={album.title} />
              </Suspense>
              <div className="w-full max-w-sm sm:w-64">
                <Suspense fallback={null}>
                  <ListeningProgress status={myStatus} trackIds={album.tracks.map((t) => t.id)} />
                </Suspense>
              </div>
              <Suspense fallback={null}>
                <MyAlbumsButton status={myStatus} albumId={album.id} />
              </Suspense>
            </div>

            <Tracklist tracks={album.tracks} albumArtist={album.artist.name} ratings={myStatus} />

            <div className="flex flex-col gap-1 text-xs text-ink-soft">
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

// Turns the id from the address into a number and loads the album.
// Anything that isn't a plain positive number simply isn't an album.
async function loadAlbum(rawId: string) {
  if (!/^\d{1,9}$/.test(rawId)) return null;
  return getAlbum(Number(rawId));
}
