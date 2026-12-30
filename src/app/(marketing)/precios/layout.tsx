import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Precios de Clinvetia para clínicas veterinarias",
  description: "Planes de Clinvetia para clínicas veterinarias: Piloto 149 €/mes para las primeras clínicas y Estándar 297 €/mes, el plan completo. IVA no incluido, sin permanencia.",
  alternates: {
    canonical: "/precios",
  },
  openGraph: {
    title: "Precios de Clinvetia para clínicas veterinarias",
    description: "Planes de Clinvetia para clínicas veterinarias: Piloto 149 €/mes para las primeras clínicas y Estándar 297 €/mes, el plan completo. IVA no incluido, sin permanencia.",
    url: "/precios",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Precios de Clinvetia para clínicas veterinarias",
    description: "Planes de Clinvetia para clínicas veterinarias: Piloto 149 €/mes para las primeras clínicas y Estándar 297 €/mes, el plan completo. IVA no incluido, sin permanencia.",
    images: ["/twitter-image"],
  },
}

export default function PreciosLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Suspense>{children}</Suspense>
}
