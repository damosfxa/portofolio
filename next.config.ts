import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Gambar proyek, sertifikat, dan karya klien disimpan di Supabase Storage.
    remotePatterns: [new URL("https://hjzqbugelzeppvdadioi.supabase.co/storage/v1/object/public/**")],
  },
};

export default nextConfig;
