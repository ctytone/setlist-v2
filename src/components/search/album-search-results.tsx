// The grid of albums for a search. Runs on the server: it asks Deezer (through
// our cached search) and sends back finished HTML.
import Link from "next/link";
import { Suspense } from "react";

import { ListenlistButton } from "@/components/library/listenlist-button";
import { AlbumCover } from "@/components/music/album-cover";
import { formatRecordType, plural } from "@/lib/format";
import { DeezerError } from "@/server/deezer";
import { getMyLists } from "@/server/library/queries";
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

  // Not awaited: the results show straight away and the Listenlist buttons fill in.
  const myLists = getMyLists(results.map((album) => album.deezerId));

  return (
    <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
      {results.map((album, index) => (
        <li key={album.deezerId} className="flex flex-col gap-2">
          {/* Opening a result saves the album to our database (first time only),
              so prefetching is off: just showing results must not save anything.
              Each result is a raised tile that presses in when clicked. */}
          <Link
            href={`/album/deezer/${album.deezerId}`}
            prefetch={false}
            className="neu-key flex flex-1 flex-col gap-3 rounded-lg p-3"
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
          <Suspense fallback={<div className="h-10" />}>
            <ResultListButton myLists={myLists} deezerId={album.deezerId} title={album.title} />
          </Suspense>
        </li>
      ))}
    </ul>
  );
}

async function ResultListButton({ myLists, deezerId, title }: { myLists: ReturnType<typeof getMyLists>; deezerId: number; title: string }) {
  const lists = await myLists;
  if (!lists) return null; // signed out
  if (lists.myAlbums.has(deezerId)) return <p className="py-2 text-center font-bold text-ink-soft">✓ In My Albums</p>;
  return <ListenlistButton deezerId={deezerId} title={title} onListenlist={lists.listenlist.has(deezerId)} />;
}
