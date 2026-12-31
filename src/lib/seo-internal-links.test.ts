import { readFileSync } from "node:fs"
import path from "node:path"

import { describe, expect, it } from "vitest"

import { pricingFaqSchema, pricingFaqs } from "./pricing"
import { seoLandings } from "./seo-landings"

const root = path.resolve(__dirname, "../..")
const read = (file: string) => readFileSync(path.join(root, file), "utf8")

describe("enlaces internos a páginas de compra", () => {
  it("footer, navbar y menú móvil enlazan a /precios", () => {
    for (const file of [
      "src/components/layout/footer.tsx",
      "src/components/layout/navbar.tsx",
      "src/components/layout/mobile-nav.tsx",
    ]) {
      expect(read(file), file).toContain('href: "/precios"')
    }
    expect(read("src/components/layout/footer.tsx")).toContain('href: "/demo"')
  })

  it("home, landings SEO y posts del blog enlazan a precios, demo y calculadora", () => {
    const home = read("src/app/(marketing)/page.tsx")
    expect(home).toContain('href="/precios"')
    expect(home).toContain('href: "/precios"')
    expect(home).toContain('href="/demo"')
    expect(home).toContain('href="/calculadora"')

    const landing = read("src/components/marketing/seo-landing-page.tsx")
    expect(landing).toContain('href="/precios"')
    expect(landing).toContain('href="/demo"')
    expect(landing).toContain('href="/calculadora"')

    const blogPost = read("src/app/(marketing)/blog/[slug]/page.tsx")
    expect(blogPost).toContain('href="/precios"')
    expect(blogPost).toContain('href="/demo"')
    expect(blogPost).toContain('href="/calculadora"')
  })

  it("la página de precios enlaza a calculadora y landings clave", () => {
    const precios = read("src/app/(marketing)/precios/page.tsx")
    for (const href of [
      "/calculadora",
      "/software-veterinario-con-ia",
      "/recepcion-veterinaria-con-ia",
      "/gestion-de-citas-veterinarias",
      "/demo",
    ]) {
      expect(precios).toContain(`href="${href}"`)
    }
  })
})

describe("meta titles y descriptions de intención de compra", () => {
  it("ningún metaTitle de landing supera 48 caracteres (con la plantilla «· Clinvetia» queda en ~60)", () => {
    for (const landing of Object.values(seoLandings)) {
      expect(landing.metaTitle.length, landing.slug).toBeLessThanOrEqual(48)
      expect(landing.metaDescription.length, landing.slug).toBeLessThanOrEqual(165)
    }
  })

  it("las landings de compra anuncian precio desde 149 €/mes en la descripción", () => {
    for (const slug of [
      "software-veterinario-con-ia",
      "automatizacion-clinica-veterinaria",
      "gestion-de-citas-veterinarias",
      "recepcion-veterinaria-con-ia",
    ]) {
      expect(seoLandings[slug].metaDescription, slug).toContain("149 €/mes")
    }
  })
})

describe("FAQ de precios", () => {
  it("el schema FAQPage coincide con las preguntas visibles y no promete WhatsApp operativo", () => {
    const schema = pricingFaqSchema()
    expect(schema["@type"]).toBe("FAQPage")
    expect(schema.mainEntity.map((item) => item.name)).toEqual(
      pricingFaqs.map((item) => item.question),
    )
    const copy = JSON.stringify(pricingFaqs)
    expect(copy).toContain("149 €/mes")
    expect(copy).toContain("297 €/mes")
    expect(copy).toContain("WhatsApp Business está en activación")
    expect(copy).not.toMatch(/24\/7/)
  })
})
