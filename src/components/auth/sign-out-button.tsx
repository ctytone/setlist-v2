"use client"; // runs in the browser: it handles a click

import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();

  async function handleClick() {
    await authClient.signOut();
    router.push("/"); // the account page makes no sense signed out
    router.refresh(); // re-render so the page shows the signed-out state
  }

  return (
    <button onClick={handleClick} className="neu-key rounded-full px-4 py-1.5 text-sm font-medium">
      Sign out
    </button>
  );
}
