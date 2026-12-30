import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Escenarios de uso en clínicas veterinarias",
  description: "Explora casos reales de uso de Clinvetia en clínicas veterinarias: urgencias, seguimiento y fidelización.",
  alternates: {
    canonical: "/escenarios",
  },
  openGraph: {
    title: "Escenarios de uso en clínicas veterinarias",
    description: "Explora casos reales de uso de Clinvetia en clínicas veterinarias: urgencias, seguimiento y fidelización.",
    url: "/escenarios",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Escenarios de uso en clínicas veterinarias",
    description: "Explora casos reales de uso de Clinvetia en clínicas veterinarias: urgencias, seguimiento y fidelización.",
    images: ["/twitter-image"],
  },
}

export default function EscenariosLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Suspense>{children}</Suspense>
}
