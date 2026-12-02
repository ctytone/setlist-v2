"use client"; // reads the page address in the browser

import { useSearchParams } from "next/navigation";

import { errorClass } from "./form-styles";

// When Google sign-in fails, Better Auth sends people back to /sign-in with
// "?error=<code>" in the address. This turns that code into a readable message.
const MESSAGES: Record<string, string> = {
  account_not_linked:
    "An account with this email already exists. Sign in with your email and password instead.",
  access_denied: "Google sign-in was cancelled.",
};

export function OAuthError() {
  const code = useSearchParams().get("error");
  if (!code) return null;

  // Better Auth sometimes writes codes with spaces ("account not linked").
  const key = code.toLowerCase().replaceAll(" ", "_");
  const message = MESSAGES[key] ?? "Google sign-in didn't work. Please try again.";

  return <p className={`${errorClass} mb-4`}>{message}</p>;
}
