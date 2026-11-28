import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        condition: { not: "foreign" },
        loaders: [
          {
            loader: "@tailwindcss/turbopack",
            options: {
              base: __dirname,
            },
          },
        ],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
