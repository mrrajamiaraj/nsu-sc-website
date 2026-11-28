import { Newsreader, Noto_Sans_Bengali } from "next/font/google";

// Fonts that only some pages need. Loaded by the components that use them (next/font adds the
// files to those pages only), not by the root layout.

// Newspaper serif: the homepage Gazette section and the blog. Not preloaded: on the homepage
// the Gazette is far below the fold, and preloading it there held up the first paint.
export const newsFont = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-news",
  display: "swap",
  preload: false,
});

// Bengali script for one line on the Contact form ("বাংলা"). Not preloaded: it is a few glyphs
// below the fold.
export const banglaFont = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-bangla",
  display: "swap",
  preload: false,
});
