import Image from "next/image";

// An album cover, loaded straight from Deezer's image servers.
// eager: load it straight away instead of when scrolled near. Use it for
// covers that are visible as soon as the page opens.
export function AlbumCover({
  src,
  title,
  size,
  eager = false,
}: {
  src: string;
  title: string;
  size: number;
  eager?: boolean;
}) {
  return (
    <Image
      src={src}
      alt={`Cover of ${title}`}
      width={size}
      height={size}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className="aspect-square w-full rounded-md object-cover shadow-[0_8px_24px_rgb(0_0_0/0.5)]"
    />
  );
}
