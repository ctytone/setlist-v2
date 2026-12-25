"use client";

// The "Open in Spotify" button on an album page. It asks first, then:
// Computers: opens Spotify's website in a new tab.
// Phones: opens the Spotify app itself. A normal link would open a browser sheet on top of
// the home screen app first, and leave it there, blank, when you come back.
import { useEffect, useId, useRef, useState } from "react";

import { spotifyAppUrl, spotifySearchUrl } from "@/lib/spotify";

const APP_OPENS_MS = 2500;

type Album = { id: number; title: string; artistName: string; spotifyUrl: string | null };

export function SpotifyButton({ album }: { album: Album }) {
  const [foundUrl, setFoundUrl] = useState<string | null>(null);
  const url = album.spotifyUrl ?? foundUrl;
  const popup = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const lookupPath = `/album/${album.id}/spotify`;

  // Nobody has opened this album in Spotify yet: find its address now, so a tap doesn't have to wait for it.
  useEffect(() => {
    if (url) return;
    fetch(`${lookupPath}?json`)
      .then((response) => response.json())
      .then((found: { url: string | null }) => setFoundUrl(found.url))
      .catch(() => {}); // the button still works: it searches Spotify instead
  }, [url, lookupPath]);

  function openSpotify(event: React.MouseEvent) {
    popup.current?.close();
    if (!isPhone()) return; // follow the normal link
    event.preventDefault();

    // Still here after a moment? Then the Spotify app probably isn't installed, so use the website.
    const leaving = new AbortController();
    const timer = setTimeout(() => {
      leaving.abort();
      window.location.href = url ?? spotifySearchUrl(album.artistName, album.title);
    }, APP_OPENS_MS);
    const stay = () => {
      clearTimeout(timer);
      leaving.abort();
    };
    document.addEventListener("visibilitychange", stay, { signal: leaving.signal });
    window.addEventListener("blur", stay, { signal: leaving.signal });
    window.addEventListener("pagehide", stay, { signal: leaving.signal });

    window.location.href = spotifyAppUrl(url, album.artistName, album.title);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => popup.current?.showModal()}
        className="neu-key flex items-center justify-center gap-1.5 rounded-full px-1 py-2 whitespace-nowrap"
      >
        <SpotifyLogo />
        Open in Spotify
        <ArrowOut />
      </button>

      {/* The browser's own popup: it handles Escape and keeps the keyboard inside. */}
      <dialog
        ref={popup}
        aria-labelledby={titleId}
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()} // a tap outside the box
        className="m-auto w-[calc(100%-3rem)] max-w-sm rounded-2xl bg-raised text-ink backdrop:bg-black/70"
      >
        <div className="flex flex-col gap-5 p-6 text-center">
          <div className="flex flex-col gap-1">
            <h2 id={titleId} className="text-xl font-extrabold">
              Open in Spotify?
            </h2>
            <p className="text-sm font-normal text-balance text-ink-soft">
              You&apos;ll leave Setlist to listen to {album.title}.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <button type="button" onClick={() => popup.current?.close()} className="rounded-full bg-raised-hover py-2.5 hover:bg-ink/20">
              Cancel
            </button>
            {/* A plain <a>, because a <Link> could load the lookup before anyone clicks. */}
            <a href={url ?? lookupPath} onClick={openSpotify} target="_blank" rel="noreferrer nofollow" className="neu-key-brand rounded-full py-2.5">
              Open
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}

function SpotifyLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5 shrink-0">
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
    </svg>
  );
}

/** The usual "this leaves the site" arrow. */
function ArrowOut() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-3.5 shrink-0 max-[359px]:hidden">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

function isPhone() {
  // iPads say they're a Mac, but Macs have no touch screen.
  return /iPhone|iPad|Android/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}
