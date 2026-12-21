// The look of five stars filled to a rating (e.g. 3.5 of 5). Just a picture:
// star-rating.tsx wraps it to make it clickable; on its own it shows a rating
// that can't be changed (like on the My Albums page).
import { MAX_RATING } from "@/lib/rating";

export const STAR_SIZES = { xs: 14, sm: 22, md: 28, lg: 36 }; // px per star

/** `value` is 1–10 like the database (0 = empty), or in between for an average. `dim` shows it as a preview. */
export function Stars({ value, size, dim = false }: { value: number; size: keyof typeof STAR_SIZES; dim?: boolean }) {
  const star = STAR_SIZES[size];
  return (
    <span aria-hidden="true" className="relative block shrink-0" style={{ width: star * 5, height: star }}>
      {/* Two rows of the same five stars: dim ones underneath, and white
          ones on top, cut off at the rating. */}
      <span className="absolute inset-0 bg-ink-soft/30" style={starMask(star)} />
      <span
        className="absolute inset-y-0 left-0"
        style={{ ...starMask(star), width: `${(value / MAX_RATING) * 100}%`, background: "var(--ink)", opacity: dim ? 0.7 : 1 }}
      />
    </span>
  );
}

// A star shape, used as a stencil: the color behind it only shows through
// where the star is. The star sits in the middle of a slightly bigger square,
// which leaves a small gap between stars.
const STAR_SVG = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='-1.5 -1.5 27 27'><path d='M12 1.8l3.1 6.4 7 .9-5.1 4.9 1.3 7L12 17.6 5.7 21l1.3-7L1.9 9.1l7-.9z'/></svg>`;
const STAR_URL = `url("data:image/svg+xml,${encodeURIComponent(STAR_SVG)}")`;

function starMask(size: number): React.CSSProperties {
  return {
    maskImage: STAR_URL,
    maskSize: `${size}px ${size}px`,
    maskRepeat: "repeat-x",
    WebkitMaskImage: STAR_URL,
    WebkitMaskSize: `${size}px ${size}px`,
    WebkitMaskRepeat: "repeat-x",
  };
}
