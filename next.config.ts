import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async redirects() {
    return [{ source: "/videos", destination: "/blog", permanent: true }];
  },
};

export default nextConfig;
