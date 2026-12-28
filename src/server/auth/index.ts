// Sign-in setup. Better Auth handles passwords, sessions and cookies, and
// stores users in our own database through Drizzle.
import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { db } from "@/server/db";
import * as schema from "@/server/db/schema";
import { sendEmail } from "@/server/email";
import { requireEnv } from "@/server/env";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
    usePlural: true, // our tables are named "users", "sessions", ...
  }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // Nobody gets in until they've clicked the link we email them. Otherwise
    // anyone could sign up with a friend's address and lock them out of it.
    requireEmailVerification: true,

    // "Forgot password" on the sign-in page.
    async sendResetPassword({ user, url }) {
      const link = new URL(url);
      link.searchParams.set("callbackURL", "/reset-password"); // where the link ends up
      await sendEmail({
        to: user.email,
        subject: "Reset your Setlist password",
        intro: "Choose a new password for your Setlist account.",
        button: { label: "Reset password", url: link.href },
        note: "The button works for 1 hour. If you didn't ask for this, ignore this email and your password stays the same.",
      });
    },
    revokeSessionsOnPasswordReset: true, // someone who knew the old password gets signed out
  },

  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true, // a lost or expired link: signing in sends a new one
    async sendVerificationEmail({ user, url }) {
      const link = new URL(url);
      link.searchParams.set("callbackURL", "/sign-in?confirmed=1"); // where the link ends up
      await sendEmail({
        to: user.email,
        subject: "Confirm your email for Setlist",
        intro: "Confirm your email to finish creating your account.",
        button: { label: "Confirm email", url: link.href },
        note: "The button works for 1 hour. If you didn't sign up for Setlist, ignore this email and don't press it.",
      });
    },
  },

  // The form limits names to 50 characters, but requests can skip the form.
  databaseHooks: {
    user: { create: { before: async (user) => ({ data: { ...user, name: user.name.trim().slice(0, 50) } }) } },
  },

  // Lets people delete their account from /account. Deleting a user also
  // deletes their ratings, My Albums and profile (the tables "cascade").
  // Without a password, Better Auth only allows it if you signed in within the
  // last day, so someone using a forgotten, still-open laptop can't do it.
  user: {
    deleteUser: { enabled: true },
  },

  socialProviders: {
    google: {
      clientId: requireEnv("GOOGLE_CLIENT_ID"),
      clientSecret: requireEnv("GOOGLE_CLIENT_SECRET"),
      // Always show Google's account picker, so people with several
      // Google accounts can choose which one to use.
      prompt: "select_account",
    },
  },

  // Limits how often one visitor can hit sign-in endpoints (by default 3 tries
  // per 10 seconds for sign-in/sign-up), which blocks password guessing.
  // Counts are kept in the database: on Vercel every request may run on a
  // different short-lived server, so counts kept in memory would be scattered
  // and barely limit anything. Only active in production.
  rateLimit: {
    storage: "database",
  },
});
