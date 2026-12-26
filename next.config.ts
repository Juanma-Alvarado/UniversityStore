import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Cada foto subida tiene un nombre único: la versión optimizada nunca cambia.
    // Si se reemplaza un archivo de public/products, hay que cambiarle el nombre.
    minimumCacheTTL: 60 * 60 * 24 * 31,
    // Fotos que se suben desde el panel /admin (Supabase Storage, bucket "catalog").
    remotePatterns: process.env.NEXT_PUBLIC_SUPABASE_URL
      ? [new URL(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/catalog/**`)]
      : [],
  },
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
