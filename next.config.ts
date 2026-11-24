import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The app is fully static: one page, no server code, no API routes.
  // Vercel detects Next.js and builds it with no extra settings.
  poweredByHeader: false,
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: "/:dir(img|fonts|js|data)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;
