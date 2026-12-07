// Ratings: stored as whole numbers 1–10, shown as 0.5–5 stars.
// This file is the ONLY place that converts between the two.

export const MIN_RATING = 1;
export const MAX_RATING = 10;

/** Is this a rating the database accepts? (a whole number 1–10) */
export function isValidRating(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= MIN_RATING && (value as number) <= MAX_RATING;
}

/** 7 → 3.5 */
export function toStars(rating: number): number {
  return rating / 2;
}

/** 7 → "3.5 stars", 2 → "1 star" */
export function describeRating(rating: number): string {
  const stars = toStars(rating);
  return `${stars} ${stars === 1 ? "star" : "stars"}`;
}
