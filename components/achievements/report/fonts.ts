import { Anton } from "next/font/google";

// Display face for the match report: headline, fact values, pull quote, section heads.
// Until it arrives, "Anton Stand-in" (globals.css) shows the same words at the same width, so a
// heading keeps its lines. Next's own stand-in is sized for small letters and wraps capitals early.
export const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap", adjustFontFallback: false, fallback: ["Anton Stand-in", "Anton Stand-in Android"] });
