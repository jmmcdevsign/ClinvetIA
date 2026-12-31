import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Calculadora ROI para clínicas veterinarias",
  description: "Calcula con tus datos cuánto pierde tu clínica por consultas sin responder y compáralo con Clinvetia desde 149 €/mes. Sin cifras inventadas.",
  alternates: {
    canonical: "/calculadora",
  },
  openGraph: {
    title: "Calculadora ROI para clínicas veterinarias",
    description: "Calcula con tus datos cuánto pierde tu clínica por consultas sin responder y compáralo con Clinvetia desde 149 €/mes. Sin cifras inventadas.",
    url: "/calculadora",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculadora ROI para clínicas veterinarias",
    description: "Calcula con tus datos cuánto pierde tu clínica por consultas sin responder y compáralo con Clinvetia desde 149 €/mes. Sin cifras inventadas.",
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
