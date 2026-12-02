// The outer frame shared by every page: <html>, <body>, fonts, global styles.
import type { Metadata } from "next";
import { Geist } from "next/font/google";

import { SiteHeader } from "@/components/layout/site-header";

import "./globals.css";

// Next.js downloads the font at build time and serves it from our own site,
// so visitors' browsers never contact Google Fonts.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Setlist",
  description: "A social music diary. Rate albums and songs, track listening, follow friends.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
