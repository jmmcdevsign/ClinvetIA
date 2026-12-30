import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Solución de IA para clínicas veterinarias",
  description: "Conoce la solución de IA veterinaria de Clinvetia para atención, triaje, agenda y seguimiento automatizado.",
  alternates: {
    canonical: "/solucion",
  },
  openGraph: {
    title: "Solución de IA para clínicas veterinarias",
    description: "Conoce la solución de IA veterinaria de Clinvetia para atención, triaje, agenda y seguimiento automatizado.",
    url: "/solucion",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Solución de IA para clínicas veterinarias",
    description: "Conoce la solución de IA veterinaria de Clinvetia para atención, triaje, agenda y seguimiento automatizado.",
    images: ["/twitter-image"],
  },
}

export default function SolucionLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Suspense>{children}</Suspense>
}
