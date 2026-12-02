import type { NextConfig } from "next";

// Extra protections the browser applies to every page we send.
const securityHeaders = [
  // Don't let other websites show Setlist inside a hidden frame. Stops
  // "clickjacking", where a fake page tricks you into clicking our buttons.
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" }, // same thing, for older browsers
  // Make the browser trust the file type we declare instead of guessing it.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // When following a link to another site, only tell it "came from setlist",
  // never the full page address.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // We never use the camera, mic or location, so switch them off entirely.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Newer Next.js caching model: pages are static by default and we opt
  // into dynamic or cached data explicitly. Recommended for new apps.
  cacheComponents: true,
  partialPrefetching: true,

  // Don't advertise "X-Powered-By: Next.js" to every visitor.
  poweredByHeader: false,

  // Album covers come straight from Deezer, which already offers each cover in
  // several sizes (250px, 500px, ...). Skipping Vercel's image resizing keeps
  // us clear of its monthly free-plan limit.
  images: { unoptimized: true },

  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
