import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
      },
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  transpilePackages: [
    "@dnd-kit/core",
    "@dnd-kit/sortable",
    "@dnd-kit/utilities",
    "@dnd-kit/modifiers",
  ],
  async rewrites() {
    const internalApiUrl = process.env.INTERNAL_API_URL || "http://localhost:8000";
    return [
      {
        source: "/storage/:path*",
        destination: `${internalApiUrl}/storage/:path*`,
      },
    ];
  },
};

export default nextConfig;
