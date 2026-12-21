import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export", // plain static files in /out, no server needed
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
