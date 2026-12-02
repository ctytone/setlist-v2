// Sign-in setup. Better Auth handles passwords, sessions and cookies, and
// stores users in our own database through Drizzle.
import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/server/db";
import * as schema from "@/server/db/schema";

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
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      // Always show Google's account picker, so people with several
      // Google accounts can choose which one to use.
      prompt: "select_account",
    },
  },

  // Lets sign-in/sign-up set cookies when called from Next.js server actions.
  // Must stay the last plugin in the list.
  plugins: [nextCookies()],
});
