"use client"; // runs in the browser: shows your stars and saves changes

import Link from "next/link";
import { use, useRef, useState } from "react";

import { useShowRating, useSongRatings } from "@/components/listening/listening";
import { plural } from "@/lib/format";
import { describeRating, toStars } from "@/lib/rating";
import { rateAlbum, rateTrack } from "@/server/ratings/actions";
import type { MyAlbumStatus } from "@/server/ratings/queries";

import { StarRating } from "./star-rating";
import { Stars } from "./stars";

// The album page loads "my ratings" once and hands the same pending result
// (a promise) to every star control on the page. `use()` waits for it, so each
// control shows its fallback (see album page) until the ratings arrive.

/** Your rating for the whole album, shown big under the title. The switch shows the average of your song ratings instead. */
export function AlbumRating({ ratings, albumId, albumTitle }: { ratings: Promise<MyAlbumStatus>; albumId: number; albumTitle: string }) {
  const mine = use(ratings);
  const { value, change, error } = useSavedRating(mine.album, (rating) => rateAlbum(albumId, rating));
  const songRatings = useSongRatings(mine);
  const [showAverage, setShowAverage] = useState(false);

  if (!mine.signedIn) {
    return (
      <p className="text-ink-soft">
        <Link href="/sign-in" className="text-ink underline underline-offset-2">
          Sign in
        </Link>{" "}
        to rate this album.
      </p>
    );
  }

  const average = songRatings.length > 0 ? songRatings.reduce((sum, rating) => sum + rating, 0) / songRatings.length : null;
  const averageStars = average === null ? null : Number(toStars(average).toFixed(2)); // 3.6666 → 3.67
  const shownStars = showAverage ? averageStars : value && toStars(value);

  let message = value ? `You gave this ${describeRating(value)}.` : "Click a star to rate. Half stars work too.";
  if (showAverage) {
    message = averageStars === null ? "Rate some songs to see their average." : `${averageStars} stars across ${plural(songRatings.length, "rated song")}.`;
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        {showAverage ? (
          <Stars value={average ?? 0} size="lg" />
        ) : (
          <StarRating value={value} onChange={change} label={`Your rating for ${albumTitle}`} size="lg" />
        )}
        <span className="w-10 text-lg" aria-hidden="true">
          {shownStars}
        </span>
        <div role="group" aria-label="Which rating to show" className="neu-inset flex rounded-full p-1">
          {/* Placeholder names until Chris picks the wording. */}
          {[
            { label: "Mine", average: false },
            { label: "Songs", average: true },
          ].map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => setShowAverage(option.average)}
              aria-pressed={showAverage === option.average}
              className={`rounded-full px-3 py-1.5 ${showAverage === option.average ? "bg-ink text-page" : "text-ink-soft hover:text-ink"}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <p role="status" className={error ? "text-danger" : "text-ink-soft"}>
        {error ?? message}
      </p>
    </div>
  );
}

/** Your rating for one song, at the end of its row in the track list. */
export function TrackRating({ ratings, trackId, trackTitle }: { ratings: Promise<MyAlbumStatus>; trackId: number; trackTitle: string }) {
  const mine = use(ratings);
  const showRating = useShowRating();
  const { value, change, error } = useSavedRating(mine.tracks[trackId] ?? null, async (rating) => {
    const result = await rateTrack(trackId, rating);
    if (result.ok) showRating?.(trackId, rating);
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
