import type { NextConfig } from "next";

const BACKEND_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://server-tdzj.onrender.com";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${BACKEND_URL}/api/v1/:path*`,
      },
      {
        source: "/cdn.js",
        destination: `${BACKEND_URL}/cdn.js`,
      },
      {
        source: "/ping",
        destination: `${BACKEND_URL}/ping`,
      },
    ];
  },
};

export default nextConfig;
