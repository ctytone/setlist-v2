"use client"; // runs in the browser: it reacts to the mouse and keyboard

import { useState } from "react";

import { describeRating, MAX_RATING } from "@/lib/rating";

import { Stars, STAR_SIZES } from "./stars";

// Five stars you can set in half-star steps. Works with:
//   mouse/touch  hover to preview, click to set, click your current rating to clear it
//   keyboard     arrows step half a star, 1–5 jump to whole stars, Delete clears
// It's one "slider" for screen readers and one stop for the Tab key, instead
// of ten tiny buttons per song.
//
// `value` is 1–10 (or null for "not rated"), the same as the database.

export function StarRating({
  value,
  onChange,
  label,
  size = "md",
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  label: string;
  size?: keyof typeof STAR_SIZES;
}) {
  const [hover, setHover] = useState<number | null>(null);

  // Which rating is under the pointer: the left half of a star is x.5, the right half x.0.
  function ratingAt(event: React.PointerEvent | React.MouseEvent) {
    const box = event.currentTarget.getBoundingClientRect();
    const fraction = (event.clientX - box.left) / box.width;
    return Math.min(MAX_RATING, Math.max(1, Math.ceil(fraction * MAX_RATING)));
  }

  function handleClick(event: React.MouseEvent) {
    const clicked = ratingAt(event);
    onChange(clicked === value ? null : clicked);
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    const current = value ?? 0;
    let next: number | null | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = Math.min(MAX_RATING, current + 1);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = current - 1 >= 1 ? current - 1 : null;
    else if (event.key === "Home") next = 1;
    else if (event.key === "End") next = MAX_RATING;
    else if (event.key === "Delete" || event.key === "Backspace" || event.key === "0") next = null;
    else if (/^[1-5]$/.test(event.key)) next = Number(event.key) * 2;
    if (next === undefined) return; // some other key: let the browser handle it
    event.preventDefault(); // stop arrow keys from scrolling the page
    onChange(next);
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={MAX_RATING}
      aria-valuenow={value ?? 0}
      aria-valuetext={value ? describeRating(value) : "Not rated"}
      onPointerMove={(event) => setHover(ratingAt(event))}
      onPointerLeave={() => setHover(null)}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      // The padding makes the stars easier to tap without taking up more room.
      className="relative -my-2 shrink-0 cursor-pointer rounded-md py-2"
    >
      <Stars value={hover ?? value ?? 0} size={size} dim={hover !== null && hover !== value} />
    </div>
  );
}
