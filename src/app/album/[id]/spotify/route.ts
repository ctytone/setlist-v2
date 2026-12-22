// /album/42/spotify — sends you to the album on Spotify. The album page links
// here until we know the exact address; the first click looks it up and saves it.
import { eq } from "drizzle-orm";

import { spotifySearchUrl } from "@/lib/spotify";
import { db } from "@/server/db";
import { albums } from "@/server/db/schema";
import { findAndSaveSpotifyUrl } from "@/server/music/spotify";

export async function GET(_request: Request, { params }: RouteContext<"/album/[id]/spotify">) {
  const { id } = await params;
  const album = /^\d{1,9}$/.test(id)
    ? await db.query.albums.findFirst({
        where: eq(albums.id, Number(id)),
        columns: { id: true, title: true, upc: true, spotifyUrl: true },
        with: { artist: { columns: { name: true } } },
      })
    : undefined;
  if (!album) return new Response("Album not found.", { status: 404 });

  const url = album.spotifyUrl || (album.upc && (await findAndSaveSpotifyUrl({ ...album, upc: album.upc })));
  return Response.redirect(url || spotifySearchUrl(album.artist.name, album.title), 302);
}
