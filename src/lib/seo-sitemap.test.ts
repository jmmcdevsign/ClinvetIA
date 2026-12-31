import { describe, expect, it } from "vitest"

import robots from "@/app/robots"
import sitemap from "@/app/sitemap"
import { seoLandings } from "./seo-landings"
import { BLOG_VISIBLE, blogPostPath, clinvetiaVideos, sortedVideos } from "./videos"

describe("sitemap SEO", () => {
  const entries = sitemap()
  const urls = entries.map((entry) => entry.url)

  it("usa solo el origen canónico www", () => {
    expect(urls.length).toBeGreaterThan(0)
    for (const url of urls) {
      expect(url.startsWith("https://www.clinvetia.com")).toBe(true)
    }
  })

  it("incluye todas las landings SEO y, si el blog es visible, sus posts", () => {
    for (const slug of Object.keys(seoLandings)) {
      expect(urls).toContain(`https://www.clinvetia.com/${slug}`)
    }
    if (BLOG_VISIBLE) {
      for (const video of clinvetiaVideos) {
        expect(urls).toContain(`https://www.clinvetia.com${blogPostPath(video)}`)
      }
      expect(urls).toContain("https://www.clinvetia.com/blog")
    } else {
      // Blog oculto hasta el primer post: ni índice ni posts en el sitemap.
      expect(urls).not.toContain("https://www.clinvetia.com/blog")
      for (const video of clinvetiaVideos) {
        expect(urls).not.toContain(`https://www.clinvetia.com${blogPostPath(video)}`)
      }
    }
    expect(urls).toContain("https://www.clinvetia.com/agencia-marketing-veterinaria")
  })

  it("no incluye rutas privadas ni duplicadas", () => {
    for (const url of urls) {
      expect(url).not.toMatch(/\/(admin|api|dashboard|login|bookings|contacts|users|audit|mail)(\/|$)/)
    }
    expect(new Set(urls).size).toBe(urls.length)
  })

  it("solo declara lastmod con fecha real (blog), sin fechas fijas antiguas", () => {
    const latest = sortedVideos()[0]
    const blogIndex = entries.find((entry) => entry.url.endsWith("/blog"))
    if (BLOG_VISIBLE) {
      expect(blogIndex?.lastModified).toEqual(new Date(latest.publishedAt))
    } else {
      expect(blogIndex).toBeUndefined()
      expect(latest).toBeDefined()
    }
    for (const entry of entries) {
      if (entry.lastModified) {
        expect(new Date(entry.lastModified).getTime()).toBeGreaterThan(
          new Date("2026-06-01").getTime(),
        )
      }
    }
  })
})

describe("robots SEO", () => {
  it("declara el sitemap canónico y bloquea zonas privadas", () => {
    const result = robots()
    expect(result.sitemap).toBe("https://www.clinvetia.com/sitemap.xml")
    const rules = Array.isArray(result.rules) ? result.rules[0] : result.rules
    const disallow = [rules?.disallow ?? []].flat()
    for (const path of ["/api/", "/admin", "/admin/", "/dashboard", "/login", "/calendar"]) {
      expect(disallow).toContain(path)
    }
    expect(disallow).not.toContain("/blog")
    expect(disallow).not.toContain("/demo")
  })
})
