"use client";

// The tab bar fixed to the bottom of the screen on phones (hidden from tablet
// width up, where the links sit in the top bar instead). Thumbs reach the
// bottom of a phone more easily than the top, which is why music apps use one.
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const tabs: { href: string; label: string; icon: ReactNode }[] = [
  { href: "/", label: "Home", icon: <path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z" /> },
  { href: "/search", label: "Search", icon: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></> },
  { href: "/my-albums", label: "My Albums", icon: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="12" cy="12" r="4" /></> },
  { href: "/stats", label: "Stats", icon: <path d="M5 20V10M12 20V4M19 20v-7" /> },
];

// Its own view-transition name keeps it still, and drawn above the page, while pages animate.
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 flex [view-transition-name:mobile-nav] border-t border-raised bg-page/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {tabs.map((tab) => {
        const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${active ? "text-ink" : "text-ink-soft"}`}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {tab.icon}
            </svg>
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
