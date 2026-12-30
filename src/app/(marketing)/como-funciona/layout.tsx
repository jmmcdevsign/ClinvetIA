import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Cómo funciona Clinvetia: triaje y agenda con IA",
  description: "Descubre el flujo completo de Clinvetia: recepción de consultas, triaje inteligente y agendado automático.",
  alternates: {
    canonical: "/como-funciona",
  },
  openGraph: {
    title: "Cómo funciona Clinvetia: triaje y agenda con IA",
    description: "Descubre el flujo completo de Clinvetia: recepción de consultas, triaje inteligente y agendado automático.",
    url: "/como-funciona",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cómo funciona Clinvetia: triaje y agenda con IA",
    description: "Descubre el flujo completo de Clinvetia: recepción de consultas, triaje inteligente y agendado automático.",
    images: ["/twitter-image"],
  },
}

export default function ComoFuncionaLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Suspense>{children}</Suspense>
}
