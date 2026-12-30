import type { MetadataRoute } from "next"

import { SITE_URL } from "@/lib/site-url"

const host = new URL(SITE_URL).hostname

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin", "/admin/", "/dashboard", "/bookings", "/contacts", "/users", "/audit", "/mail", "/login", "/calendar", "/demo-playbook", "/estadisticas"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host,
  }
}
