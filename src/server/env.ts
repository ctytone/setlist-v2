// Reads a required setting from the environment (.env.local locally, Vercel's
// Environment Variables in production). If it's missing, the app stops with a
// clear message instead of failing later in a confusing way.
//
// This file holds no secrets itself; it only reads them, so it doesn't need
// the "server-only" lock. (Keeping it lock-free also lets the Better Auth CLI
// load our auth config.)
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is missing. Add it to .env.local (see .env.example) or to Vercel.`);
  }
  return value;
}
