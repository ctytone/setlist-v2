// Sign-in setup. Better Auth handles passwords, sessions and cookies, and
// stores users in our own database through Drizzle.
import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { db } from "@/server/db";
import * as schema from "@/server/db/schema";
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
    // New accounts come only from Google for now: without email verification,
    // anyone could sign up with a friend's address and lock them out of it.
    // Existing email accounts can still sign in. Turn sign-up back on together
    // with requireEmailVerification once Gmail SMTP is set up (phase 6).
    disableSignUp: true,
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
