// The outer frame shared by every page: <html>, <body>, fonts, global styles.
import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import { Suspense, ViewTransition } from "react";

import { AccountTab } from "@/components/auth/user-status";
import { NewFollowerDot } from "@/components/follows/new-follower-dot";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteHeader } from "@/components/layout/site-header";

import "./globals.css";

// Next.js downloads the fonts at build time and serves them from our own site,
// so visitors' browsers never contact Google Fonts.
// Figtree: one clean, rounded sans for everything; titles use its heavy weights.
const figtree = Figtree({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Setlist",
  description: "A social music diary. Rate albums and songs, track listening, follow friends.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} h-full antialiased`}>
      {/* pb-24 on phones leaves room for the tab bar fixed to the bottom. */}
      <body className="flex min-h-full flex-col pb-24 md:pb-2">
        <SiteHeader />
        {/* The big dark panel every page sits on, inset from the black page on larger screens. */}
        <div className="flex flex-1 flex-col overflow-hidden bg-surface md:mx-2 md:rounded-lg">
          {/* Animates the page area whenever it changes (see "Page transitions" in globals.css). */}
          <ViewTransition default="page">{children}</ViewTransition>
        </div>
        {/* It highlights the current page, which is only known per visit. */}
        <Suspense fallback={null}>
          <MobileNav
            friendsDot={
              <Suspense fallback={null}>
                {/* On the top right corner of the icon. */}
                <NewFollowerDot className="top-4 left-[calc(50%+0.5rem)]" />
              </Suspense>
            }
            account={
              <Suspense fallback={<span className="size-8" />}>
                <AccountTab />
              </Suspense>
            }
          />
        </Suspense>
      </body>
    </html>
  );
}
