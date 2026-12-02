# Setlist v2

A social music diary, like Letterboxd for albums. See `CLAUDE.md` for the full plan.

## Running it locally

```bash
npm install      # download the packages listed in package.json
npm run dev      # start the app at http://localhost:3000
npm run build    # check that a production build works
npm run lint     # check the code for common mistakes

# Database (needs DATABASE_URL in .env.local)
npm run db:generate -- --name what_changed  # turn schema changes into a named migration file
npm run db:migrate   # apply those migrations to the Neon database
npm run db:studio    # open a browser view of the database tables
```

## Where things live

```
setlist-v2/
├── src/                    All app code
│   ├── app/                Pages and routes. Folder names become URLs
│   │                       (e.g. src/app/album/[id]/page.tsx → /album/123)
│   ├── components/         Reusable UI pieces (star rating, album card, ...)
│   ├── lib/                Small shared helpers that are safe anywhere
│   └── server/             Server-only code. Never imported by the browser
│       ├── env.ts          requireEnv(): reads a setting, fails clearly if missing
│       ├── db/             Database connection + table definitions (Drizzle)
│       ├── auth/           Sign-in setup (Better Auth)
│       └── deezer/         The one place that talks to the Deezer API
├── drizzle/                Generated database migrations (don't hand-edit)
├── scripts/                One-off scripts, not part of the app
│   └── import-old/         Imports Chris's ratings from the old Supabase app
├── public/                 Static files served as-is (icons, etc.)
│
├── CLAUDE.md               Project plan and rules
├── .env.example            Lists every secret the app needs (no real values)
├── .env.local              Your real secrets (never committed)
└── *.config.*, tsconfig    Tool settings. Rarely need touching
```

Folders appear as each build phase needs them, so some aren't here yet.
