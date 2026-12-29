"use client"; // runs in the browser: buttons that update the page straight away

import { createContext, use, useContext, useState } from "react";

import { setHeard } from "@/server/listens/actions";
import type { MyAlbumStatus } from "@/server/ratings/queries";

// Listening progress on an album page. The check button on each song and the
// progress bar at the top live far apart on the page but must agree, so they
// share your changes through this "context" (a value every part inside the
// provider can read). What you'd heard before the page loaded comes from the
// same `status` promise the ratings use.

type Changes = {
  changed: Record<number, boolean>; // track id → heard, for changes made on this page
  mark: (trackIds: number[], heard: boolean) => void; // change and save
  rated: Record<number, number | null>; // track id → rating, for songs rated on this page
  showRating: (trackId: number, rating: number | null) => void; // show a song rating that's already saved
};

const ListeningContext = createContext<Changes | null>(null);

/** Wraps an album page so its listening parts can share changes. */
export function ListeningProvider({ children }: { children: React.ReactNode }) {
  const [changed, setChanged] = useState<Record<number, boolean>>({});
  const [rated, setRated] = useState<Record<number, number | null>>({});

  function mark(trackIds: number[], heard: boolean) {
    // Remember what each song was, so a failed save can put it back.
    const before = Object.fromEntries(trackIds.map((id) => [id, changed[id]]));
    setChanged((current) => ({ ...current, ...Object.fromEntries(trackIds.map((id) => [id, heard])) }));
    setHeard(trackIds, heard).then((result) => {
      if (result.ok) return;
      // Saving failed: put the songs back the way they were.
      setChanged((current) => {
        const next = { ...current };
        for (const id of trackIds) {
          if (before[id] === undefined) delete next[id];
          else next[id] = before[id];
        }
        return next;
      });
    });
  }

  function showRating(trackId: number, rating: number | null) {
    setRated((current) => ({ ...current, [trackId]: rating }));
    // Rating a song marks it heard (the server does the same).
    if (rating !== null) setChanged((current) => ({ ...current, [trackId]: true }));
  }

  return <ListeningContext value={{ changed, mark, rated, showRating }}>{children}</ListeningContext>;
}

function useListening(status: Promise<MyAlbumStatus>) {
  const mine = use(status);
  const context = useContext(ListeningContext);
  if (!context) throw new Error("Listening parts must be inside <ListeningProvider>");
  const saved = new Set(mine.heard);
  const isHeard = (trackId: number) => context.changed[trackId] ?? saved.has(trackId);
  return { signedIn: mine.signedIn, isHeard, mark: context.mark };
}

/** Lets TrackRating share a rating once it's saved: the song shows as heard and counts in the album's average. */
export function useShowRating() {
  return useContext(ListeningContext)?.showRating;
}

/** Your song ratings on this album (1–10), including ones changed since the page loaded. */
export function useSongRatings(mine: MyAlbumStatus): number[] {
  const rated = useContext(ListeningContext)?.rated;
  return Object.values({ ...mine.tracks, ...rated }).filter((rating) => rating !== null);
}

/** The round dimple at the start of a song's row: the track number, or a check once heard. Click to switch. */
export function HeardToggle({
  status,
  trackId,
  trackTitle,
  number,
}: {
  status: Promise<MyAlbumStatus>;
  trackId: number;
  trackTitle: string;
  number: number;
}) {
  const { signedIn, isHeard, mark } = useListening(status);
  if (!signedIn) return <TrackNumber number={number} />;
  const heard = isHeard(trackId);
  return (
    <button
      type="button"
      onClick={() => mark([trackId], !heard)}
      aria-pressed={heard}
      aria-label={`Heard ${trackTitle}`}
      title={heard ? "Heard. Click to unmark" : "Mark as heard"}
      className={`group grid size-10 shrink-0 place-items-center rounded-full text-sm ${heard ? "bg-ink text-page hover:bg-ink/85" : "neu-inset text-ink-soft"}`}
    >
      {heard ? (
        <CheckIcon />
      ) : (
        <>
          {/* Shows the number, and a faint check on hover to hint that it's clickable. */}
          <span className="group-hover:hidden">{number}</span>
          <span className="hidden opacity-60 group-hover:block">
            <CheckIcon />
          </span>
        </>
      )}
    </button>
  );
}

/** The plain number dimple: for signed-out visitors, and on someone else's ratings. */
export function TrackNumber({ number }: { number: number }) {
  return (
    <span className="neu-inset grid size-10 shrink-0 place-items-center rounded-full text-sm text-ink-soft">{number}</span>
  );
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/** "7 of 12 songs heard" with a bar, under the album title. */
export function ListeningProgress({ status, trackIds }: { status: Promise<MyAlbumStatus>; trackIds: number[] }) {
  const { signedIn, isHeard, mark } = useListening(status);
  if (!signedIn || trackIds.length === 0) return null;
  const heardCount = trackIds.filter(isHeard).length;
  const allHeard = heardCount === trackIds.length;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-ink-soft">
          <span className="text-ink">{heardCount}</span> of {trackIds.length} songs heard
        </span>
        <button
          type="button"
          onClick={() => mark(trackIds, !allHeard)}
          className="text-ink-soft underline underline-offset-2 hover:text-ink"
        >
          {allHeard ? "Clear all" : "Mark all heard"}
        </button>
      </div>
      <div
        role="progressbar"
        aria-label="Listening progress"
        aria-valuemin={0}
        aria-valuemax={trackIds.length}
        aria-valuenow={heardCount}
        className="neu-inset h-2.5 w-full overflow-hidden rounded-full"
      >
        <div className="h-full rounded-full bg-ink transition-[width]" style={{ width: `${(heardCount / trackIds.length) * 100}%` }} />
      </div>
    </div>
  );
}
