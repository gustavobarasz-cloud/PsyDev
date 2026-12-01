import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The app is fully static: one page, no server code, no API routes.
  // Vercel detects Next.js and builds it with no extra settings.
  poweredByHeader: false,
  images: { unoptimized: true },
  async rewrites() {
    // See scripts/sync-from-html.mjs: /img-v/<version>/x.webp serves /img/x.webp.
    return [{ source: "/img-v/:version/:path*", destination: "/img/:path*" }];
  },
  async headers() {
    return [
      {
        // Generated from index.html with a content hash in each file name.
        source: "/:dir(fonts|js|data)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // The page asks for pictures at /img-v/<version>/..., where the
        // version changes whenever any picture does, so they can be cached.
        source: "/img-v/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
