import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";

export const nextConfiguration: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [92], deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 2400, 2600] },
};

export default createMDX()(nextConfiguration);
