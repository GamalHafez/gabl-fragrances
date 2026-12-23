import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/cloox0h9/**",
      },
    ],
  },
  allowedDevOrigins: ["192.168.1.5", "192.168.1.8"],
};

export default nextConfig;
