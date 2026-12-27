import { describe, expect, it } from "vitest"
import { translateText } from "./i18n"
import { clinvetiaVideos } from "./videos"
import { formatBlogDate } from "@/components/marketing/blog-date"

describe("blog ES/EN", () => {
  it("translates blog index and article texts to English and back", () => {
    const [post] = clinvetiaVideos
    for (const text of [
      "Volver al blog",
      "Blog · Casos reales de clínica, paso a paso",
      "Leer el caso completo",
      "Artículos de la misma familia",
      post.title,
      post.description,
      ...(post.body ?? []),
    ]) {
      const en = translateText(text, "en")
      expect(en).not.toBe(text)
      expect(translateText(en, "es")).toBe(text)
    }
  })

  it("formats the article date in the selected language", () => {
    expect(formatBlogDate("2026-12-27", "es")).toContain("diciembre")
    expect(formatBlogDate("2026-12-27", "en")).toContain("December")
  })
})
