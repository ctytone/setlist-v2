"use client"; // runs in the browser: it handles a click

import { useOptimistic, useState, useTransition } from "react";

import { setOnListenlist } from "@/server/library/actions";

/** "+ Listenlist" on search results and album pages. Click again to take the album off. */
export function ListenlistButton({ deezerId, title, onListenlist }: { deezerId: number; title: string; onListenlist: boolean }) {
  // Shows the change straight away, then goes back to what the server says once saving is done.
  const [on, setOn] = useOptimistic(onListenlist);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggle() {
    setError(null);
    startTransition(async () => {
      setOn(!on);
      const result = await setOnListenlist(deezerId, !on);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={on}
        aria-label={`Listenlist: ${title}`}
        className="neu-key rounded-full px-1 py-2 font-bold"
      >
        {on ? "✓ On Listenlist" : "+ Listenlist"}
      </button>
      {error && (
        <p role="status" className="font-bold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
