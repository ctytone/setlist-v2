"use client"; // runs in the browser: buttons that call Better Auth directly

import { useRouter } from "next/navigation";
import { useState } from "react";

import { errorClass, inputClass, labelClass } from "@/components/auth/form-styles";
import { authClient } from "@/lib/auth-client";

const keyClass = "neu-key self-start rounded-full px-5 py-2 text-sm font-semibold";

// Risky changes need a recent sign-in (within the last day). Say what to do
// instead of Better Auth's "Session is not fresh".
function friendlyError(error: { code?: string; message?: string }, fallback: string) {
  if (error.code === "SESSION_NOT_FRESH" || error.code === "SESSION_EXPIRED") {
    return "For safety, sign out and sign back in, then try again.";
  }
  return error.message ?? fallback;
}

/** Connect Google to this account, or disconnect it. */
// googleAccountId: our id for the Google link (null = not connected).
export function GoogleConnection({ googleAccountId, canDisconnect }: { googleAccountId: string | null; canDisconnect: boolean }) {
  const connected = googleAccountId !== null;
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    setError(null);
    // Connecting sends you to Google and back to this page.
    const { error } = connected
      ? await authClient.unlinkAccount({ accountId: googleAccountId })
      : await authClient.linkSocial({ provider: "google", callbackURL: "/account" });
    setPending(false);
    if (error) setError(friendlyError(error, "That didn't work. Try again."));
    else if (connected) router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">{connected ? "Google is connected." : "Google isn't connected."}</p>
        {/* Your only way to sign in can't be removed: you'd be locked out. */}
        {(!connected || canDisconnect) && (
          <button type="button" onClick={handleClick} disabled={pending} className={keyClass}>
            {connected ? "Disconnect Google" : "Connect Google"}
          </button>
        )}
      </div>
      {connected && !canDisconnect && <p className="text-xs text-ink-soft">Set a password first if you want to disconnect Google.</p>}
      {error && <p className={errorClass}>{error}</p>}
    </div>
  );
}

/** Signs out every device except this one. */
export function SignOutOtherDevices() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setPending(true);
    setError(null);
    const { error } = await authClient.revokeOtherSessions();
    setPending(false);
    if (error) setError(friendlyError(error, "That didn't work. Try again."));
    else router.refresh();
  }

  return (
    <>
      <button type="button" onClick={handleClick} disabled={pending} className={keyClass}>
        {pending ? "Signing out…" : "Sign out everywhere else"}
      </button>
      {error && <p className={errorClass}>{error}</p>}
    </>
  );
}

/** Deletes the account for good, after typing DELETE (and your password, if you have one). */
export function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const router = useRouter();
  const [confirmText, setConfirmText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    setPending(true);
    setError(null);
    const { error } = await authClient.deleteUser(hasPassword ? { password: String(password) } : {});
    setPending(false);
    if (error) {
      setError(friendlyError(error, "Couldn't delete your account. Try again."));
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">
        This removes your account, ratings, My Albums and profile for good. It can&apos;t be undone. Download your data first if you want
        to keep it.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {hasPassword && (
          <label className={labelClass}>
            Password
            <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
          </label>
        )}
        <label className={labelClass}>
          Type DELETE to confirm
          <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" className={inputClass} />
        </label>
      </div>
      {error && <p className={errorClass}>{error}</p>}
      <button
        type="submit"
        disabled={pending || confirmText !== "DELETE"}
        className="self-start rounded-full bg-danger px-6 py-2.5 font-semibold text-white disabled:opacity-40"
      >
        {pending ? "Deleting…" : "Delete my account"}
      </button>
    </form>
  );
}
