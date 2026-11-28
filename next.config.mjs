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

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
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
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default withBundleAnalyzer(nextConfig);
