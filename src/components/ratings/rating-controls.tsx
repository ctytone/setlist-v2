"use client"; // runs in the browser: shows your stars and saves changes

import Link from "next/link";
import { use, useRef, useState } from "react";

import { useShowHeard } from "@/components/listening/listening";
import { describeRating, toStars } from "@/lib/rating";
import { rateAlbum, rateTrack } from "@/server/ratings/actions";
import type { MyAlbumStatus } from "@/server/ratings/queries";

import { StarRating } from "./star-rating";

// The album page loads "my ratings" once and hands the same pending result
// (a promise) to every star control on the page. `use()` waits for it, so each
// control shows its fallback (see album page) until the ratings arrive.

/** Your rating for the whole album, shown big under the title. */
export function AlbumRating({ ratings, albumId, albumTitle }: { ratings: Promise<MyAlbumStatus>; albumId: number; albumTitle: string }) {
  const mine = use(ratings);
  const { value, change, error } = useSavedRating(mine.album, (rating) => rateAlbum(albumId, rating));

  if (!mine.signedIn) {
    return (
      <p className="text-sm text-ink-soft">
        <Link href="/sign-in" className="font-medium text-ink underline underline-offset-2">
          Sign in
        </Link>{" "}
        to rate this album.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-3">
        <StarRating value={value} onChange={change} label={`Your rating for ${albumTitle}`} size="lg" />
        <span className="w-8 text-lg font-semibold tabular-nums" aria-hidden="true">
          {value ? toStars(value) : ""}
        </span>
      </div>
      <p role="status" className={`text-xs ${error ? "text-danger" : "text-ink-soft"}`}>
        {error ?? (value ? `You gave this ${describeRating(value)}.` : "Click a star to rate. Half stars work too.")}
      </p>
    </div>
  );
}

/** Your rating for one song, at the end of its row in the track list. */
export function TrackRating({ ratings, trackId, trackTitle }: { ratings: Promise<MyAlbumStatus>; trackId: number; trackTitle: string }) {
  const mine = use(ratings);
  const showHeard = useShowHeard();
  const { value, change, error } = useSavedRating(mine.tracks[trackId] ?? null, async (rating) => {
    const result = await rateTrack(trackId, rating);
    // Rating a song marks it heard. The server already saved that; this updates the screen.
    if (result.ok && rating !== null) showHeard?.(trackId);
    return result;
  });

  if (!mine.signedIn) return null;

  return (
    <span className="flex items-center" title={error ?? undefined}>
      <StarRating value={value} onChange={change} label={`Your rating for ${trackTitle}`} />
      {error && <span className="sr-only" role="status">{error}</span>}
    </span>
  );
}

// Shows a change straight away, then saves it a moment later. Waiting a
// moment means pressing an arrow key five times saves once, not five times.
// If saving fails, the stars go back to the last saved rating.
//
// Each change gets a number (1, 2, 3...). When a save finishes, it only
// touches the screen if no newer change has happened since. Otherwise an old,
// slow save that failed could wipe out the rating you picked after it.
function useSavedRating(initial: number | null, save: (rating: number | null) => Promise<{ ok: boolean; error?: string }>) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const saved = useRef(initial); // what the database holds, as far as we know
  const latest = useRef(0); // number of the newest change
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function change(next: number | null) {
    const changeNumber = ++latest.current;
    setValue(next);
    setError(null);
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const result = await save(next);
      // Next.js runs one Server Action at a time, in order, so a successful
      // save really is the database's latest value, even if it's an old one.
      if (result.ok) saved.current = next;
      // A newer change happened meanwhile: leave the screen alone, its own
      // save will report back.
      if (changeNumber !== latest.current) return;
      if (!result.ok) {
        setValue(saved.current);
        setError(result.error ?? "Couldn't save your rating. Try again.");
      }
    }, 400);
  }

  return { value, change, error };
}
