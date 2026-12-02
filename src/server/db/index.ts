// The database connection. Import `db` from here anywhere on the server
// to read or write data, e.g. `await db.select().from(albums)`.
import "server-only"; // build fails if a browser component imports this file

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL_POOLED;
if (!databaseUrl) {
  throw new Error("DATABASE_URL_POOLED is missing. Add it to .env.local (see .env.example).");
}

// neon() talks to the database over HTTPS. That suits Vercel, where each
// request runs briefly and a long-lived connection would just go to waste.
const sql = neon(databaseUrl);

export const db = drizzle(sql, { schema });
