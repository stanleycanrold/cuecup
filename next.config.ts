import type { NextConfig } from "next";

const staticPreview = process.env.CUECUP_STATIC_PREVIEW === "1";

const nextConfig: NextConfig = {
  // Node server inside the Docker image. Cloudflare Tunnel proxies to it.
  output: "standalone",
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
};

export default nextConfig;
