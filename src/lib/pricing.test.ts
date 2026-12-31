import { describe, expect, it } from "vitest"

import sitemap from "@/app/sitemap"
import { pricingBreadcrumbSchema, pricingPlans, pricingSchema } from "./pricing"

describe("planes de precios", () => {
  it("Piloto cuesta 149 €/mes y Estándar 297 €/mes", () => {
    expect(pricingPlans).toHaveLength(2)
    expect(pricingPlans[0]).toMatchObject({ id: "piloto", priceEurPerMonth: 149 })
    expect(pricingPlans[1]).toMatchObject({ id: "estandar", priceEurPerMonth: 297 })
  })

  it("ambos planes comparten el mismo núcleo real, sin WhatsApp ni SMS", () => {
    const allowed = [
      "Vetia, chat con IA en tu web",
      "Triaje de consultas sin diagnóstico",
      "Agenda con calendario propio",
      "Confirmación y recordatorio por correo con .ics",
      "Dashboard con roles para tu equipo",
    ]
    for (const plan of pricingPlans) {
      expect(plan.features).toEqual(allowed)
    }
    expect(JSON.stringify(pricingPlans)).not.toMatch(/whatsapp|sms/i)
    expect(pricingPlans[0].description).toContain("precio de entrada")
    expect(pricingPlans[1].description).toContain("mismo producto completo")
  })

  it("la diferencia es momento y precio, no funciones", () => {
    expect(pricingPlans[0].difference).toContain("No es una versión recortada")
    expect(pricingPlans[1].difference).toContain("No añade funciones sobre Piloto")
    expect(pricingPlans[0].forWho).not.toBe(pricingPlans[1].forWho)
  })

  it("el plan Estándar es el destacado e incluye todo lo del Piloto", () => {
    const estandar = pricingPlans[1]
    expect(estandar.featured).toBe(true)
    expect(pricingPlans[0].featured).toBe(false)
    for (const feature of pricingPlans[0].features) {
      expect(estandar.features).toContain(feature)
    }
  })
})

describe("schema de precios", () => {
  it("publica una Offer mensual en EUR por plan, IVA no incluido", () => {
    const schema = pricingSchema()
    expect(schema["@type"]).toBe("Product")
    expect(schema.url).toBe("https://www.clinvetia.com/precios")
    expect(schema.offers).toHaveLength(2)
    expect(schema.offers.map((offer) => offer.price)).toEqual([149, 297])
    for (const offer of schema.offers) {
      expect(offer["@type"]).toBe("Offer")
      expect(offer.priceCurrency).toBe("EUR")
      expect(offer.priceSpecification).toMatchObject({
        "@type": "UnitPriceSpecification",
        billingDuration: "P1M",
        valueAddedTaxIncluded: false,
      })
    }
  })

  it("el breadcrumb apunta a la URL canónica de precios", () => {
    const breadcrumb = pricingBreadcrumbSchema()
    expect(breadcrumb.itemListElement[1]).toMatchObject({
      position: 2,
      name: "Precios",
      item: "https://www.clinvetia.com/precios",
    })
  })

  it("el sitemap incluye /precios una sola vez", () => {
    const urls = sitemap().map((entry) => entry.url)
    expect(urls.filter((url) => url === "https://www.clinvetia.com/precios")).toHaveLength(1)
  })
})
