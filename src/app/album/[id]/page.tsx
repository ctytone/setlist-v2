// /album/42 — an album page. Always reads from OUR database, never Deezer.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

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
    <main className="mx-auto flex w-full max-w-4xl flex-col p-6 pt-10">
      {/* The album id comes from the address, so the content waits in Suspense.
          After the first visit, getAlbum() is cached, so this is near-instant. */}
      <Suspense fallback={<p className="text-ink-soft">Loading album…</p>}>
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
    formatRecordType(album.recordType),
    releaseYear(album.releaseDate),
    plural(album.tracks.length, "song"),
    formatTotalLength(totalSeconds),
  ].filter(Boolean);

  return (
    // Shares "which songs are heard" between the progress bar and each song's check.
    <ListeningProvider>
      <article className="flex flex-col gap-8">
        <header className="flex flex-col gap-6 sm:flex-row sm:items-end">
          <div className="w-56 shrink-0 sm:w-64">
            <AlbumCover src={album.coverUrl} title={album.title} size={500} eager />
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
              {album.title}
            </h1>
            <p className="text-lg font-medium">{album.artist.name}</p>
            {/* Small raised chips: type, year, number of songs, total length. */}
            <ul className="flex flex-wrap gap-2 text-xs font-medium">
              {details.map((detail) => (
                <li key={detail} className="neu-raised-sm rounded-full px-3 py-1">
                  {detail}
                </li>
              ))}
            </ul>
            {album.genres.length > 0 && <p className="text-sm text-ink-soft">{album.genres.join(", ")}</p>}
            {album.label && <p className="text-sm text-ink-soft">Released by {album.label}</p>}
            <div className="mt-2 flex flex-col gap-4">
              <Suspense fallback={<div className="h-14" />}>
                <AlbumRating ratings={myStatus} albumId={album.id} albumTitle={album.title} />
              </Suspense>
              <Suspense fallback={null}>
                <ListeningProgress status={myStatus} trackIds={album.tracks.map((t) => t.id)} />
              </Suspense>
              <Suspense fallback={null}>
                <MyAlbumsButton status={myStatus} albumId={album.id} />
              </Suspense>
            </div>
          </div>
        </header>

        <Tracklist tracks={album.tracks} albumArtist={album.artist.name} ratings={myStatus} />

        <p className="text-xs text-ink-soft">
          Album data from{" "}
          <a href={`https://www.deezer.com/album/${album.deezerId}`} className="underline underline-offset-2" target="_blank" rel="noreferrer">
            Deezer
          </a>
        </p>
      </article>
    </ListeningProvider>
  );
}

// Turns the id from the address into a number and loads the album.
// Anything that isn't a plain positive number simply isn't an album.
async function loadAlbum(rawId: string) {
  if (!/^\d{1,9}$/.test(rawId)) return null;
  return getAlbum(Number(rawId));
}
