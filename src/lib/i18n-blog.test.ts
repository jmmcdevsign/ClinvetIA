import { describe, expect, it } from "vitest"
import { translateText } from "./i18n"
import { clinvetiaVideos } from "./videos"
import { BlogDate, formatBlogDate } from "@/components/marketing/blog-date"
import { render, screen } from "@testing-library/react"
import React from "react"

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

  it("renders the date element with its ISO value", () => {
    render(React.createElement(BlogDate, { isoDate: "2026-12-27" }))
    const time = screen.getByText(/diciembre/)
    expect(time.tagName).toBe("TIME")
    expect(time).toHaveAttribute("dateTime", "2026-12-27")
  })
})
