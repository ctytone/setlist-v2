"use client"; // runs in the browser: it handles a click

import { use, useOptimistic, useState, useTransition } from "react";

import { setInMyAlbums } from "@/server/library/actions";
import type { MyAlbumStatus } from "@/server/ratings/queries";

// The "Add to My Albums" button on an album page. Once added it reads
// "✓ In My Albums"; clicking it again removes the album.
// Signed-out visitors don't see it (the rating area already says "Sign in").
export function MyAlbumsButton({ status, albumId }: { status: Promise<MyAlbumStatus>; albumId: number }) {
  const mine = use(status);
  // Shows the change straight away, then goes back to what the server says once saving is done.
  const [added, setAdded] = useOptimistic(mine.inMyAlbums);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!mine.signedIn) return null;

  function toggle() {
    const next = !added;
    setError(null);
    startTransition(async () => {
      setAdded(next);
      const result = await setInMyAlbums(albumId, next);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={added}
        className="neu-key rounded-full px-1 py-2 font-bold whitespace-nowrap"
      >
        {added ? "✓ In My Albums" : "+ Add to My Albums"}
      </button>
      {error && (
        <p role="status" className="font-bold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
