// Account actions that Better Auth only allows from our server, not the browser.
"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";

import { auth } from "@/server/auth";
import { getCurrentUser } from "@/server/auth/session";

export type PasswordResult = { ok: boolean; message: string } | null;

/** Adds a password to an account that only had Google, so you can sign in either way. */
export async function setPassword(_previous: PasswordResult, form: FormData): Promise<PasswordResult> {
  if (!(await getCurrentUser())) return { ok: false, message: "Sign in first." };
  const newPassword = String(form.get("newPassword") ?? "");
  if (newPassword.length < 8 || newPassword.length > 128) return { ok: false, message: "Use 8–128 characters." };

  try {
    // Better Auth refuses this if the account already has a password.
    await auth.api.setPassword({ body: { newPassword }, headers: await headers() });
  } catch (error) {
    console.error("setPassword failed", error);
    return { ok: false, message: "Couldn't set your password. Try again." };
  }
  refresh(); // the page now shows "Change password" instead
  return { ok: true, message: "Password set. You can now sign in with your email too." };
}
