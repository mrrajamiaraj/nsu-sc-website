import { JetBrains_Mono } from "next/font/google";

// JetBrains Mono for small labels: the Gazette's datelines and the events archive's filter strip
// (sport caption, sort caption, year ruler). Pages that import it get the font; it is not
// preloaded, so it never competes with the text people read first.
export const monoFont = JetBrains_Mono({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-type", display: "swap", preload: false });
