import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Off: Cache Components still has open bugs on Cloudflare (OpenNext)
  cacheComponents: false,
  // Sanity and Unsplash resize the photos, so each screen gets the right size
  images: { loader: "custom", loaderFile: "./src/lib/photo-size.ts" },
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
