// "My Albums" down the left of the album page on wide screens, so you can
// jump between albums like a music app's library. Hidden on phones and
// tablets, where My Albums is one tap away in the bottom bar / top bar.
// Must be wrapped in <Suspense>: it checks who's signed in.
import Link from "next/link";

import { getCurrentUser } from "@/server/auth/session";
import { getMyAlbums } from "@/server/library/queries";

export async function LibrarySidebar({ currentAlbumId }: { currentAlbumId: number }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const albums = await getMyAlbums(user.id);

  return (
    <aside aria-label="My Albums" className="hidden w-80 shrink-0 flex-col gap-2 rounded-lg bg-raised/40 p-2 lg:flex">
      <Link href="/my-albums" className="px-2 pt-2 pb-1 font-bold hover:underline">
        My Albums
      </Link>
      {albums.length === 0 && <p className="px-2 text-sm text-ink-soft">Albums you add show up here.</p>}
      <ul className="flex flex-col">
        {albums.map((album, index) => {
          const current = album.id === currentAlbumId;
          return (
            <li key={album.id}>
              <Link
                href={`/album/${album.id}`}
                aria-current={current ? "page" : undefined}
                className={`flex items-center gap-3 rounded-md p-2 hover:bg-raised-hover ${current ? "bg-raised-hover" : ""}`}
              >
                {/* A plain <img> so the page waits for it (see album-cover.tsx). */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={album.coverThumbUrl} alt="" width={48} height={48} loading={index < 15 ? undefined : "lazy"} className="size-12 shrink-0 rounded" />
                <span className="flex min-w-0 flex-col">
                  <span className={`truncate text-[15px] font-semibold ${current ? "text-accent" : ""}`}>{album.title}</span>
                  <span className="truncate text-[13px] text-ink-soft">
                    {album.artistName} · {album.heardCount} of {album.trackCount} heard
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
