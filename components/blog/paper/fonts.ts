import { JetBrains_Mono, Playfair_Display, UnifrakturCook } from "next/font/google";
import { newsFont } from "@/lib/fonts";

// The Gazette's type, loaded only on blog pages. Blackletter for the nameplate alone, Playfair
// for headlines and decks, JetBrains Mono for datelines and labels. Body text is Newsreader
// (--font-news, lib/fonts.ts: it loads only with the Gazette, here and on the homepage).
const masthead = UnifrakturCook({ weight: "700", subsets: ["latin"], variable: "--font-masthead", display: "swap" });
const headline = Playfair_Display({ weight: ["400", "700", "900"], style: ["normal", "italic"], subsets: ["latin"], variable: "--font-head", display: "swap" });
// Datelines and labels only: not preloaded, so it never competes with the headline face.
// Until it arrives a system face with the same letter width stands in (GazetteMono, globals.css),
// so no line rewraps.
const typewriter = JetBrains_Mono({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-type", display: "swap", preload: false, adjustFontFallback: false, fallback: ["GazetteMono", "monospace"] });

export const gazetteFonts = `${masthead.variable} ${headline.variable} ${typewriter.variable} ${newsFont.variable}`;
