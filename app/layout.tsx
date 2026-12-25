import type { Metadata, Viewport } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Barlow_Condensed } from "next/font/google";
import localFont from "next/font/local";
import { LazyMotionProvider } from "@/components/motion/LazyMotionProvider";
import { ARRIVING_SCRIPT } from "@/lib/arriving";
import { SITE_URL } from "@/lib/constants";
import { LAUNCH_IN_SCRIPT } from "@/lib/launch/handoff";
import { LITE_SCRIPT } from "@/lib/lite";
import { THEME_SCRIPT } from "@/lib/theme";
import { ThemeGuard } from "@/components/layout/ThemeGuard";
import "./globals.css";

// Two families on every page: Inter for text (variable, one file, trimmed
// to the weights the site uses: app/fonts/README.md) and Barlow Condensed for
// headings and numbers, in the three weights the site uses. The Gazette serif and Bengali
// load only where they're used (lib/fonts.ts); mono labels use the system monospace.
const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});
const homeBody = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "400 800",
  variable: "--font-home",
  display: "swap",
});

const SITE_NAME = "NSU Games & Sports Club";
const SITE_DESCRIPTION =
  "The NSU Games & Sports Club: fixtures, results, squads and the people who run them.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
};

// Edge to edge on notched phones (content keeps clear of the notch and home bar through
// env(safe-area-inset-*) in globals.css). Zoom is never disabled.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b2524",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // No data-theme here: dark (the brand theme) is the :root default, and THEME_SCRIPT sets a
    // saved choice before first paint. ThemeGuard keeps it if React re-attaches <html>.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Data Saver or a low-memory phone: keep motion still (html[data-lite], lib/motion.ts). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LITE_SCRIPT }} />
        {/* Opened on a #section: jump there, then scroll smoothly. */}
        <script dangerouslySetInnerHTML={{ __html: ARRIVING_SCRIPT }} />
        {/* Arriving from the launch countdown: the page opens out of its closing colour. */}
        <script dangerouslySetInnerHTML={{ __html: LAUNCH_IN_SCRIPT }} />
      </head>
      {/* The old Geist variables still used in some class names now point at Inter and the
          system monospace, so those labels keep their look without loading Geist. */}
      <body
        className={`${display.variable} ${homeBody.variable} font-sans text-ink/95 antialiased`}
        style={{ ["--font-geist-sans" as string]: "var(--font-home)", ["--font-geist-mono" as string]: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" }}
      >
        <ThemeGuard />
        <LazyMotionProvider>{children}</LazyMotionProvider>
        {/* Real-user LCP, INP, CLS and TTFB by route, in Vercel's Speed Insights tab. */}
        <SpeedInsights />
      </body>
    </html>
  );
}
