// Served as /robots.txt: rules for search engine crawlers.
// Search results are endless and the /album/deezer/... links save albums, so
// crawlers should skip both. Saved album pages are fine to crawl.
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: ["/search", "/album/deezer/", "/my-albums", "/stats", "/account", "/api/"] },
  };
}
