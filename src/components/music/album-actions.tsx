// The buttons on an album page: Open in Spotify, My Albums and Listenlist.
// They always change YOUR lists, also when you're looking at someone else's ratings.
import { ListenlistButton } from "@/components/library/listenlist-button";
import { MyAlbumsButton } from "@/components/library/my-albums-button";
import type { Album } from "@/server/music/albums";
import type { MyAlbumStatus } from "@/server/ratings/queries";

import { SpotifyButton } from "./spotify-button";

export function AlbumActions({ album, status }: { album: Album; status: Promise<MyAlbumStatus> }) {
  return (
    // Same-size buttons, centered on the page: Spotify and My Albums side by side, Listenlist below.
    <div className="w-full">
      <div className="mx-auto flex max-w-92 flex-wrap justify-center gap-2 text-sm/6 *:w-[calc(50%-0.25rem)]">
        <div className="flex flex-col">
          <SpotifyButton album={{ id: album.id, title: album.title, artistName: album.artist.name, spotifyUrl: album.spotifyUrl }} />
        </div>
        <MyAlbumsButton status={status} albumId={album.id} />
        <AlbumListenlistButton status={status} deezerId={album.deezerId} title={album.title} />
      </div>
    </div>
  );
}

// Only for albums that aren't in My Albums yet.
async function AlbumListenlistButton({ status, deezerId, title }: { status: Promise<MyAlbumStatus>; deezerId: number; title: string }) {
  const mine = await status;
  if (!mine.signedIn || mine.inMyAlbums) return null;
  return <ListenlistButton deezerId={deezerId} title={title} onListenlist={mine.onListenlist} />;
}
