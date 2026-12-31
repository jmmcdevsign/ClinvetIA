import { describe, expect, it } from "vitest"

import sitemap from "@/app/sitemap"
import { pricingBreadcrumbSchema, pricingPlans, pricingSchema } from "./pricing"

describe("planes de precios", () => {
  it("Piloto cuesta 149 €/mes y Estándar 297 €/mes", () => {
    expect(pricingPlans).toHaveLength(2)
    expect(pricingPlans[0]).toMatchObject({ id: "piloto", priceEurPerMonth: 149 })
    expect(pricingPlans[1]).toMatchObject({ id: "estandar", priceEurPerMonth: 297 })
  })

  it("Piloto es limitado y Estándar completo, sin WhatsApp ni SMS", () => {
    const [piloto, estandar] = pricingPlans
    expect(piloto.features).toContain("1 sede y 1 agenda")
    expect(piloto.features).toContain("Hasta 3 usuarios en el dashboard")
    expect(piloto.features).toContain("Confirmación por correo con .ics")
    expect(piloto.features).toContain("Estadísticas esenciales de visitas y clics")
    expect(piloto.features.join(" ")).not.toContain("recordatorio")
    expect(piloto.excluded).toEqual([
      "Sin recordatorio previo por correo",
      "Sin gestión avanzada de contactos, correos y auditoría",
    ])
    expect(estandar.features).toContain("Dashboard con roles y usuarios sin límite")
    expect(estandar.features).toContain("Confirmación y recordatorio por correo con .ics")
    expect(estandar.features).toContain("Estadísticas completas de 7, 30 y 90 días con comparación")
    expect(estandar.features).toContain("Gestión de citas: aceptar, cancelar y reagendar")
    expect(estandar.features).toContain("Contactos y seguimiento de leads")
    expect(estandar.features).toContain("Correos y auditoría de acciones")
    expect(estandar.excluded).toEqual([])
    expect(JSON.stringify(pricingPlans)).not.toMatch(/whatsapp|sms/i)
    expect(piloto.description).toContain("validar")
    expect(estandar.description).toContain("plan completo")
  })

  it("la diferencia es real: límites y funciones, no solo precio", () => {
    expect(pricingPlans[0].difference).toContain("Limitado a 1 sede")
    expect(pricingPlans[0].difference).toContain("hasta 3 usuarios")
    expect(pricingPlans[1].difference).toContain("usuarios sin límite")
    expect(pricingPlans[0].difference).toContain("estadísticas esenciales")
    expect(pricingPlans[1].difference).toContain("estadísticas completas")
    expect(pricingPlans[0].features).not.toEqual(pricingPlans[1].features)
    expect(JSON.stringify(pricingPlans)).not.toMatch(/mismo núcleo|mismo producto|versión recortada|no añade funciones/i)
  })

  it("el plan Estándar es el destacado e incluye todo lo del Piloto", () => {
    const estandar = pricingPlans[1]
    expect(estandar.featured).toBe(true)
    expect(pricingPlans[0].featured).toBe(false)
    for (const feature of pricingPlans[0].features.slice(0, 3)) {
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
