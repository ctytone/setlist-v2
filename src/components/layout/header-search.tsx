"use client";

// Shows the top bar's search box on every page except Home, which has its own in the middle.
// data-off-home tells the CSS we're not on Home, even when there's no search box (signed out).
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function HeaderSearch({ children }: { children: ReactNode }) {
  return usePathname() === "/" ? null : <div data-off-home>{children}</div>;
}
