import bundleAnalyzer from "@next/bundle-analyzer";

// `ANALYZE=true next build` writes treemaps of the client and server bundles to .next/analyze.
const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === "true" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHost = supabaseUrl ? new URL(supabaseUrl).hostname : undefined;
const r2PublicUrl = process.env.R2_PUBLIC_URL;
const r2Host = r2PublicUrl ? new URL(r2PublicUrl).hostname : undefined;
// Custom domain on the bucket (e.g. media.nsusc.org); see lib/image-loader.ts.
const mediaUrl = process.env.NEXT_PUBLIC_MEDIA_URL;
const mediaHost = mediaUrl ? new URL(mediaUrl).hostname : undefined;

// Content Security Policy (security/REPORT.md, S-07). Pages are static and cached, so there
// is no per-request nonce: scripts are limited to this site ('unsafe-inline' covers Next's
// inline bootstrap, the theme script and JSON-LD). Public pages enforce the full policy. The
// admin and the Launch Night screen enforce only the rules that can't break anything and report
// the rest; switch them over once /api/csp-report (Vercel's logs) stays quiet.
const dev = process.env.NODE_ENV !== "production";
const imageHosts = [r2Host, mediaHost, "media.nsusc.org", supabaseHost].filter(Boolean).map((h) => `https://${h}`);
const unique = (xs) => [...new Set(xs)].join(" ");
const cspEnforced = ["frame-ancestors 'none'", "base-uri 'self'", "object-src 'none'", "form-action 'self'"].join("; ");
const cspFull = [
  "default-src 'self'",
  // Vercel Speed Insights: same-origin (/_vercel) in production, va.vercel-scripts.com in dev.
  `script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com https://challenges.cloudflare.com${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${unique(imageHosts)}`,
  `media-src 'self' blob: ${unique(imageHosts)}`,
  "font-src 'self' data:",
  // The photo hosts: the lightbox's Download fetches the picture.
  `connect-src 'self' https://va.vercel-scripts.com https://challenges.cloudflare.com ${unique(imageHosts)} ${supabaseHost ? `https://${supabaseHost} wss://${supabaseHost}` : ""}${dev ? " ws:" : ""}`,
  "frame-src 'self' https://www.openstreetmap.org https://challenges.cloudflare.com", // the login's Turnstile check
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
  "report-uri /api/csp-report",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  // "preload" only takes effect if the domain is submitted to hstspreload.org (REPORT.md).
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];
const reportOnly = [
  { key: "Content-Security-Policy", value: cspEnforced },
  { key: "Content-Security-Policy-Report-Only", value: cspFull },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // This folder is the project, whatever lockfiles sit in the folders above it.
  outputFileTracingRoot: import.meta.dirname,
  images: {
    // No optimizer (it burned through Vercel's free Image Optimization quota). Every upload is
    // stored at several widths instead and lib/image-loader.ts picks the right one, so <Image>
    // srcsets point straight at the files in R2.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    deviceSizes: [320, 640, 960, 1280, 1920],
    imageSizes: [48, 96, 160, 240],
    remotePatterns: [
      ...(supabaseHost ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }] : []),
      ...(r2Host ? [{ protocol: "https", hostname: r2Host, pathname: "/**" }] : []),
      ...(mediaHost ? [{ protocol: "https", hostname: mediaHost, pathname: "/**" }] : []),
    ],
  },
  experimental: {
    // Default is 1MB — too small for 10MB image uploads via Server Actions.
    serverActions: {
      bodySizeLimit: "12mb",
    },
  },
  async headers() {
    return [
      // Pages and everything else get all of them; the files in /_next/static only the two that
      // apply to a file (the rest are read on pages alone).
      { source: "/((?!_next/static/).*)", headers: securityHeaders },
      { source: "/_next/static/:path*", headers: securityHeaders.filter((h) => ["X-Content-Type-Options", "Strict-Transport-Security"].includes(h.key)) },
      // Not on /_next/static either: it added 1 KB to each of the thirty or so files a page loads.
      { source: "/((?!admin(?:/|$)|launch(?:/|$)|_next/static/).*)", headers: [{ key: "Content-Security-Policy", value: cspFull }] },
      { source: "/admin/:path*", headers: reportOnly },
      // Launch Control shows the countdown in a frame: this one page may be framed, by this site only.
      {
        source: "/launch",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: cspEnforced.replace("frame-ancestors 'none'", "frame-ancestors 'self'") },
          { key: "Content-Security-Policy-Report-Only", value: cspFull.replace("frame-ancestors 'none'", "frame-ancestors 'self'") },
        ],
      },
    ];
  },
};

export default withBundleAnalyzer(nextConfig);
