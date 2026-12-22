// /album/42 — an album page. Always reads from OUR database, never Deezer.
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LibrarySidebar } from "@/components/library/library-sidebar";
import { ListenlistButton } from "@/components/library/listenlist-button";
import { MyAlbumsButton } from "@/components/library/my-albums-button";
import { ListeningProgress, ListeningProvider } from "@/components/listening/listening";
import { AlbumCover } from "@/components/music/album-cover";
import { Tracklist } from "@/components/music/tracklist";
import { AlbumRating } from "@/components/ratings/rating-controls";
import { formatRecordType, formatTotalLength, plural, releaseYear } from "@/lib/format";
import { getAlbum } from "@/server/music/albums";
import { getMyAlbumStatus, type MyAlbumStatus } from "@/server/ratings/queries";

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
        <article className="relative isolate flex min-w-0 flex-1 flex-col font-bold lg:overflow-hidden lg:rounded-lg">
          {/* A glow in the album's own colors: the cover, blown up and blurred, fading into the dark
              panel. It's darkened so white text stays readable even over a white cover. */}
          <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[720px] overflow-hidden">
            <Image src={album.coverThumbUrl} alt="" width={250} height={250} loading="eager" className="size-full scale-125 object-cover blur-3xl brightness-50 saturate-150" />
            <div className="absolute inset-0 bg-linear-to-b from-transparent to-surface" />
          </div>
          <header className="flex flex-col gap-6 px-4 pt-10 pb-6 sm:flex-row sm:items-end sm:px-6 sm:pt-14">
            <div className="w-60 shrink-0 self-center sm:self-auto">
              <AlbumCover src={album.coverUrl} title={album.title} size={500} eager />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <span>{formatRecordType(album.recordType)}</span>
              <div className="flex items-center gap-3 sm:gap-4">
                <h1 className="min-w-0 text-4xl leading-none font-extrabold tracking-tight text-balance wrap-break-word sm:text-6xl xl:text-7xl">{album.title}</h1>
                {/* Straight to Spotify once we know the address; until then our route finds it.
                    A plain <a>, because a <Link> could load that route before anyone clicks. */}
                <a
                  href={album.spotifyUrl ?? `/album/${album.id}/spotify`}
                  target="_blank"
                  rel="noreferrer nofollow"
                  aria-label={`Open ${album.title} in Spotify`}
                  title="Open in Spotify"
                  className="shrink-0 rounded-full p-1 hover:scale-105"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-9 sm:size-11">
                    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                  </svg>
                </a>
              </div>
              <p className="mt-2 text-ink/85">
                <span className="text-ink">{album.artist.name}</span>
                {details.map((detail) => ` · ${detail}`)}
              </p>
            </div>
          </header>

          <div className="flex flex-col gap-6 px-4 py-6 sm:px-6">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <Suspense fallback={<div className="h-14" />}>
                <AlbumRating ratings={myStatus} albumId={album.id} albumTitle={album.title} />
              </Suspense>
              <div className="w-full">
                <Suspense fallback={null}>
                  <ListeningProgress status={myStatus} trackIds={album.tracks.map((t) => t.id)} />
                </Suspense>
              </div>
              <Suspense fallback={null}>
                <MyAlbumsButton status={myStatus} albumId={album.id} />
              </Suspense>
              <Suspense fallback={null}>
                <AlbumListenlistButton status={myStatus} deezerId={album.deezerId} title={album.title} />
              </Suspense>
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

// Only for albums that aren't in My Albums yet.
async function AlbumListenlistButton({ status, deezerId, title }: { status: Promise<MyAlbumStatus>; deezerId: number; title: string }) {
  const mine = await status;
  if (!mine.signedIn || mine.inMyAlbums) return null;
  return <ListenlistButton deezerId={deezerId} title={title} onListenlist={mine.onListenlist} />;
}

// Turns the id from the address into a number and loads the album.
// Anything that isn't a plain positive number simply isn't an album.
async function loadAlbum(rawId: string) {
  if (!/^\d{1,9}$/.test(rawId)) return null;
  return getAlbum(Number(rawId));
}
