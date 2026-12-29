// The numbered list of songs on an album page, with
// your star rating on each song and a "heard" check on its number, or with
// someone else's stars (`theirs`), which can't be changed. Albums
// with more than one disc get a "Disc 1", "Disc 2", ... heading per disc.
import { HeardToggle, TrackNumber } from "@/components/listening/listening";
import { TrackRating } from "@/components/ratings/rating-controls";
import { Stars } from "@/components/ratings/stars";
import { formatTrackLength } from "@/lib/format";
import { describeRating } from "@/lib/rating";
import type { Album } from "@/server/music/albums";
import type { MyAlbumStatus } from "@/server/ratings/queries";

type Track = Album["tracks"][number];

export function Tracklist({
  tracks,
  albumArtist,
  ratings,
  theirs,
}: {
  tracks: Track[];
  albumArtist: string;
} & (
  | { ratings: Promise<MyAlbumStatus>; theirs?: undefined } // your ratings, for the stars on each row
  | { theirs: { name: string; ratings: Record<number, number> }; ratings?: undefined } // someone else's: track id → 1–10
)) {
  const discs = groupByDisc(tracks);
  const showDiscHeadings = discs.length > 1;

  return (
    <div className="flex flex-col gap-6">
      {/* Column titles, like a music app's song table. Hidden on phones, where rows are tight. */}
      <div aria-hidden="true" className="-mb-4 hidden items-center gap-3 border-b border-raised px-3 pb-2 text-ink-soft sm:flex">
        <span className="w-10 text-center">#</span>
        <span className="flex-1">Title</span>
        <span className="w-[140px] truncate">{theirs ? `${theirs.name}’s rating` : "Your rating"}</span>
        <span className="w-12 text-right">Time</span>
      </div>
      {discs.map(([disc, discTracks]) => (
        <section key={disc}>
          {showDiscHeadings && (
            <h3 className="mb-2 px-3 pt-2 font-bold">Disc {disc}</h3>
          )}
          <ol className="flex flex-col">
            {discTracks.map((track) => (
              <li key={track.id} className="flex items-center gap-3 rounded-md px-1 py-3 hover:bg-raised sm:px-3">
                {/* The track number sits in a small round dimple; on your own page, click it to mark the song heard. */}
                {theirs ? (
                  <TrackNumber number={track.trackPosition} />
                ) : (
                  <HeardToggle status={ratings} trackId={track.id} trackTitle={track.title} number={track.trackPosition} />
                )}
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-lg leading-snug">
                    {track.title}
                    {track.explicit && (
                      <span
                        title="Explicit"
                        className="neu-inset ml-2 rounded-md px-1.5 py-0.5 align-middle text-[10px] text-ink-soft"
                      >
                        E
                      </span>
                    )}
                  </p>
                  {/* Only show the track's artist when it differs (features, compilations). */}
                  {track.artistName !== albumArtist && (
                    <p className="truncate text-ink-soft">{track.artistName}</p>
                  )}
                </div>
                {theirs ? (
                  <TheirRating rating={theirs.ratings[track.id]} />
                ) : (
                  <TrackRating ratings={ratings} trackId={track.id} trackTitle={track.title} />
                )}
                {/* Hidden on phones to leave the title room next to the stars. */}
                <span className="hidden w-12 shrink-0 text-right text-ink-soft sm:inline">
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

/** Someone else's stars for one song: just a picture, nothing to click. */
function TheirRating({ rating }: { rating?: number }) {
  if (!rating) return <span className="w-[140px] shrink-0 text-sm text-ink-soft">Not rated</span>;
  return (
    <span className="shrink-0">
      <Stars value={rating} size="md" />
      <span className="sr-only">{describeRating(rating)}</span>
    </span>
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
