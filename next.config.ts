import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async redirects() {
    return [
      // Apex -> www permanente (308). Si el dominio en Vercel redirige antes
      // de llegar a la app, hay que marcarlo permanente también en el panel.
      {
        source: "/:path*",
        has: [{ type: "host", value: "clinvetia.com" }],
        destination: "https://www.clinvetia.com/:path*",
        permanent: true,
      },
      { source: "/videos", destination: "/blog", permanent: true },
    ];
  },
};

export default nextConfig;
