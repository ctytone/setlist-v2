"use client"; // runs in the browser: it reacts to typing and button clicks

import { useState } from "react";

import { authClient } from "@/lib/auth-client";

import { buttonClass, errorClass, inputClass, labelClass } from "./form-styles";

export function SignUpForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser's default full-page form submit
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));

    setPending(true);
    setError(null);
    const { error } = await authClient.signUp.email({
      name: String(form.get("name")),
      email,
      password: String(form.get("password")),
    });
    setPending(false);

    if (error) {
      setError(error.message ?? "Couldn't create your account. Please try again.");
      return;
    }
    setSentTo(email);
  }

  // Also shown when the email already has an account: saying so would tell strangers who uses Setlist.
  if (sentTo) {
    return (
      <div role="status" className="flex flex-col gap-2 text-sm">
        <p className="wrap-anywhere">
          Check <strong>{sentTo}</strong> for a link to confirm your email.
        </p>
        <p className="text-ink-soft">
          Nothing there? Look in your spam folder. If you already have an account, sign in instead.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className={labelClass}>
        Name
        <input name="name" autoComplete="name" required maxLength={50} className={inputClass} />
      </label>
      <label className={labelClass}>
        Email
        <input name="email" type="email" autoComplete="email" required className={inputClass} />
      </label>
      <label className={labelClass}>
        Password (at least 8 characters)
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={128}
          className={inputClass}
        />
      </label>
      {error && <p className={errorClass}>{error}</p>}
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
