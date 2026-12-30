import { readFileSync } from "node:fs"
import path from "node:path"

import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Badge } from "@/components/ui/badge"

const globalsCss = readFileSync(
  path.resolve(__dirname, "../../app/[locale]/globals.css"),
  "utf8",
)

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

describe("Badge featured (Más elegido)", () => {
  it("usa la variante sólida featured, no la translúcida secondary", () => {
    render(<Badge variant="featured">Más elegido</Badge>)

    const badge = screen.getByText("Más elegido")
    expect(badge).toHaveClass("badge-featured")
    expect(badge).not.toHaveClass("badge-secondary")
  })

  it("el fondo es sólido y el texto usa el token de contraste", () => {
    const rule = globalsCss.match(/\.badge-featured \{([^}]*)\}/)?.[1] ?? ""

    expect(rule).toContain("background-color: var(--pricing-featured-badge);")
    expect(rule).toContain("color: var(--pricing-featured-badge-foreground);")
    expect(rule).not.toMatch(/background-color:\s*rgba/)
  })

  it.each([
    ["claro", ":root {"],
    ["oscuro", ".dark {"],
  ])("cumple WCAG AA (≥4.5:1) en tema %s", (_theme, blockStart) => {
    const background = tokenInBlock(blockStart, "--pricing-featured-badge")
    const foreground = tokenInBlock(blockStart, "--pricing-featured-badge-foreground")

    expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5)
  })
})
