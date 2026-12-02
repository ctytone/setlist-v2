"use client"; // reads the current page address in the browser

import Link from "next/link";
import { usePathname } from "next/navigation";

// A header link shaped like a hardware key. The page you're on shows as
// "pressed in" (aria-current also tells screen readers it's the current page).
export function NavKey({ href, children }: { href: string; children: React.ReactNode }) {
  const active = usePathname() === href;
  return <NavKeyLink href={href} active={active}>{children}</NavKeyLink>;
}

// The same key without the "which page am I on?" check. Shown while the page
// address isn't known yet (see the Suspense in site-header.tsx).
export function NavKeyLink({ href, active = false, children }: { href: string; active?: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="neu-key rounded-full px-4 py-1.5 text-sm font-medium"
    >
      {children}
    </Link>
  );
}
