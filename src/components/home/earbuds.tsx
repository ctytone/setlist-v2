"use client"; // runs in the browser: 3D is drawn by the visitor's device

import { useEffect, useLayoutEffect, useRef, useState } from "react";

// When you come back to Home, the title moves down first (0.5 seconds), then the earbuds swing in.
const TITLE_MOVES_MS = 550;
// When you leave Home, the title, search box and earbuds move away first, then the next page fades in.
const LEAVING_HOME_MS = 650;

/** Home's background: white earbuds hanging from the top, lit from the top right. Put it next to an element marked data-earbuds-anchor: they hang just below it. */
export function Earbuds() {
  const frame = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"waiting" | "in" | "skipped">("waiting");
  const ready = state === "in";

  // The returned function runs when you leave Home; the CSS holds the next page while the mark is there.
  useLayoutEffect(
    () => () => {
      const page = document.documentElement;
      page.dataset.leftHome = "";
      setTimeout(() => delete page.dataset.leftHome, LEAVING_HOME_MS);
    },
    [],
  );

  useEffect(() => {
    let gone = false;
    let stop: (() => void) | undefined;
    const titleMoved = new Promise((resolve) => setTimeout(resolve, TITLE_MOVES_MS));
    // Loaded separately so the title and search box never wait for the 3D code.
    import("./earbuds-scene")
      .then(async ({ loadEarbuds }) => {
        const show = await loadEarbuds();
        const anchor = frame.current?.parentElement?.querySelector<HTMLElement>("[data-earbuds-anchor]");
        if (gone || !frame.current || !left.current || !right.current || !anchor) return;
        stop = show(frame.current, { left: left.current, right: right.current }, anchor);
        await titleMoved;
        if (!gone) setState("in");
      })
      // No 3D support, or the download failed: Home just keeps its plain background.
      .catch((error) => {
        console.warn("Earbuds background skipped:", error);
        if (!gone) setState("skipped");
      });
    return () => {
      gone = true;
      stop?.();
      setState("waiting");
    };
  }, []);

  // Only named while visible: Safari ties the "swing away" animation to a named but invisible earbud
  // when you come back to Home, and then never plays it again.
  return (
    <div ref={frame} data-earbuds={state} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* The glow from the light in the top right. */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_100%_0%,#34343a,transparent_45%)] max-md:[view-transition-name:home-glow]" />
      <div ref={left} className={`earbud-left ${ready ? "earbud-swing-in [view-transition-name:earbud-left]" : "invisible"}`} />
      <div ref={right} className={`earbud-right ${ready ? "earbud-swing-in [view-transition-name:earbud-right]" : "invisible"}`} />
    </div>
  );
}
