import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: path.resolve(__dirname, ".."),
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
