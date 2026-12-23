import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The build guide (/dalil) opens to the public with its campaign: delete this
  // line's condition on launch day. Previews and local runs always show it.
  env: { GUIDE_LIVE: process.env.VERCEL_ENV === "production" ? "" : "1" },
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
