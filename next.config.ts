import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The app is fully static: one page, no server code, no API routes.
  // Vercel detects Next.js and builds it with no extra settings.
  poweredByHeader: false,
  images: { unoptimized: true },
  async headers() {
    return [
      {
        // Generated from index.html with a content hash in each file name.
        source: "/:dir(fonts|js|data)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // Pictures keep their names, so a replaced picture shows within a day.
        source: "/img/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
