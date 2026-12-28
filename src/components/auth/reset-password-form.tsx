"use client"; // runs in the browser: it reacts to typing and button clicks

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { authClient } from "@/lib/auth-client";

import { buttonClass, errorClass, inputClass, labelClass } from "./form-styles";

// Two steps on one page: ask for the email, then (back here from the email's
// button, now with "?token=" in the address) choose a new password.
export function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token");
  return token ? <NewPassword token={token} /> : <AskForLink linkFailed={params.has("error")} />;
}

function AskForLink({ linkFailed }: { linkFailed: boolean }) {
  const [error, setError] = useState<string | null>(
    linkFailed ? "That link has expired or was already used. Ask for a new one below." : null,
  );
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser's default full-page form submit
    const email = String(new FormData(event.currentTarget).get("email"));
    setPending(true);
    setError(null);
    const { error } = await authClient.requestPasswordReset({ email });
    setPending(false);
    if (error) {
      setError(error.message ?? "Couldn't send the email. Please try again.");
      return;
    }
    setSentTo(email);
  }

  // Says "if", because telling strangers which emails have an account would give away who uses Setlist.
  if (sentTo) {
    return (
      <p role="status" className="text-sm wrap-anywhere">
        If <strong>{sentTo}</strong> has a Setlist account, we just emailed it a link to choose a new password. Check your spam folder too.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className={labelClass}>
        Email
        <input name="email" type="email" autoComplete="email" required className={inputClass} />
      </label>
      {error && <p role="status" className={errorClass}>{error}</p>}
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Sending…" : "Email me a link"}
      </button>
    </form>
  );
}

function NewPassword({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const newPassword = String(new FormData(event.currentTarget).get("newPassword"));
    setPending(true);
    setError(null);
    const { error } = await authClient.resetPassword({ newPassword, token });
    setPending(false);
    if (error?.code === "INVALID_TOKEN") {
      router.replace("/reset-password?error=INVALID_TOKEN"); // back to asking for a link
      return;
    }
    if (error) {
      setError(error.message ?? "Couldn't change your password. Please try again.");
      return;
    }
    router.replace("/sign-in?reset=1");
    router.refresh(); // every device was signed out, maybe this one too
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className={labelClass}>
        New password (at least 8 characters)
        <input name="newPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={128} className={inputClass} />
      </label>
      {error && <p role="status" className={errorClass}>{error}</p>}
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
