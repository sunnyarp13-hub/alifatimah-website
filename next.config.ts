import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tautan tamu yang pendek: alifatimah.com/undangan/nama-pengantin. Halaman tetap (buat, admin, contoh) didahulukan.
  async rewrites() {
    return [
      { source: "/undangan/:slug((?!aisyah-ahmad$|aisyah-ahmad-noir$)[a-z0-9-]+)", destination: "/undangan/u/:slug" },
      { source: "/undangan/:slug([a-z0-9-]+)/tamu", destination: "/undangan/u/:slug/tamu" },
    ];
  },
  // Subdomain 1 SHAF: shaf.alifatimah.com membuka halaman /shaf.
  async redirects() {
    return [{ source: "/", has: [{ type: "host", value: "shaf.alifatimah.com" }], destination: "/shaf", permanent: false }];
  },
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
