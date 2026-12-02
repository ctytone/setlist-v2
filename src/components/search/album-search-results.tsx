// The grid of albums for a search. Runs on the server: it asks Deezer (through
// our cached search) and sends back finished HTML.
import Link from "next/link";

import { AlbumCover } from "@/components/music/album-cover";
import { formatRecordType, plural } from "@/lib/format";
import { DeezerError } from "@/server/deezer";
import { searchAlbums } from "@/server/music/search";

export async function AlbumSearchResults({ query }: { query: string }) {
  let results;
  try {
    results = await searchAlbums(query);
  } catch (error) {
    if (error instanceof DeezerError) {
      console.error(error);
      return <p className="text-danger">Search isn&apos;t working right now. Try again in a moment.</p>;
    }
    throw error;
  }

  if (results.length === 0) {
    return <p className="text-ink-soft">No albums found for &ldquo;{query}&rdquo;. Try the artist&apos;s name or fewer words.</p>;
  }

  return (
    <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
      {results.map((album, index) => (
        <li key={album.deezerId}>
          {/* Opening a result saves the album to our database (first time only),
              so prefetching is off: just showing results must not save anything.
              Each result is a raised tile that presses in when clicked. */}
          <Link
            href={`/album/deezer/${album.deezerId}`}
            prefetch={false}
            className="neu-key flex h-full flex-col gap-3 rounded-[22px] p-3"
          >
            {/* The first row is visible straight away, so load those covers first. */}
            <AlbumCover src={album.coverUrl} title={album.title} size={250} eager={index < 4} />
            <div className="flex flex-col gap-0.5 px-1 pb-1 text-sm">
              <p className="line-clamp-2 font-semibold">{album.title}</p>
              <p className="truncate text-ink-soft">{album.artistName}</p>
              <p className="text-xs text-ink-soft">
                {formatRecordType(album.recordType)}, {plural(album.trackCount, "song")}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
