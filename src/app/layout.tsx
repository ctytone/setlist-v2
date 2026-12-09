// The outer frame shared by every page: <html>, <body>, fonts, global styles.
import type { Metadata } from "next";
import { Onest, Unbounded } from "next/font/google";
import { ViewTransition } from "react";

import { SiteHeader } from "@/components/layout/site-header";

import "./globals.css";

// Next.js downloads the fonts at build time and serves them from our own site,
// so visitors' browsers never contact Google Fonts.
// Unbounded: wide, rounded letters for the logo and big titles (matches the
// soft, molded look). Onest: plain and easy to read for everything else.
const display = Unbounded({ variable: "--font-display-face", subsets: ["latin"] });
const body = Onest({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Setlist",
  description: "A social music diary. Rate albums and songs, track listening, follow friends.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        {/* Animates the page area whenever it changes (see "Page transitions" in globals.css). */}
        <ViewTransition default="page">{children}</ViewTransition>
      </body>
    </html>
  );
}
