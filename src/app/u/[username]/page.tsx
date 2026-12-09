// /u/chris — someone's public profile: picture, name, bio, favourite albums.
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Avatar } from "@/components/auth/avatar";
import { AlbumCover } from "@/components/music/album-cover";
import { normalizeUsername } from "@/lib/username";
import { getPublicProfile } from "@/server/profiles/queries";

export async function generateMetadata({ params }: PageProps<"/u/[username]">) {
  return { title: `@${(await params).username} · Setlist` };
}

export default function ProfilePage({ params }: PageProps<"/u/[username]">) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 p-6 pt-10">
      {/* The username comes from the address, so the content waits in Suspense. */}
      <Suspense fallback={<p className="text-ink-soft">Loading profile…</p>}>
        <ProfileContent params={params} />
      </Suspense>
    </main>
  );
}

async function ProfileContent({ params }: Pick<PageProps<"/u/[username]">, "params">) {
  const username = normalizeUsername((await params).username);
  const person = username ? await getPublicProfile(username) : null;
  if (!person) notFound();

  return (
    <>
      <header className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <div className="neu-raised rounded-full p-1.5">
          <Avatar name={person.name} image={person.avatarUrl} className="size-24 text-4xl" />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-balance">{person.name}</h1>
          <p className="text-ink-soft">@{person.username}</p>
          {person.bio && <p className="mt-1 max-w-prose">{person.bio}</p>}
        </div>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-xs font-semibold tracking-[0.12em] text-ink-soft uppercase">Favourite albums</h2>
        {person.favorites.length === 0 ? (
          <p className="text-sm text-ink-soft">No favourites picked yet.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-5 sm:grid-cols-4">
            {person.favorites.map((album) => (
              <li key={album.id}>
                <Link href={`/album/${album.id}`} className="neu-key flex h-full flex-col gap-3 rounded-[22px] p-3">
                  <AlbumCover src={album.coverThumbUrl} title={album.title} size={250} eager />
                  <div className="flex flex-col gap-0.5 px-1 pb-1 text-sm">
                    <p className="line-clamp-2 font-semibold">{album.title}</p>
                    <p className="truncate text-ink-soft">{album.artistName}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
