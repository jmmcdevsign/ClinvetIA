import type { MetadataRoute } from "next"

import { SITE_URL } from "@/lib/site-url"
import { BLOG_VISIBLE, blogPostPath, clinvetiaVideos, sortedVideos } from "@/lib/videos"

const routes = [
  { path: "", changeFrequency: "weekly" as const, priority: 1 },
  { path: "/demo", changeFrequency: "monthly" as const, priority: 0.9 },
  { path: "/precios", changeFrequency: "monthly" as const, priority: 0.9 },
  { path: "/calculadora", changeFrequency: "monthly" as const, priority: 0.9 },
  { path: "/contacto", changeFrequency: "monthly" as const, priority: 0.9 },
  { path: "/solucion", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/como-funciona", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/escenarios", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/agencia-marketing-veterinaria", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/faqs", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/software-veterinario-con-ia", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/automatizacion-clinica-veterinaria", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/gestion-de-citas-veterinarias", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/triaje-veterinario-con-ia", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/chatbot-para-clinicas-veterinarias", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/recordatorios-veterinarios-automaticos", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/captacion-de-leads-para-clinicas-veterinarias", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/marketing-digital-para-veterinarios", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/seguimiento-comercial-para-clinicas-veterinarias", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/conversion-de-leads-veterinarios", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/whatsapp-para-clinicas-veterinarias", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/automatizacion-de-leads-veterinarios", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/embudo-de-citas-veterinarias", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/crm-para-clinicas-veterinarias", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/whatsapp-business-para-veterinarias", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/seguimiento-postoperatorio-veterinario", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/recepcion-veterinaria-con-ia", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/blog", changeFrequency: "weekly" as const, priority: 0.85 },
  { path: "/recursos-ia-veterinaria", changeFrequency: "weekly" as const, priority: 0.85 },
  { path: "/privacy", changeFrequency: "yearly" as const, priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly" as const, priority: 0.3 },
  { path: "/security", changeFrequency: "yearly" as const, priority: 0.4 },
  { path: "/cookies", changeFrequency: "yearly" as const, priority: 0.3 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const latestPost = sortedVideos()[0]
  // Blog oculto hasta el primer post: fuera del sitemap.
  const visibleRoutes = routes.filter((route) => BLOG_VISIBLE || route.path !== "/blog")
  const posts = (BLOG_VISIBLE ? clinvetiaVideos : []).map((video) => ({
    url: `${SITE_URL}${blogPostPath(video)}`,
    lastModified: new Date(video.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }))
  return [
    ...visibleRoutes.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      // Sin fecha de modificación fiable por página no se declara lastmod:
      // Google lo ignora (o desconfía) si es fijo o no refleja cambios reales.
      // El índice del blog sí tiene fecha real: la del último post publicado.
      ...(route.path === "/blog" && latestPost
        ? { lastModified: new Date(latestPost.publishedAt) }
        : {}),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...posts,
  ]
}
