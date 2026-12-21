"use client"; // runs in the browser: it closes itself when you leave the page

import { useLayoutEffect, useRef, type ReactNode } from "react";

/** A dropdown on My Albums. Closed every time you open the page, so "All albums" is visible straight away. */
export function LibraryDropdown({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);

  // Next.js keeps pages you leave in memory, so without this it would still be open when you come back.
  useLayoutEffect(() => {
    const details = ref.current;
    return () => {
      if (details) details.open = false;
    };
  }, []);

  return (
    <details ref={ref} className="group">
      <summary className="flex w-fit cursor-pointer list-none items-center gap-2 rounded-md [&::-webkit-details-marker]:hidden">
        <h2 className="text-2xl font-bold">{title}</h2>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-ink-soft transition-transform group-open:rotate-180 motion-reduce:transition-none">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      {children}
    </details>
  );
}
