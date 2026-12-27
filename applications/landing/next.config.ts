import type { NextConfig } from "next";

export const nextConfiguration: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [88] },
};

export default nextConfiguration;
