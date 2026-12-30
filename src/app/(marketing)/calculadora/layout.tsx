import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Calculadora ROI para clínicas veterinarias",
  description: "Calcula en minutos el impacto económico de automatizar la atención y agenda de tu clínica veterinaria.",
  alternates: {
    canonical: "/calculadora",
  },
  openGraph: {
    title: "Calculadora ROI para clínicas veterinarias",
    description: "Calcula en minutos el impacto económico de automatizar la atención y agenda de tu clínica veterinaria.",
    url: "/calculadora",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculadora ROI para clínicas veterinarias",
    description: "Calcula en minutos el impacto económico de automatizar la atención y agenda de tu clínica veterinaria.",
    images: ["/twitter-image"],
  },
}

export default function CalculadoraLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Suspense>{children}</Suspense>
}
