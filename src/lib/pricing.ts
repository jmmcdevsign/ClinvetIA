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

export const pricingFaqs: readonly { question: string; answer: string }[] = [
  {
    question: "¿Cuánto cuesta el software veterinario con IA de Clinvetia?",
    answer:
      "El plan Piloto cuesta 149 €/mes y el plan Estándar 297 €/mes, IVA no incluido y sin permanencia: puedes cancelar cuando quieras.",
  },
  {
    question: "¿Qué diferencia hay entre el plan Piloto y el Estándar?",
    answer:
      "Ambos planes comparten el mismo núcleo completo de Clinvetia. Piloto es el precio de entrada para las primeras clínicas y Estándar es el plan completo para el día a día de la clínica.",
  },
  {
    question: "¿Qué incluye Clinvetia en ambos planes?",
    answer:
      "Moka, el chat con IA en tu web; triaje de consultas sin diagnóstico; agenda con calendario propio; confirmación y recordatorio por correo con invitación .ics; y dashboard con roles para tu equipo.",
  },
  {
    question: "¿Clinvetia atiende por WhatsApp?",
    answer:
      "WhatsApp Business está en activación y aún no está probado en un teléfono real, así que no lo anunciamos como operativo. Hoy Moka atiende en el chat de la web y la confirmación y el recordatorio salen por correo con .ics.",
  },
  {
    question: "¿Moka diagnostica o sustituye a mi equipo?",
    answer:
      "No. Moka clasifica las consultas sin diagnosticar y propone huecos de agenda; las decisiones clínicas siguen siendo de tu equipo veterinario.",
  },
  {
    question: "¿Cómo empiezo: demo o calculadora ROI?",
    answer:
      "Primero calcula el ROI con los datos de tu clínica en la calculadora, sin cifras inventadas. Con ese resultado puedes reservar la demo y ver cómo encaja Clinvetia en tu operativa.",
  },
] as const

export function pricingFaqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: pricingFaqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  }
}
