"use client"; // runs in the browser: it handles a click

import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();

  async function handleClick() {
    await authClient.signOut();
    router.refresh(); // re-render so the page shows the signed-out state
  }

  return (
    <button onClick={handleClick} className="text-sm text-zinc-500 underline">
      Sign out
    </button>
  );
}
