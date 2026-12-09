"use client"; // runs in the browser: forms that show progress and errors

import { useActionState, useState } from "react";

import { buttonClass, errorClass, inputClass, labelClass } from "@/components/auth/form-styles";
import { authClient } from "@/lib/auth-client";
import { setPassword } from "@/server/account/actions";

// "Change password" for accounts that have one, "Set a password" for
// Google-only accounts. Passwords are never shown: we don't know them, we
// only keep a scrambled version that can check a guess.
export function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  return hasPassword ? <ChangePassword /> : <SetPassword />;
}

function ChangePassword() {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setPending(true);
    setMessage(null);
    const { error } = await authClient.changePassword({
      currentPassword: String(form.get("currentPassword")),
      newPassword: String(form.get("newPassword")),
      revokeOtherSessions: true, // someone who knew the old password gets signed out
    });
    setPending(false);
    if (error) {
      setMessage({ ok: false, text: error.message ?? "Couldn't change your password. Try again." });
      return;
    }
    formElement.reset();
    setMessage({ ok: true, text: "Password changed. Your other devices were signed out." });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          Current password
          <input name="currentPassword" type="password" autoComplete="current-password" required className={inputClass} />
        </label>
        <label className={labelClass}>
          New password
          <input name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required className={inputClass} />
        </label>
      </div>
      {message && (
        <p role="status" className={message.ok ? "text-sm text-ink-soft" : errorClass}>
          {message.text}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${buttonClass} self-start px-6`}>
        {pending ? "Changing…" : "Change password"}
      </button>
    </form>
  );
}

function SetPassword() {
  const [result, formAction, pending] = useActionState(setPassword, null);
  return (
    <form action={formAction} className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">You sign in with Google. Add a password to also sign in with your email.</p>
      <label className={`${labelClass} sm:max-w-xs`}>
        New password
        <input name="newPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required className={inputClass} />
      </label>
      {result && (
        <p role="status" className={result.ok ? "text-sm text-ink-soft" : errorClass}>
          {result.message}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${buttonClass} self-start px-6`}>
        {pending ? "Saving…" : "Set password"}
      </button>
    </form>
  );
}
