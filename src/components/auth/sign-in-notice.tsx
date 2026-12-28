"use client"; // reads the page address in the browser

import { useSearchParams } from "next/navigation";

import { errorClass } from "./form-styles";

// Better Auth sends people back to /sign-in with "?error=<code>" when Google sign-in or
// an email confirmation link fails. This turns that code into a readable message.
const EXPIRED_LINK = "That link has expired or isn't valid. Sign in with your email and password and we'll send you a new one.";
const MESSAGES: Record<string, string> = {
  account_not_linked:
    "An account with this email already exists. Sign in with your email and password instead.",
  access_denied: "Google sign-in was cancelled.",
  token_expired: EXPIRED_LINK,
  invalid_token: EXPIRED_LINK,
  user_not_found: "That account no longer exists. You can create a new one.",
};

export function SignInNotice() {
  const params = useSearchParams();
  const code = params.get("error");
  if (!code) {
    // Confirmation links (see src/server/auth/index.ts) and password resets end here.
    const news = params.has("confirmed")
      ? "Your email is confirmed. You can sign in now."
      : params.has("reset") && "Your password is changed. Sign in with the new one.";
    return news ? <p role="status" className="mb-4 text-sm">{news}</p> : null;
  }

  // Better Auth sometimes writes codes with spaces ("account not linked").
  const key = code.toLowerCase().replaceAll(" ", "_");
  const message = MESSAGES[key] ?? "Google sign-in didn't work. Please try again.";

  return <p className={`${errorClass} mb-4`}>{message}</p>;
}
