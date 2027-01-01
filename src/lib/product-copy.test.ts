import { readFileSync } from "node:fs"
import path from "node:path"

import { describe, expect, it } from "vitest"

const root = path.resolve(__dirname, "../..")

const publicCopyFiles = [
  "src/app/(marketing)/page.tsx",
  "src/app/(marketing)/precios/page.tsx",
  "src/app/(marketing)/solucion/page.tsx",
  "src/app/(marketing)/faqs/page.tsx",
  "src/app/(marketing)/como-funciona/page.tsx",
  "src/app/(marketing)/escenarios/page.tsx",
  "src/app/(marketing)/layout.tsx",
  "src/app/(marketing)/blog/layout.tsx",
  "src/lib/pricing.ts",
  "src/app/(marketing)/security/page.tsx",
  "messages/es.json",
  "messages/en.json",
] as const

const copy = publicCopyFiles
  .map((file) => readFileSync(path.join(root, file), "utf8"))
  .join("\n")

describe("textos públicos del producto actual", () => {
  it("no promete WhatsApp operativo, SMS ni urgencias 24/7", () => {
    expect(copy).not.toMatch(/WhatsApp 24\/7/i)
    expect(copy).not.toMatch(/Urgencias 24\/7/i)
    expect(copy).not.toMatch(/24\/7 Emergencies/i)
    expect(copy).not.toMatch(/\bSMS\b/)
    expect(copy).not.toMatch(/sin intervención/i)
    expect(copy).not.toMatch(/without (manual )?intervention/i)
  })

  it("no publica cifras sin fuente ni diagnósticos de ejemplo", () => {
    expect(copy).not.toContain('"40%"')
    expect(copy).not.toContain('"80%"')
    expect(copy).not.toContain('"67%"')
    expect(copy).not.toContain('"+35%"')
    expect(copy).not.toMatch(/Posible obstrucción/i)
    expect(copy).not.toMatch(/Possible obstruction/i)
  })

  it("no promete certificaciones ni disponibilidad sin fuente en seguridad", () => {
    expect(copy).not.toMatch(/ISO 27001/i)
    expect(copy).not.toMatch(/99[.,]9\s*%/)
    expect(copy).not.toMatch(/nivel bancario/i)
    expect(copy).not.toMatch(/backups automáticos cada hora/i)
  })

  it("dice que WhatsApp Business está en activación y el recordatorio es por correo", () => {
    expect(copy).toContain("WhatsApp Business está en activación")
    expect(copy).toContain("Confirmación y recordatorio por correo con .ics")
  })
})
