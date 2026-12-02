// The homepage ("/"). For now it's a placeholder that also shows whether
// you're signed in. Real content arrives in later phases.
import { Suspense } from "react";

import { UserStatus } from "@/components/auth/user-status";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-semibold tracking-tight">Setlist</h1>
        <p className="text-zinc-500">Your music diary. Coming soon.</p>
      </div>
      {/* Everything above loads instantly. This part waits for the login check. */}
      <Suspense fallback={<p className="text-sm text-zinc-400">…</p>}>
        <UserStatus />
      </Suspense>
    </main>
  );
}
