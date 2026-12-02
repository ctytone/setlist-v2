import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Newer Next.js caching model: pages are static by default and we opt
  // into dynamic or cached data explicitly. Recommended for new apps.
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
