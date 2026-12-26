import type { MetadataRoute } from "next";

// Add-to-home-screen name and colours: the club's deep teal, the crest as the icon.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NSU Games & Sports Club",
    short_name: "NSU SC",
    description: "The NSU Games & Sports Club: fixtures, results, squads and the people who run them.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b2524",
    theme_color: "#0b2524",
    icons: [
      { src: "/icon.png", sizes: "192x192", type: "image/png" },
      { src: "/images/branding/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
