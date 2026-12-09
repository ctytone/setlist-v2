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
  show: (trackId: number) => void; // show as heard without saving (it's already saved)
};

const ListeningContext = createContext<Changes | null>(null);

/** Wraps an album page so its listening parts can share changes. */
export function ListeningProvider({ children }: { children: React.ReactNode }) {
  const [changed, setChanged] = useState<Record<number, boolean>>({});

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

  function show(trackId: number) {
    setChanged((current) => ({ ...current, [trackId]: true }));
  }

  return <ListeningContext value={{ changed, mark, show }}>{children}</ListeningContext>;
}

function useListening(status: Promise<MyAlbumStatus>) {
  const mine = use(status);
  const context = useContext(ListeningContext);
  if (!context) throw new Error("Listening parts must be inside <ListeningProvider>");
  const saved = new Set(mine.heard);
  const isHeard = (trackId: number) => context.changed[trackId] ?? saved.has(trackId);
  return { signedIn: mine.signedIn, isHeard, mark: context.mark };
}

/** Lets TrackRating show a song as heard once its rating is saved (the server marks it heard too). */
export function useShowHeard() {
  return useContext(ListeningContext)?.show;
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
      className={`group grid size-8 shrink-0 place-items-center rounded-full text-xs tabular-nums ${heard ? "neu-key-brand text-white" : "neu-inset text-ink-soft"}`}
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

/** The plain number dimple: for signed-out visitors and while your progress loads. */
export function TrackNumber({ number }: { number: number }) {
  return (
    <span className="neu-inset grid size-8 shrink-0 place-items-center rounded-full text-xs text-ink-soft tabular-nums">{number}</span>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-ink-soft">
          <span className="font-semibold text-ink tabular-nums">{heardCount}</span> of {trackIds.length} songs heard
        </span>
        <button
          type="button"
          onClick={() => mark(trackIds, !allHeard)}
          className="text-xs font-semibold text-ink-soft underline underline-offset-2 hover:text-ink"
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
        className="neu-inset h-2.5 w-full max-w-sm overflow-hidden rounded-full"
      >
        <div className="h-full rounded-full transition-[width]" style={{ width: `${(heardCount / trackIds.length) * 100}%`, background: "var(--brand)" }} />
      </div>
    </div>
  );
}
