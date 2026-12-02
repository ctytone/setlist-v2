import Image from "next/image";

// An album cover, loaded straight from Deezer's image servers.
export function AlbumCover({ src, title, size }: { src: string; title: string; size: number }) {
  return (
    <Image
      src={src}
      alt={`Cover of ${title}`}
      width={size}
      height={size}
      className="aspect-square w-full rounded-md bg-zinc-200 object-cover dark:bg-zinc-800"
    />
  );
}
