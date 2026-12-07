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
│   ├── app/                Pages. Folder names become URLs
│   │   ├── page.tsx        /                  homepage
│   │   ├── search/         /search?q=...      album search (live from Deezer)
│   │   ├── album/[id]/     /album/42          album page (from OUR database)
│   │   ├── album/deezer/   /album/deezer/123  saves a Deezer album, then → /album/42
│   │   ├── my-albums/      /my-albums         the albums you've added, with your ratings
│   │   ├── (auth)/         /sign-in, /sign-up (brackets = not part of the URL)
│   │   └── api/auth/       Better Auth's endpoints
│   ├── components/         Reusable UI pieces, grouped by topic
│   │   ├── layout/         Site header
│   │   ├── auth/           Sign-in forms, buttons, user status
│   │   ├── search/         Search box, results grid
│   │   ├── music/          Album cover, tracklist
│   │   ├── library/        The Add to My Albums button
│   │   └── ratings/        Star rating control + the album/song rating widgets
│   ├── lib/                Small helpers that are safe anywhere (formatting, ratings ↔ stars, auth client)
│   └── server/             Server-only code. Never sent to the browser
│       ├── env.ts          requireEnv(): reads a setting, fails clearly if missing
│       ├── db/             Database connection + table definitions (schema/)
│       ├── auth/           Sign-in setup (Better Auth) + getCurrentUser()
│       ├── deezer/         The ONLY code that talks to Deezer
│       ├── music/          Our catalog: save albums, read them back, search
│       ├── library/        My Albums: list them (queries.ts), add/remove (actions.ts)
│       └── ratings/        Read your ratings (queries.ts), save them (actions.ts)
├── drizzle/                Generated database migrations (don't hand-edit)
├── design/                 Original artwork (full-size logo files). Not served
├── scripts/                One-off scripts, not part of the app
│   └── import-old/         Imports Chris's ratings from the old Supabase app
├── public/                 Static files served as-is
│   └── brand/              Logo, wordmark and home-screen icons (sized for the web)
│
├── CLAUDE.md               Project plan and rules
├── .env.example            Lists every secret the app needs (no real values)
├── .env.local              Your real secrets (never committed)
└── *.config.*, tsconfig    Tool settings. Rarely need touching
```

Folders appear as each build phase needs them, so some aren't here yet.
