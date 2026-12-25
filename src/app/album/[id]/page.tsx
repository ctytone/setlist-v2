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
import { SpotifyButton } from "@/components/music/spotify-button";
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
      <Suspense fallback={<p className="page-loading p-6">Loading album…</p>}>
        <AlbumContent params={params} />
      </Suspense>
    </main>
  );
}

async function AlbumContent({ params }: Pick<PageProps<"/album/[id]">, "params">) {
  const album = await loadAlbum((await params).id);
  if (!album) notFound();

  // Your ratings and whether it's in My Albums are personal, so they're looked
  // up fresh on every visit (the album itself comes from the cache). The parts below
  // wait for this, and have no <Suspense> of their own, so the whole page appears at once.
  const myStatus = getMyAlbumStatus(album.id);

  const totalSeconds = album.tracks.reduce((sum, t) => sum + t.durationSeconds, 0);
  const details = [
    releaseYear(album.releaseDate),
    plural(album.tracks.length, "song"),
    formatTotalLength(totalSeconds),
  ].filter(Boolean);

  return (
    <div className="flex flex-1 gap-2 lg:p-2">
      <LibrarySidebar currentAlbumId={album.id} />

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
              <h1 className="min-w-0 text-4xl leading-none font-extrabold tracking-tight text-balance wrap-break-word sm:text-6xl xl:text-7xl">{album.title}</h1>
              <p className="mt-2 text-ink/85">
                <span className="text-ink">{album.artist.name}</span>
                {details.map((detail) => ` · ${detail}`)}
              </p>
            </div>
          </header>

          <div className="flex flex-col gap-6 px-4 py-6 sm:px-6">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              {/* Same-size buttons, centered on the page: Spotify and My Albums side by side, Listenlist below. */}
              <div className="w-full">
                <div className="mx-auto flex max-w-92 flex-wrap justify-center gap-2 text-sm/6 *:w-[calc(50%-0.25rem)]">
                  <div className="flex flex-col">
                    <SpotifyButton album={{ id: album.id, title: album.title, artistName: album.artist.name, spotifyUrl: album.spotifyUrl }} />
                  </div>
                  <MyAlbumsButton status={myStatus} albumId={album.id} />
                  <AlbumListenlistButton status={myStatus} deezerId={album.deezerId} title={album.title} />
                </div>
              </div>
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
