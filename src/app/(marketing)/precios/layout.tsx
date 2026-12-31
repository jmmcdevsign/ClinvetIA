import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Precios software veterinario desde 149 €/mes",
  description: "Precios de Clinvetia: Piloto 149 €/mes y Estándar 297 €/mes, Piloto limitado y Estándar completo, sin permanencia e IVA no incluido. Compara planes y reserva tu demo.",
  alternates: {
    canonical: "/precios",
  },
  openGraph: {
    title: "Precios software veterinario desde 149 €/mes",
    description: "Precios de Clinvetia: Piloto 149 €/mes y Estándar 297 €/mes, Piloto limitado y Estándar completo, sin permanencia e IVA no incluido. Compara planes y reserva tu demo.",
    url: "/precios",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Precios software veterinario desde 149 €/mes",
    description: "Precios de Clinvetia: Piloto 149 €/mes y Estándar 297 €/mes, Piloto limitado y Estándar completo, sin permanencia e IVA no incluido. Compara planes y reserva tu demo.",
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
