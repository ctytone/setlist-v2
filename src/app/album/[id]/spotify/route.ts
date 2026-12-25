// /album/42/spotify — sends you to the album on Spotify. The album page links here until we
// know the exact address; the first visit looks it up and saves it.
// /album/42/spotify?json — just answers with the address (or null). The album page asks for it as it opens.
import { eq } from "drizzle-orm";

import { spotifySearchUrl } from "@/lib/spotify";
import { db } from "@/server/db";
import { albums } from "@/server/db/schema";
import { findAndSaveSpotifyUrl } from "@/server/music/spotify";

export async function GET(request: Request, { params }: RouteContext<"/album/[id]/spotify">) {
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
  if (new URL(request.url).searchParams.has("json")) {
    // shortcut: albums with no match are looked up again after an hour, per visitor; save "no match" if MusicBrainz starts refusing us.
    return Response.json({ url: url || null }, { headers: { "Cache-Control": "private, max-age=3600" } });
  }
  return Response.redirect(url || spotifySearchUrl(album.artist.name, album.title), 302);
}
