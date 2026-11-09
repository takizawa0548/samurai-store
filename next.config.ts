import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // IPアドレス経由で開発サーバーにアクセスする場合のみ .env.local の DEV_ORIGIN で許可（開発時のみ有効）
  allowedDevOrigins: process.env.DEV_ORIGIN ? [process.env.DEV_ORIGIN] : [],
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
