# Setlist v2

A social music diary, like Letterboxd for albums. Users rate albums and songs, track listening progress, see their stats, and follow friends.
This is a fresh remake. The old app is in `../setlist`: use it **only** as a reference and as the source for importing Chris's old ratings. Don't copy its architecture.

## Goals
- **$0 to run.** Every service must stay on a free tier. No paid plans. The only cost is the `setlist.website` domain (bought through Vercel, renews yearly).
- **No babysitting.** Nothing should pause, expire, or need manual restarts (that was the main problem with Supabase's free tier).
- **Friends first, public later.** Launch to roughly 10–50 friends, then open signups once it's stable.
- **No rush.** Build one phase at a time and finish each phase before starting the next.

## Stack
| Piece | Choice | Notes |
|---|---|---|
| App | Next.js (App Router) + TypeScript + Tailwind | Mobile-friendly web app / PWA, no native app |
| Hosting | Vercel Hobby (free) | Custom domain `setlist.website`; `www.` and `setlist-v2.vercel.app` redirect to it |
| Database | Neon Postgres (free) | Sleeps when idle and wakes on the next request, so no manual unpausing |
| ORM | Drizzle | Schema and migrations live in the repo |
| Auth | Better Auth | Google sign-in + email/password. Users are stored in our own DB |
| Email | Gmail SMTP with an app password (nodemailer) | Only for password resets and verification. Free at friend scale. Revisit if signups go public |
| Music data | Deezer API (free, no key) | Search, album and track data, cover URLs |

### Decided against
- **Spotify API.** Since Feb 2026, dev-mode apps need the owner to have Premium, are capped at 5 users, and are losing no-login metadata access. Extended Quota requires ~250k monthly users. No Spotify login, sync, or search. Album pages only *link* to Spotify: the address comes from MusicBrainz (free, no key, matched by barcode) the first time someone opens the album page and is saved in `albums.spotify_url`; no match falls back to a Spotify search link. Phones open the Spotify app directly (`spotify:` address).
- **Supabase free tier.** Projects pause after 7 days of low activity.

## Music data rules
- Deezer is only the lookup source. **Our database is the catalog.** The first time any user opens an album, save the album, artist and tracks with `deezer_id`.
- After an album is saved, always read it from our DB, never from Deezer again.
- Link to cover images by their Deezer URL. Don't store image files.
- Every Deezer call goes through one server-side module (rate limits, error handling, easy to swap providers later).

## v1 features
1. Sign-in and profiles (Google + email/password)
2. Search albums, view an album page with its tracks
3. Rate albums **and** individual songs
4. Listening progress: mark which tracks of an album you've heard
5. Follow other users (one-way, like Letterboxd)
6. Activity feed: recent ratings and listens from people you follow
7. Stats page: computed from ratings and listens (top artists, ratings over time, etc.)

**Not in v1:** written reviews, lists, Spotify anything, native app, comments and likes.

## Data model (draft)
- `users`, `follows` (follower_id → followed_id)
- `artists`, `albums`, `tracks` (our saved copy of Deezer data, each with a unique `deezer_id`)
- `album_ratings` (user, album, rating), `track_ratings` (user, track, rating)
- `listens` (user, track, heard_at). Listening progress = heard tracks ÷ album tracks
- `user_albums` (My Albums) and `listenlist_albums` (Listenlist: albums to hear later). Rating an album or hearing a song moves it from the Listenlist to My Albums
- `activity` (user, type, target, created_at). Feed = rows from followed users, newest first

Stats need no tables; they're queries over ratings and listens.
**Rating scale (decided):** users see 0.5–5 stars in half-star steps. The DB stores an integer 1–10 (stars × 2). Convert only at the UI edge.

## Importing old data (done 2026-12-09)
- Source: `../setlist/SETLIST-ARCHIVE.md`, the old app's export (36 albums, 443 song ratings with dates). The old Supabase project wasn't needed.
- Script: `npm run import-old -- <archive path> <account email> [--apply]` (`scripts/import-old/`). Matches by **artist + album title** on Deezer and only imports when every rated song is on the album; anything else goes in `report.md` for manual review, with manual picks in `overrides.json` (both gitignored). Never guess silently.
- Imported: album rating = the old derived average rounded to the nearest half star; songs marked heard and the album added to My Albums, all dated from the old rating dates. Safe to re-run: never overwrites ratings made in the new app.

## Build order
1. Project setup: Next.js, Drizzle + Neon, Better Auth, deploy an empty app to Vercel
2. Search, album page, saving albums to the DB
3. Ratings and listening progress, then import old data
4. Follows and the activity feed
5. Stats page
6. Give it to friends, fix what breaks, then open public signups

## Progress
- **Phase 1 done (2026-12-02):** Next.js 16.4.6, Neon + Drizzle, Better Auth (email/password + Google), deployed to Vercel.
- **Phase 2 done (2026-12-02):** Deezer module, artists/albums/tracks tables, search, album pages (saved on first open, then read from our DB and cached).
- **Phase 5 (stats) done early (2026-12-09):** /stats with totals, rating spread, songs heard per month, top artists and top albums. Linked from the top bar and the phone tab bar.
- **Phase 3 done (2026-12-09):** album + song ratings, My Albums, listening progress (`listens`), old data imported. Also added early: /account (profile, password, devices, CSV export, delete) and /u/<username> profiles with uploaded pictures.
- **Listenlist added (2026-12-21):** save albums for later from search or an album page; shown as a dropdown on My Albums.
- **Phase 4 started (2026-12-28): follows done.** One-way follows; two people who follow each other are shown as friends. /friends (find by username, lists, red dot for new followers), rated albums on /u/<username>, and /u/<username>/album/<id> shows an album with that person's ratings, read-only. Still to do: the activity feed.
- **Skeleton screens (2026-12-28):** every page shows gray shapes while loading (`src/components/layout/skeletons.tsx`). Change a page's layout, change its skeleton too.
- **Before friends join (phase 6) checklist:**
  - Publish the Google OAuth app (Google Auth Platform > Audience > Publish). It's in Testing mode, so only listed test users can sign in.
  - Email sign-up with a confirmation link is built (`src/server/email.ts`, sent from the Setlist Gmail). Password reset too (`/reset-password`). Still to do: add `GMAIL_USER` + `GMAIL_APP_PASSWORD` to Vercel before pushing.

## Environments
- Live site: https://setlist.website (Vercel, deploys automatically from `main`). `BETTER_AUTH_URL` on Vercel must match it, and Google's OAuth client must list it as an origin + redirect URI.
- **Databases:** Vercel uses Neon's main branch (live data). `.env.local` uses the Neon `dev` branch, a copy you can break freely. `.env.prod` (gitignored) holds main's two DATABASE_URL values.
- **New migration:** `npm run db:migrate` (dev), test, then `npm run db:migrate:prod` (live) right before pushing the code that needs it.
- To refresh dev with current live data: Neon console > Branches > dev > Reset from parent.

## Conventions
- Secrets only in `.env.local` (never committed). Keep `.env.example` up to date.
- Keep server-only code (DB, Deezer, auth) out of client components.
- Explain changes in plain English. Chris is a beginner-to-intermediate coder and wants to understand why, not just what.
