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
    // Email verification and password resets need email sending (Gmail SMTP),
    // which we add in a later step.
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
