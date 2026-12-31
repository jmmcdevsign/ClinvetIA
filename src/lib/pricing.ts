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
  excluded: readonly string[]
  featured: boolean
}

const CORE_FEATURES = [
  "Vetia, chat con IA en tu web",
  "Triaje de consultas sin diagnóstico",
  "Agenda con calendario propio",
] as const

export const pricingPlans: readonly PricingPlan[] = [
  {
    id: "piloto",
    name: "Piloto",
    badge: "Limitado · para validar",
    description: "Para validar Clinvetia en una sola clínica, con lo esencial para atender consultas y reservar citas.",
    forWho: "Una clínica que empieza y quiere probar Vetia con un equipo pequeño",
    difference: "Limitado a 1 sede, 1 agenda y hasta 3 usuarios. Sin recordatorio previo ni estadísticas.",
    priceEurPerMonth: 149,
    features: [
      ...CORE_FEATURES,
      "1 sede y 1 agenda",
      "Hasta 3 usuarios en el dashboard",
      "Confirmación por correo con .ics",
    ],
    excluded: ["Sin recordatorio previo por correo", "Sin estadísticas de la clínica"],
    featured: false,
  },
  {
    id: "estandar",
    name: "Estándar",
    badge: "Más elegido · completo",
    description: "El plan completo para el día a día: todo lo de Piloto, sin límite de usuarios y con recordatorio y estadísticas.",
    forWho: "Clínicas que quieren usar Clinvetia a diario con todo su equipo",
    difference: "Completo: usuarios sin límite, recordatorio previo por correo y estadísticas incluidas.",
    priceEurPerMonth: 297,
    features: [
      ...CORE_FEATURES,
      "Dashboard con roles y usuarios sin límite",
      "Confirmación y recordatorio por correo con .ics",
      "Estadísticas de visitas, clics y destinos",
    ],
    excluded: [],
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
      "Piloto (149 €/mes) es limitado: 1 sede, 1 agenda, hasta 3 usuarios y confirmación por correo con .ics, sin recordatorio previo ni estadísticas. Estándar (297 €/mes) es completo: usuarios sin límite, confirmación y recordatorio por correo con .ics y estadísticas incluidas.",
  },
  {
    question: "¿Puedo pasar de Piloto a Estándar?",
    answer:
      "Sí. Sin permanencia: cuando Piloto se te quede corto, pasas a Estándar y se activan los usuarios sin límite, el recordatorio previo y las estadísticas.",
  },
  {
    question: "¿Qué incluye cada plan de Clinvetia?",
    answer:
      "Ambos incluyen Vetia, el chat con IA en tu web, triaje de consultas sin diagnóstico y agenda con calendario propio. Piloto añade confirmación por correo con .ics para hasta 3 usuarios en 1 sede. Estándar añade usuarios sin límite, recordatorio previo por correo y estadísticas.",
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
