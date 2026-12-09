// A round profile picture: the one you uploaded on /account, or else the first
// letter of your name on the brand gradient.
// A plain <img>, not next/image: the picture is already small and square.
export function Avatar({ name, image, className = "" }: { name: string; image?: string | null; className?: string }) {
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={image} alt="" className={`rounded-full object-cover ${className}`} />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`grid place-items-center rounded-full font-semibold text-white ${className}`}
      style={{ background: "var(--brand)" }}
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
