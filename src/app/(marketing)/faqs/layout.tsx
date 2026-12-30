import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Preguntas frecuentes sobre Clinvetia",
  description: "Resuelve tus dudas sobre Clinvetia: precios, implementación, tiempos, integraciones y resultados para clínicas veterinarias.",
  alternates: {
    canonical: "/faqs",
  },
  openGraph: {
    title: "Preguntas frecuentes sobre Clinvetia",
    description: "Resuelve tus dudas sobre Clinvetia: precios, implementación, tiempos, integraciones y resultados para clínicas veterinarias.",
    url: "/faqs",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Preguntas frecuentes sobre Clinvetia",
    description: "Resuelve tus dudas sobre Clinvetia: precios, implementación, tiempos, integraciones y resultados para clínicas veterinarias.",
    images: ["/twitter-image"],
  },
}

export default function FaqsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Suspense>{children}</Suspense>
}
