import { Newsreader } from "next/font/google";
import localFont from "next/font/local";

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

// Bengali for the footer line and the Contact form's language note: Noto Sans Bengali (OFL) cut
// down to the glyphs those strings use, at the one weight they're set in (400), plus printable
// ASCII for the Latin inside them. 8.5 KB instead of two Google files (131 KB) on every page.
// Made with fontTools (instancer + subsetter, all layout features kept for conjuncts). After
// adding Bengali text anywhere, rebuild it: see app/fonts/README.md.
export const banglaFont = localFont({
  src: "../app/fonts/noto-sans-bengali-subset.woff2",
  weight: "400",
  variable: "--font-bangla",
  display: "swap",
  preload: false,
});
