// Settings for drizzle-kit, the command-line tool that creates and updates
// tables in the database. The app itself doesn't use this file.
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Next.js loads .env.local automatically, but drizzle-kit doesn't, so load it here.
// It never overrides values already set, so `npm run db:migrate:prod` (which
// loads .env.prod first) talks to the live database instead.
config({ path: ".env.local" });

export default defineConfig({
  schema: "./src/server/db/schema", // folder where our tables are defined
  out: "./drizzle", // where generated migration files go
  dialect: "postgresql",
  dbCredentials: {
    // The direct connection is more reliable for changing tables.
    url: process.env.DATABASE_URL!,
  },
});
