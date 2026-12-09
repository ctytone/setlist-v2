// The numbered list of songs on an album page, on one raised panel, with
// your star rating on each song and a "heard" check on its number. Albums
// with more than one disc get a "Disc 1", "Disc 2", ... heading per disc.
import { Suspense } from "react";

import { HeardToggle, TrackNumber } from "@/components/listening/listening";
import { TrackRating } from "@/components/ratings/rating-controls";
import { formatTrackLength } from "@/lib/format";
import type { Album } from "@/server/music/albums";
import type { MyAlbumStatus } from "@/server/ratings/queries";

type Track = Album["tracks"][number];

export function Tracklist({
  tracks,
  albumArtist,
  ratings,
}: {
  tracks: Track[];
  albumArtist: string;
  ratings: Promise<MyAlbumStatus>; // your ratings, for the stars on each row
}) {
  const discs = groupByDisc(tracks);
  const showDiscHeadings = discs.length > 1;

  return (
    <div className="neu-raised flex flex-col gap-6 rounded-[28px] p-3 sm:p-5">
      {discs.map(([disc, discTracks]) => (
        <section key={disc}>
          {showDiscHeadings && (
            <h3 className="mb-2 px-3 pt-2 font-display text-sm font-semibold">Disc {disc}</h3>
          )}
          <ol className="flex flex-col">
            {discTracks.map((track) => (
              <li key={track.id} className="flex items-center gap-3 rounded-2xl px-2 py-2 sm:px-3">
                {/* The track number sits in a small round dimple; click it to mark the song heard. */}
                <Suspense fallback={<TrackNumber number={track.trackPosition} />}>
                  <HeardToggle status={ratings} trackId={track.id} trackTitle={track.title} number={track.trackPosition} />
                </Suspense>
                <div className="min-w-0 flex-1">
                  <p className="truncate">
                    {track.title}
                    {track.explicit && (
                      <span
                        title="Explicit"
                        className="neu-inset ml-2 rounded-md px-1.5 py-0.5 align-middle text-[10px] font-semibold text-ink-soft"
                      >
                        E
                      </span>
                    )}
                  </p>
                  {/* Only show the track's artist when it differs (features, compilations). */}
                  {track.artistName !== albumArtist && (
                    <p className="truncate text-sm text-ink-soft">{track.artistName}</p>
                  )}
                </div>
                <Suspense fallback={<span className="w-[90px] shrink-0" />}>
                  <TrackRating ratings={ratings} trackId={track.id} trackTitle={track.title} />
                </Suspense>
                <span className="w-10 shrink-0 text-right text-sm text-ink-soft tabular-nums">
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
