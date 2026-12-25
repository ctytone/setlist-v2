"use client"; // runs in the browser: 3D is drawn by the visitor's device

import { useEffect, useLayoutEffect, useRef, useState } from "react";

// When you come back to Home, the title moves down first (0.5 seconds), then the earbuds swing in.
const TITLE_MOVES_MS = 550;
// When you leave Home on a phone, the top bar drops in first, then the new page ripples in.
const TOP_BAR_DROPS_MS = 650;

/** Home's background: white earbuds hanging from the top, lit from the top right. Put it next to the search form. */
export function Earbuds() {
  const frame = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  // The returned function runs when you leave Home; the CSS holds the next page while the mark is there.
  useLayoutEffect(
    () => () => {
      const page = document.documentElement;
      page.dataset.leftHome = "";
      setTimeout(() => delete page.dataset.leftHome, TOP_BAR_DROPS_MS);
    },
    [],
  );

  useEffect(() => {
    let gone = false;
    const stops: (() => void)[] = [];
    const titleMoved = new Promise((resolve) => setTimeout(resolve, TITLE_MOVES_MS));
    // Loaded separately so the title and search box never wait for the 3D code.
    import("./earbuds-scene")
      .then(async ({ loadEarbud, startEarbud }) => {
        const model = await loadEarbud();
        const searchForm = frame.current?.parentElement?.querySelector("form");
        if (gone || !frame.current || !left.current || !right.current || !searchForm) return;
        stops.push(startEarbud(model, "left", left.current, frame.current, searchForm));
        stops.push(startEarbud(model, "right", right.current, frame.current, searchForm));
        await titleMoved;
        if (!gone) setReady(true);
      })
      // No 3D support, or the download failed: Home just keeps its plain background.
      .catch((error) => console.warn("Earbuds background skipped:", error));
    return () => {
      gone = true;
      stops.forEach((stop) => stop());
      setReady(false);
    };
  }, []);

  const swing = ready ? "earbud-swing-in" : "invisible";
  return (
    <div ref={frame} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* The glow from the light in the top right. */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_100%_0%,#34343a,transparent_45%)] max-md:[view-transition-name:home-glow]" />
      <div ref={left} className={`earbud-left ${swing}`} />
      <div ref={right} className={`earbud-right ${swing}`} />
    </div>
  );
}
