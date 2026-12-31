import type { NextConfig } from "next";

import { BLOG_VISIBLE } from "./src/lib/videos";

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
      { source: "/videos", destination: BLOG_VISIBLE ? "/blog" : "/#video", permanent: true },
      // Blog oculto hasta el primer post: el vídeo de producto vive en la home.
      ...(BLOG_VISIBLE
        ? []
        : [
            { source: "/blog", destination: "/#video", permanent: false },
            { source: "/blog/:slug", destination: "/#video", permanent: false },
          ]),
    ];
  },
};

export default nextConfig;
