import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    // Medios con nombres estables: cache de una semana y revalidación en segundo plano.
    const mediaCache = "public, max-age=604800, stale-while-revalidate=86400";
    return ["/frames/:path*", "/proyectos/:path*", "/brand/:path*"].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: mediaCache }],
    }));
  },
};

export default nextConfig;
