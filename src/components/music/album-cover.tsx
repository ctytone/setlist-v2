import Image from "next/image";

// An album cover, loaded straight from Deezer's image servers.
// Sits in a shallow well pressed into the surface, like a record in a tray.
// eager: load it straight away instead of when scrolled near. Use it for
// covers that are visible as soon as the page opens.
export function AlbumCover({ src, title, size, eager = false }: { src: string; title: string; size: number; eager?: boolean }) {
  return (
    <div className="neu-inset rounded-[18px] p-2">
      <Image
        src={src}
        alt={`Cover of ${title}`}
        width={size}
        height={size}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        className="aspect-square w-full rounded-xl object-cover"
      />
    </div>
  );
}
