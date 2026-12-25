"use client";

// The top bar's search box, on every page except Home, which has its own in the middle.
import { usePathname } from "next/navigation";

import { SearchForm } from "@/components/search/search-form";

export function HeaderSearch() {
  return usePathname() === "/" ? null : <SearchForm inTopBar />;
}
