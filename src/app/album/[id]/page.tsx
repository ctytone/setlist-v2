// /album/42 — an album page. Always reads from OUR database, never Deezer.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AlbumCover } from "@/components/music/album-cover";
import { Tracklist } from "@/components/music/tracklist";
import { formatRecordType, formatTotalLength, plural, releaseYear } from "@/lib/format";
import { getAlbum } from "@/server/music/albums";

export async function generateMetadata({ params }: PageProps<"/album/[id]">): Promise<Metadata> {
  const album = await loadAlbum((await params).id);
  return { title: album ? `${album.title} by ${album.artist.name} · Setlist` : "Album not found · Setlist" };
}

export default function AlbumPage({ params }: PageProps<"/album/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col p-6">
      {/* The album id comes from the address, so the content waits in Suspense.
          After the first visit, getAlbum() is cached, so this is near-instant. */}
      <Suspense fallback={<p className="text-zinc-500">Loading album…</p>}>
        <AlbumContent params={params} />
      </Suspense>
    </main>
  );
}

async function AlbumContent({ params }: Pick<PageProps<"/album/[id]">, "params">) {
  const album = await loadAlbum((await params).id);
  if (!album) notFound();

  const totalSeconds = album.tracks.reduce((sum, t) => sum + t.durationSeconds, 0);
  const details = [
    formatRecordType(album.recordType),
    releaseYear(album.releaseDate),
    plural(album.tracks.length, "song"),
    formatTotalLength(totalSeconds),
  ].filter(Boolean);

  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-end">
        <div className="w-48 shrink-0 sm:w-56">
          <AlbumCover src={album.coverUrl} title={album.title} size={500} />
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">{album.title}</h1>
          <p className="text-lg">{album.artist.name}</p>
          <p className="text-sm text-zinc-500">{details.join(" · ")}</p>
          {(album.genres.length > 0 || album.label) && (
            <p className="text-sm text-zinc-500">
              {[album.genres.join(", "), album.label].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </header>

      <Tracklist tracks={album.tracks} albumArtist={album.artist.name} />

      <p className="text-xs text-zinc-400">
        Album data from{" "}
        <a href={`https://www.deezer.com/album/${album.deezerId}`} className="underline" target="_blank" rel="noreferrer">
          Deezer
        </a>
      </p>
    </article>
  );
}

// Turns the id from the address into a number and loads the album.
// Anything that isn't a plain positive number simply isn't an album.
async function loadAlbum(rawId: string) {
  if (!/^\d{1,9}$/.test(rawId)) return null;
  return getAlbum(Number(rawId));
}
