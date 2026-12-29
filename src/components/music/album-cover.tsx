// An album cover, loaded straight from Deezer's image servers.
// eager: load it straight away instead of when scrolled near. Use it for
// covers that are visible as soon as the page opens.
// It pops in, and is a gray square until the picture has loaded.
// A plain <img>, not next/image: React holds a new page back briefly (up to half a
// second) so its covers appear with it, but skips images that next/image manages.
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
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`Cover of ${title}`}
      width={size}
      height={size}
      loading={eager ? undefined : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className="cover-pop aspect-square bg-ink/10 w-full rounded-md object-cover shadow-[0_8px_24px_rgb(0_0_0/0.5)]"
    />
  );
}
