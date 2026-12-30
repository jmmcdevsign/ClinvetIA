import { SITE_URL } from "@/lib/site-url"

export interface PricingPlan {
  id: "piloto" | "estandar"
  name: string
  badge: string
  description: string
  priceEurPerMonth: number
  features: readonly string[]
  featured: boolean
}

const CORE_FEATURES = [
  "Triaje de consultas con IA",
  "Agenda y gestión de citas",
  "Recordatorios automáticos",
] as const

export const pricingPlans: readonly PricingPlan[] = [
  {
    id: "piloto",
    name: "Piloto",
    badge: "Para empezar",
    description: "Para las primeras clínicas que quieren empezar con Clinvetia.",
    priceEurPerMonth: 149,
    features: CORE_FEATURES,
    featured: false,
  },
  {
    id: "estandar",
    name: "Estándar",
    badge: "Más elegido",
    description: "El plan completo para el día a día de tu clínica.",
    priceEurPerMonth: 297,
    features: ["Todo lo del plan Piloto", ...CORE_FEATURES],
    featured: true,
  },
] as const

export function pricingSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Clinvetia",
    description:
      "Software veterinario con IA: triaje de consultas, agenda y gestión de citas y recordatorios automáticos para clínicas veterinarias.",
    brand: { "@type": "Brand", name: "Clinvetia" },
    url: `${SITE_URL}/precios`,
    offers: pricingPlans.map((plan) => ({
      "@type": "Offer",
      name: `Plan ${plan.name}`,
      description: plan.description,
      url: `${SITE_URL}/precios`,
      price: plan.priceEurPerMonth,
      priceCurrency: "EUR",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: plan.priceEurPerMonth,
        priceCurrency: "EUR",
        billingDuration: "P1M",
        valueAddedTaxIncluded: false,
      },
    })),
  }
}

export function pricingBreadcrumbSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Precios", item: `${SITE_URL}/precios` },
    ],
  }
}
