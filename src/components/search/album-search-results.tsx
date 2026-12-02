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
      return <p className="text-red-600 dark:text-red-400">Search isn&apos;t working right now. Please try again in a moment.</p>;
    }
    throw error;
  }

  if (results.length === 0) {
    return <p className="text-zinc-500">No albums found for &ldquo;{query}&rdquo;.</p>;
  }

  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4">
      {results.map((album) => (
        <li key={album.deezerId}>
          {/* Opening a result saves the album to our database (first time only),
              so prefetching is off: just showing results must not save anything. */}
          <Link href={`/album/deezer/${album.deezerId}`} prefetch={false} className="group flex flex-col gap-2">
            <AlbumCover src={album.coverUrl} title={album.title} size={250} />
            <div className="text-sm">
              <p className="line-clamp-2 font-medium group-hover:underline">{album.title}</p>
              <p className="truncate text-zinc-500">{album.artistName}</p>
              <p className="text-xs text-zinc-400">
                {formatRecordType(album.recordType)} · {plural(album.trackCount, "song")}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
