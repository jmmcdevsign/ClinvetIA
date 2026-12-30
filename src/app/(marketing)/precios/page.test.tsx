import { readFileSync } from "node:fs"
import path from "node:path"

import { describe, expect, it } from "vitest"

const globalsCss = readFileSync(
  path.resolve(__dirname, "../../[locale]/globals.css"),
  "utf8",
)
const pageSource = readFileSync(path.resolve(__dirname, "page.tsx"), "utf8")

function tokenInBlock(blockStart: string, token: string): string {
  const block = globalsCss.slice(globalsCss.indexOf(blockStart))
  const match = block.match(new RegExp(`${token}:\\s*(#[0-9a-fA-F]{6})`))
  if (!match) throw new Error(`Token ${token} no encontrado tras ${blockStart}`)
  return match[1]
}

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((index) => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

function contrastRatio(foreground: string, background: string): number {
  const [lighter, darker] = [
    relativeLuminance(foreground),
    relativeLuminance(background),
  ].sort((a, b) => b - a)
  return (lighter + 0.05) / (darker + 0.05)
}

describe("Tarjeta Estándar de precios", () => {
  it("usa colores corporativos exactos sobre superficie legible y CTA sólido", () => {
    const cardRule = globalsCss.match(/\.pricing-featured-card \{([^}]*)\}/)?.[1] ?? ""
    const ctaRule = globalsCss.match(/\.pricing-featured-cta \{([^}]*)\}/)?.[1] ?? ""

    expect(pageSource).toContain("pricing-featured-card")
    expect(pageSource).toContain("pricing-featured-cta")
    expect(cardRule).toContain("linear-gradient(")
    expect(cardRule).toContain("var(--pricing-featured-from)")
    expect(cardRule).toContain("var(--pricing-featured-via)")
    expect(cardRule).toContain("var(--pricing-featured-to)")
    expect(cardRule).toContain("var(--pricing-featured-surface)")
    expect(pageSource).toContain("pricing-featured-frame")
    expect(cardRule).toContain("--foreground: var(--pricing-featured-foreground);")
    expect(cardRule).toContain("--muted-foreground: var(--pricing-featured-muted);")
    expect(cardRule).toContain("backdrop-filter: none;")
    expect(ctaRule).toContain("background-color: var(--pricing-featured-cta);")
    expect(ctaRule).toContain("color: var(--pricing-featured-cta-foreground);")
  })

  it.each([
    ["claro", ":root {"],
    ["oscuro", ".dark {"],
  ])("colores corporativos exactos y texto WCAG AA en tema %s", (_theme, blockStart) => {
    expect(tokenInBlock(blockStart, "--pricing-featured-from")).toBe("#db2777")
    expect(tokenInBlock(blockStart, "--pricing-featured-via")).toBe("#0284c7")
    expect(tokenInBlock(blockStart, "--pricing-featured-to")).toBe("#16a34a")
    const surface = tokenInBlock(blockStart, "--pricing-featured-surface")
    const foreground = tokenInBlock(blockStart, "--pricing-featured-foreground")
    const muted = tokenInBlock(blockStart, "--pricing-featured-muted")

    expect(contrastRatio(foreground, surface)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(muted, surface)).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(
        tokenInBlock(blockStart, "--pricing-featured-cta-foreground"),
        tokenInBlock(blockStart, "--pricing-featured-cta"),
      ),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(
        tokenInBlock(blockStart, "--pricing-featured-badge-foreground"),
        tokenInBlock(blockStart, "--pricing-featured-badge"),
      ),
    ).toBeGreaterThanOrEqual(4.5)
  })
})
