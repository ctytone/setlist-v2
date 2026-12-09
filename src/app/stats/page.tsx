// /stats — your listening and rating stats, worked out from your ratings and listens.
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AlbumCover } from "@/components/music/album-cover";
import { Stars } from "@/components/ratings/stars";
import { ColumnChart } from "@/components/stats/column-chart";
import { describeRating, toStars } from "@/lib/rating";
import { getCurrentUser } from "@/server/auth/session";
import { getMyStats } from "@/server/stats/queries";

export const metadata = { title: "Stats · Setlist" };

const panelClass = "neu-raised flex flex-col gap-4 rounded-[28px] p-6";
const headingClass = "font-display text-lg font-semibold tracking-tight";

export default function StatsPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6 pt-10">
      {/* Who's signed in is only known per visit, so the content waits in Suspense. */}
      <Suspense fallback={<h1 className="font-display text-2xl font-semibold tracking-tight">Stats</h1>}>
        <StatsContent />
      </Suspense>
    </main>
  );
}

async function StatsContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const stats = await getMyStats(user.id);

  if (stats.songsRated === 0 && stats.songsHeard === 0) {
    return (
      <>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Stats</h1>
        <p className={`${panelClass} text-ink-soft`}>Rate some songs or mark them heard, and your stats show up here.</p>
      </>
    );
  }

  const monthName = (month: string, style: "short" | "long") =>
    new Date(`${month}-01T12:00:00Z`).toLocaleDateString("en-US", { month: style, ...(style === "long" ? { year: "numeric" } : {}), timeZone: "UTC" });

  return (
    <>
      <h1 className="font-display text-2xl font-semibold tracking-tight">Stats</h1>

      {/* Headline numbers: a plain number says it better than a chart. */}
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Tile label="Songs rated" value={stats.songsRated.toLocaleString("en-US")} />
        <Tile label="Songs heard" value={stats.songsHeard.toLocaleString("en-US")} />
        <Tile label="Albums" value={stats.albumsInLibrary.toLocaleString("en-US")} />
        <Tile
          label="Average song"
          value={stats.averageSong === null ? "–" : `${(stats.averageSong / 2).toFixed(2)} ★`}
          detail={stats.averageAlbum === null ? undefined : `Albums: ${(stats.averageAlbum / 2).toFixed(2)} ★`}
        />
      </dl>

      <section className={panelClass}>
        <h2 className={headingClass}>How you rate songs</h2>
        <ColumnChart
          title="Number of songs at each rating"
          columns={stats.ratingCounts.map((r) => ({
            label: `${Math.floor(toStars(r.rating)) || ""}${r.rating % 2 ? "½" : ""}`, // 1 → "½", 7 → "3½", 8 → "4"
            value: r.songs,
            description: `songs rated ${describeRating(r.rating)}`,
          }))}
        />
      </section>

      <section className={panelClass}>
        <h2 className={headingClass}>Songs heard per month</h2>
        <ColumnChart
          title="Songs marked heard in each of the last 12 months"
          columns={stats.monthlyListens.map((m) => ({
            label: monthName(m.month, "short"),
            value: m.songs,
            description: `songs heard in ${monthName(m.month, "long")}`,
          }))}
        />
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className={panelClass}>
          <h2 className={headingClass}>Top artists</h2>
          <p className="-mt-2 text-xs text-ink-soft">By your average song rating, with at least 5 songs rated.</p>
          {stats.topArtists.length === 0 ? (
            <p className="text-sm text-ink-soft">Rate 5 songs by one artist to see them here.</p>
          ) : (
            <ol className="flex flex-col gap-2 text-sm">
              {stats.topArtists.map((artist, index) => (
                <li key={artist.name} className="flex items-center gap-3">
                  <span className="w-5 text-right text-ink-soft tabular-nums">{index + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{artist.name}</span>
                  <span className="text-xs text-ink-soft tabular-nums">{artist.songs} songs</span>
                  <span className="w-10 text-right font-semibold tabular-nums">{(artist.average / 2).toFixed(2)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className={panelClass}>
          <h2 className={headingClass}>Top albums</h2>
          {stats.topAlbums.length === 0 ? (
            <p className="text-sm text-ink-soft">Rate an album to see it here.</p>
          ) : (
            <ul className="grid grid-cols-4 gap-3">
              {stats.topAlbums.map((album) => (
                <li key={album.id}>
                  <Link href={`/album/${album.id}`} title={`${album.title} by ${album.artistName}`} className="flex flex-col gap-1.5">
                    <AlbumCover src={album.coverThumbUrl} title={album.title} size={250} />
                    <Stars value={album.rating} size="xs" />
                    <span className="sr-only">{describeRating(album.rating)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function Tile({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="neu-raised flex flex-col gap-1 rounded-[22px] p-4">
      <dt className="text-xs font-medium text-ink-soft">{label}</dt>
      <dd className="font-display text-2xl font-semibold tabular-nums">{value}</dd>
      {detail && <dd className="text-xs text-ink-soft">{detail}</dd>}
    </div>
  );
}
