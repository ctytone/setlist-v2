// /album/deezer/302127 — where search results link to.
// Saves the album to our database if it's new, then sends the visitor on to
// the real album page at /album/<our id>. Already-saved albums skip straight there.
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { AlbumSkeleton } from "@/components/layout/skeletons";
import { DeezerError } from "@/server/deezer";
import { saveAlbumFromDeezer } from "@/server/music/albums";

export const metadata = { title: "Opening album · Setlist" };

export default function OpenDeezerAlbumPage({ params }: PageProps<"/album/deezer/[deezerId]">) {
  return (
    <main className="flex w-full flex-1 flex-col">
      <Suspense fallback={<AlbumSkeleton sidebar />}>
        <SaveAndRedirect params={params} />
      </Suspense>
    </main>
  );
}

// Returns "never": it always ends by redirecting (or showing "not found"),
// so it never actually renders anything itself.
async function SaveAndRedirect({ params }: Pick<PageProps<"/album/deezer/[deezerId]">, "params">): Promise<never> {
  const { deezerId } = await params;
  if (!/^\d{1,15}$/.test(deezerId)) notFound(); // must be a plain number

  let albumId: number;
  try {
    albumId = await saveAlbumFromDeezer(Number(deezerId));
  } catch (error) {
    if (error instanceof DeezerError && error.notFound) notFound();
    throw error; // anything else shows the error page
  }
  redirect(`/album/${albumId}`);
}
