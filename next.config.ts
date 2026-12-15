import type { NextConfig } from "next";

const staticPreview = process.env.CUECUP_STATIC_PREVIEW === "1";

const nextConfig: NextConfig = {
  ...(staticPreview
    ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
    : { cacheComponents: true, partialPrefetching: true }),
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
