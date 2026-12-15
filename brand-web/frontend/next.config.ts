import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // pdfmake đọc dữ liệu phông chữ bằng URL gốc của Node.js.
  serverExternalPackages: ["pdfmake"],
  experimental: { serverActions: { bodySizeLimit: "10mb" } },
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    remotePatterns: [
      { protocol: "http", hostname: "localhost" },
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
