// /u/chris — someone's public profile: picture, name, bio, favourite albums, rated albums, and a Follow button.
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Avatar } from "@/components/auth/avatar";
import { FollowButton } from "@/components/follows/follow-button";
import { ProfileSkeleton } from "@/components/layout/skeletons";
import { AlbumCover } from "@/components/music/album-cover";
import { Stars } from "@/components/ratings/stars";
import { describeRating } from "@/lib/rating";
import { normalizeUsername } from "@/lib/username";
import { getCurrentUser } from "@/server/auth/session";
import { getFollowStatus } from "@/server/follows/queries";
import { getPublicProfile } from "@/server/profiles/queries";

export async function generateMetadata({ params }: PageProps<"/u/[username]">) {
  return { title: `@${(await params).username} · Setlist` };
}

export default function ProfilePage({ params }: PageProps<"/u/[username]">) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 p-6 pt-10">
      {/* The username comes from the address, so the content waits in Suspense. */}
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileContent params={params} />
      </Suspense>
    </main>
  );
}

async function ProfileContent({ params }: Pick<PageProps<"/u/[username]">, "params">) {
  const username = normalizeUsername((await params).username);
  const person = username ? await getPublicProfile(username) : null;
  if (!person) notFound();

  // The button only makes sense when you're signed in and looking at someone else.
  const user = await getCurrentUser();
  // Someone else's albums open with their ratings on them; your own open your normal album page.
  const albumPath = user?.id === person.userId ? "/album" : `/u/${person.username}/album`;
  const connection = user && user.id !== person.userId ? await getFollowStatus(user.id, person.userId) : null;

  return (
    <>
      <header className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <div className="neu-raised rounded-full p-1.5">
          <Avatar name={person.name} image={person.avatarUrl} className="size-24 text-4xl" />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-balance">{person.name}</h1>
          <p className="text-ink-soft">
            @{person.username}
            {connection?.followsYou && !connection.following && " · Follows you"}
          </p>
          {person.bio && <p className="mt-1 max-w-prose">{person.bio}</p>}
        </div>
        {connection && (
          <div className="sm:ml-auto">
            <FollowButton username={person.username} following={connection.following} followsYou={connection.followsYou} />
          </div>
        )}
      </header>

      <AlbumGrid title="Favourite albums" albums={person.favorites} albumPath={albumPath} empty="No favourites picked yet." eager />
      <AlbumGrid title={`Rated albums (${person.rated.length})`} albums={person.rated} albumPath={albumPath} empty="No albums rated yet." />
    </>
  );
}

type GridAlbum = { id: number; title: string; coverThumbUrl: string; artistName: string; rating?: number };

/** A titled grid of albums, with stars under the ones that carry a rating. `eager` loads the covers straight away. */
function AlbumGrid({ title, albums, albumPath, empty, eager = false }: { title: string; albums: GridAlbum[]; albumPath: string; empty: string; eager?: boolean }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xs font-semibold tracking-[0.12em] text-ink-soft uppercase">{title}</h2>
      {albums.length === 0 ? (
        <p className="text-sm text-ink-soft">{empty}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          {albums.map((album) => (
            <li key={album.id}>
              <Link href={`${albumPath}/${album.id}`} className="neu-key flex h-full flex-col gap-3 rounded-lg p-3">
                <AlbumCover src={album.coverThumbUrl} title={album.title} size={250} eager={eager} />
                <div className="flex flex-col gap-0.5 px-1 pb-1 text-sm">
                  <p className="line-clamp-2 font-semibold">{album.title}</p>
                  <p className="truncate text-ink-soft">{album.artistName}</p>
                  {album.rating && (
                    <div className="mt-1">
                      <Stars value={album.rating} size="sm" />
                      <span className="sr-only">{describeRating(album.rating)}</span>
                    </div>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
