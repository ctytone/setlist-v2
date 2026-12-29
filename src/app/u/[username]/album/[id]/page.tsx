// /u/chris/album/42 — an album with someone else's ratings on it. Look, don't touch:
// their stars can't be clicked. The buttons still add the album to your own lists.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Avatar } from "@/components/auth/avatar";
import { AlbumSkeleton } from "@/components/layout/skeletons";
import { AlbumActions } from "@/components/music/album-actions";
import { AlbumHeader } from "@/components/music/album-header";
import { Tracklist } from "@/components/music/tracklist";
import { Stars } from "@/components/ratings/stars";
import { plural } from "@/lib/format";
import { describeRating, toStars } from "@/lib/rating";
import { normalizeUsername } from "@/lib/username";
import { getAlbumFromAddress } from "@/server/music/albums";
import { getPerson } from "@/server/profiles/queries";
import { getAlbumRatings, getMyAlbumStatus } from "@/server/ratings/queries";

type Props = PageProps<"/u/[username]/album/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username, id } = await params;
  const album = await getAlbumFromAddress(id);
  return { title: album ? `${album.title}, rated by @${username} · Setlist` : "Album not found · Setlist" };
}

export default function TheirAlbumPage({ params }: Props) {
  return (
    <main className="flex w-full flex-1 flex-col">
      <Suspense fallback={<AlbumSkeleton banner />}>
        <TheirAlbumContent params={params} />
      </Suspense>
    </main>
  );
}

async function TheirAlbumContent({ params }: Pick<Props, "params">) {
  const { username: rawUsername, id } = await params;
  const username = normalizeUsername(rawUsername);
  const [album, person] = await Promise.all([getAlbumFromAddress(id), username ? getPerson(username) : null]);
  if (!album || !person) notFound();

  const myStatus = getMyAlbumStatus(album.id); // only for the buttons
  const theirs = await getAlbumRatings(person.userId, album.id);
  const songRatings = Object.values(theirs.tracks);
  const songAverage = songRatings.reduce((sum, rating) => sum + rating, 0) / songRatings.length;

  return (
    <article className="relative isolate flex min-w-0 flex-1 flex-col font-bold">
      {/* Says whose ratings these are. */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-linear-to-r from-[#7a2a78] to-[#4a2a8c] px-4 py-3 sm:px-6">
        <Link href={`/u/${person.username}`} className="flex min-w-0 items-center gap-3 hover:underline">
          <Avatar name={person.name} image={person.avatarUrl} className="size-9 shrink-0 ring-2 ring-ink" />
          <span className="min-w-0 truncate">You’re viewing {person.name}’s ratings</span>
        </Link>
        <Link href={`/album/${album.id}`} className="text-sm underline underline-offset-2">
          Go to my page for this album
        </Link>
      </div>

      <AlbumHeader album={album} />

      <div className="flex flex-col gap-6 px-4 py-6 sm:px-6">
        <AlbumActions album={album} status={myStatus} />

        <section aria-label={`${person.name}’s rating`} className="flex flex-col items-center gap-3 text-center">
          <Stars value={theirs.album ?? 0} size="lg" />
          <p>{theirs.album ? `${person.name} gave this ${describeRating(theirs.album)}.` : `${person.name} hasn’t rated this album.`}</p>
          {songRatings.length > 0 && (
            <p className="text-ink-soft">
              Song average: {Number(toStars(songAverage).toFixed(2))} stars across {plural(songRatings.length, "rated song")}.
            </p>
          )}
        </section>

        <Tracklist tracks={album.tracks} albumArtist={album.artist.name} theirs={{ name: person.name, ratings: theirs.tracks }} />
      </div>
    </article>
  );
}
