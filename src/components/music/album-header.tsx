// The top of an album page: cover, title and details, on a glow in the album's own colors.
// The box around it must be "relative isolate", so the glow stays behind the page's content.
import Image from "next/image";

import { formatRecordType, formatTotalLength, plural, releaseYear } from "@/lib/format";
import type { Album } from "@/server/music/albums";

import { AlbumCover } from "./album-cover";

export function AlbumHeader({ album }: { album: Album }) {
  const totalSeconds = album.tracks.reduce((sum, t) => sum + t.durationSeconds, 0);
  const details = [
    releaseYear(album.releaseDate),
    plural(album.tracks.length, "song"),
    formatTotalLength(totalSeconds),
  ].filter(Boolean);

  return (
    <>
      {/* The glow: the cover, blown up and blurred, fading into the dark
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
    </>
  );
}
