import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tautan tamu yang pendek: alifatimah.com/undangan/nama-pengantin. Halaman tetap (buat, admin, contoh) didahulukan.
  async rewrites() {
    return [
      { source: "/undangan/:slug((?!aisyah-ahmad$|aisyah-ahmad-noir$)[a-z0-9-]+)", destination: "/undangan/u/:slug" },
      { source: "/undangan/:slug([a-z0-9-]+)/tamu", destination: "/undangan/u/:slug/tamu" },
    ];
  },
  // Materi Wedding Kit dibaca dari file saat halaman diminta, jadi harus ikut ke server.
  outputFileTracingIncludes: { "/wedding-kit/materi/*": ["./content/wedding-kit/*.md"] },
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
