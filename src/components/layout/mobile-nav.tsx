"use client";

// The tab bar fixed to the bottom of the screen on phones (hidden from tablet
// width up, where the links sit in the top bar instead). Thumbs reach the
// bottom of a phone more easily than the top, which is why music apps use one.
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const tabs: { href: string; label: string; icon: ReactNode }[] = [
  { href: "/", label: "Home", icon: <path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z" /> },
  { href: "/my-albums", label: "My Albums", icon: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="12" cy="12" r="4" /></> },
  { href: "/friends", label: "Friends", icon: <><circle cx="9" cy="8" r="4" /><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3" /></> },
  { href: "/stats", label: "Stats", icon: <path d="M5 20V10M12 20V4M19 20v-7" /> },
];

const tabClass = "group relative flex min-h-16 flex-1 items-center justify-center";

// The extra 1rem below the icons keeps them clear of the iPhone swipe bar.
// Its own view-transition name keeps it still, and drawn above the page, while pages animate.
// `account` is the inside of the last tab, `friendsDot` the red dot on Friends. Both need the login, which only the server can check, so the layout passes them in.
export function MobileNav({ account, friendsDot }: { account: ReactNode; friendsDot: ReactNode }) {
  const pathname = usePathname();
  const onAccount = pathname.startsWith("/account");

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 flex [view-transition-name:mobile-nav] border-t border-raised bg-page/95 pb-[calc(env(safe-area-inset-bottom)+1rem)] backdrop-blur md:hidden"
    >
      {tabs.map((tab) => {
        // Search results belong to Home, where searches start.
        const active = tab.href === "/" ? pathname === "/" || pathname === "/search" : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`${tabClass} ${active ? "text-ink" : "text-ink/50"}`}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {tab.icon}
            </svg>
            {/* Icons only on screen; screen readers still get the name. */}
            <span className="sr-only">{tab.label}</span>
            {tab.href === "/friends" && friendsDot}
          </Link>
        );
      })}
      <Link
        href="/account"
        aria-current={onAccount ? "page" : undefined}
        className={`${tabClass} ${onAccount ? "text-ink" : "text-ink/50"}`}
      >
        {account}
      </Link>
    </nav>
  );
}
