import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Demo software veterinario con IA para tu clínica",
  description: "Reserva una demo de Clinvetia: Vetia atiende en tu web, clasifica sin diagnosticar y propone huecos de agenda. Planes desde 149 €/mes, sin permanencia.",
  alternates: {
    canonical: "/demo",
  },
  openGraph: {
    title: "Demo software veterinario con IA para tu clínica",
    description: "Reserva una demo de Clinvetia: Vetia atiende en tu web, clasifica sin diagnosticar y propone huecos de agenda. Planes desde 149 €/mes, sin permanencia.",
    url: "/demo",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Demo software veterinario con IA para tu clínica",
    description: "Reserva una demo de Clinvetia: Vetia atiende en tu web, clasifica sin diagnosticar y propone huecos de agenda. Planes desde 149 €/mes, sin permanencia.",
    images: ["/twitter-image"],
  },
}

export default function DemoLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Suspense>{children}</Suspense>
}
