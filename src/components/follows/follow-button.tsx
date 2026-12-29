"use client"; // runs in the browser: it handles a click

import { useOptimistic, useState, useTransition } from "react";

import { setFollowing } from "@/server/follows/actions";

/** "Follow" / "✓ Following", or "✓ Friends" when they follow you too. Click again to unfollow. */
export function FollowButton({ username, following, followsYou }: { username: string; following: boolean; followsYou: boolean }) {
  // Shows the change straight away, then goes back to what the server says once saving is done.
  const [on, setOn] = useOptimistic(following);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggle() {
    setError(null);
    startTransition(async () => {
      setOn(!on);
      const result = await setFollowing(username, !on);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={on}
        aria-label={`Follow @${username}`}
        className={`${on ? "neu-key" : "neu-key-brand"} min-w-32 rounded-full px-5 py-2 font-bold`}
      >
        {on ? (followsYou ? "✓ Friends" : "✓ Following") : "Follow"}
      </button>
      {error && (
        <p role="status" className="text-sm font-bold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
