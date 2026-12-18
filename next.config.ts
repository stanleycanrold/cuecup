import type { NextConfig } from "next";

// Legacy preview flag from the static-preview branch (see README).
// Current main deliberately does not use this value to change the output mode.
const staticPreview = process.env.CUECUP_STATIC_PREVIEW === "1";

const nextConfig: NextConfig = {
  // The Docker release copies .next/standalone and runs its server.js; the
  // Tunnel forwards HTTP to that Node process. Static output would remove the
  // server needed by the account, upload, and order routes.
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
