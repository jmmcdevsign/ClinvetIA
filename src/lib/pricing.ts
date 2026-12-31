import { SITE_URL } from "@/lib/site-url"

export interface PricingPlan {
  id: "piloto" | "estandar"
  name: string
  badge: string
  description: string
  forWho: string
  difference: string
  priceEurPerMonth: number
  features: readonly string[]
  featured: boolean
}

const CORE_FEATURES = [
  "Vetia, chat con IA en tu web",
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
    description: "Para las primeras clínicas que empiezan con Clinvetia: el producto completo, a precio de entrada.",
    forWho: "Primeras clínicas que quieren validar Clinvetia en su operativa real",
    difference: "Solo cambia el precio de entrada. No es una versión recortada: incluye lo mismo que Estándar.",
    priceEurPerMonth: 149,
    features: CORE_FEATURES,
    featured: false,
  },
  {
    id: "estandar",
    name: "Estándar",
    badge: "Más elegido",
    description: "Para clínicas que usan Clinvetia como su plan habitual del día a día: el mismo producto completo.",
    forWho: "Clínicas que ya tienen claro el encaje y quieren el plan habitual",
    difference: "Es el precio habitual del mismo producto. No añade funciones sobre Piloto.",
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
      "Software veterinario con IA: Vetia atiende en la web, triaje sin diagnóstico, agenda propia y confirmación por correo con .ics para clínicas veterinarias.",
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
      "En funciones, en nada: ambos incluyen el mismo producto completo y Piloto no es una versión recortada. La diferencia es el momento y el precio: Piloto (149 €/mes) es el precio de entrada para las primeras clínicas que empiezan y quieren validar el encaje; Estándar (297 €/mes) es el precio habitual para el uso diario una vez claro ese encaje.",
  },
  {
    question: "¿Qué incluye Clinvetia en ambos planes?",
    answer:
      "Vetia, el chat con IA en tu web; triaje de consultas sin diagnóstico; agenda con calendario propio; confirmación y recordatorio por correo con invitación .ics; y dashboard con roles para tu equipo.",
  },
  {
    question: "¿Clinvetia atiende por WhatsApp?",
    answer:
      "WhatsApp Business está en activación y aún no está probado en un teléfono real, así que no lo anunciamos como operativo. Hoy Vetia atiende en el chat de la web y la confirmación y el recordatorio salen por correo con .ics.",
  },
  {
    question: "¿Vetia diagnostica o sustituye a mi equipo?",
    answer:
      "No. Vetia clasifica las consultas sin diagnosticar y propone huecos de agenda; las decisiones clínicas siguen siendo de tu equipo veterinario.",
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
