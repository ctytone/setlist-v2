// Served as /manifest.webmanifest. Phones read it when you "Add to Home Screen":
// the name under the icon, which icon to use, and to open full-screen like an app.
// (iPhones use src/app/apple-icon.png instead; browser tabs use src/app/icon.png.)
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Setlist",
    short_name: "Setlist",
    description: "A social music diary. Rate albums and songs, track listening, follow friends.",
    start_url: "/",
    display: "standalone",
    background_color: "#1c1c1e", // matches the icon's background
    theme_color: "#221a33", // the site's dark plum
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
