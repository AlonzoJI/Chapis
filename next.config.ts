import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  async redirects() {
    return [
      // The Statloom essay's first URL, from before it was renamed Phantom Commits.
      {
        source: "/writing/when-a-database-commits-but-your-application-thinks-it-failed",
        destination: "/writing/phantom-commits",
        permanent: true,
      },
    ];
  },
  images: {
    // 85 is used for the full-screen paintings (opening screen and idle gallery).
    qualities: [75, 85],
    // AVIF where the browser supports it, WebP otherwise, at responsive widths.
    formats: ["image/avif", "image/webp"],
    // Hero images for the Writing posts that are hosted elsewhere.
    remotePatterns: [
      new URL("https://damassets.autodesk.net/content/dam/**"),
      new URL("https://www.lefoodist.com/images/**"),
      new URL("https://www.cincinnati.com/gcdn/**"),
    ],
  },
};

export default nextConfig;
