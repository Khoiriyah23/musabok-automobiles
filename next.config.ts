import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Off: Cache Components still has open bugs on Cloudflare (OpenNext)
  cacheComponents: false,
  // Staff photos are sent through the website, one at a time
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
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

// Lets `next dev` use Cloudflare bindings
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
