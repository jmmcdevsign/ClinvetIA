import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Reservar demo de software veterinario con IA",
  description: "Reserva una demo de Clinvetia y descubre cómo automatizar consultas, triaje y citas en tu clínica veterinaria.",
  alternates: {
    canonical: "/demo",
  },
  openGraph: {
    title: "Reservar demo de software veterinario con IA",
    description: "Reserva una demo de Clinvetia y descubre cómo automatizar consultas, triaje y citas en tu clínica veterinaria.",
    url: "/demo",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Reservar demo de software veterinario con IA",
    description: "Reserva una demo de Clinvetia y descubre cómo automatizar consultas, triaje y citas en tu clínica veterinaria.",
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
