// The numbered list of songs on an album page. Albums with more than one
// disc get a "Disc 1", "Disc 2", ... heading above each disc's songs.
import { formatTrackLength } from "@/lib/format";
import type { Album } from "@/server/music/albums";

type Track = Album["tracks"][number];

export function Tracklist({ tracks, albumArtist }: { tracks: Track[]; albumArtist: string }) {
  const discs = groupByDisc(tracks);
  const showDiscHeadings = discs.length > 1;

  return (
    <div className="flex flex-col gap-6">
      {discs.map(([disc, discTracks]) => (
        <section key={disc}>
          {showDiscHeadings && <h3 className="mb-2 text-sm font-semibold text-zinc-500">Disc {disc}</h3>}
          <ol className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {discTracks.map((track) => (
              <li key={track.id} className="flex items-baseline gap-3 py-2">
                <span className="w-6 shrink-0 text-right text-sm text-zinc-400 tabular-nums">
                  {track.trackPosition}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate">
                    {track.title}
                    {track.explicit && (
                      <span className="ml-2 rounded bg-zinc-200 px-1 text-[10px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                        E
                      </span>
                    )}
                  </p>
                  {/* Only show the track's artist when it differs (features, compilations). */}
                  {track.artistName !== albumArtist && (
                    <p className="truncate text-sm text-zinc-500">{track.artistName}</p>
                  )}
                </div>
                <span className="shrink-0 text-sm text-zinc-400 tabular-nums">
                  {formatTrackLength(track.durationSeconds)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function groupByDisc(tracks: Track[]): [number, Track[]][] {
  const discs = new Map<number, Track[]>();
  for (const track of tracks) {
    const list = discs.get(track.diskNumber) ?? [];
    list.push(track);
    discs.set(track.diskNumber, list);
  }
  return [...discs.entries()];
}
