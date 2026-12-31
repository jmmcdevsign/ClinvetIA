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
  "Moka, chat con IA en tu web",
  "Triaje de consultas sin diagnóstico",
  "Agenda con calendario propio",
  "Confirmación y recordatorio por correo con .ics",
  "Dashboard con roles para tu equipo",
] as const

export const pricingPlans: readonly PricingPlan[] = [
  {
    id: "piloto",
    name: "Piloto",
    badge: "Para empezar",
    description: "Precio de entrada para las primeras clínicas, con el mismo núcleo completo de Clinvetia.",
    priceEurPerMonth: 149,
    features: CORE_FEATURES,
    featured: false,
  },
  {
    id: "estandar",
    name: "Estándar",
    badge: "Más elegido",
    description: "El plan completo para el día a día de tu clínica, con el mismo núcleo que Piloto.",
    priceEurPerMonth: 297,
    features: CORE_FEATURES,
    featured: true,
  },
] as const

export function pricingSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Clinvetia",
    description:
      "Software veterinario con IA: Moka atiende en la web, triaje sin diagnóstico, agenda propia y confirmación por correo con .ics para clínicas veterinarias.",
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
