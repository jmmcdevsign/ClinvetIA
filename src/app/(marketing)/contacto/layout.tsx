import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Contacto para clínicas veterinarias",
  description: "Contacta con Clinvetia para resolver dudas y recibir una propuesta adaptada a tu clínica veterinaria.",
  alternates: {
    canonical: "/contacto",
  },
  openGraph: {
    title: "Contacto para clínicas veterinarias",
    description: "Contacta con Clinvetia para resolver dudas y recibir una propuesta adaptada a tu clínica veterinaria.",
    url: "/contacto",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contacto para clínicas veterinarias",
    description: "Contacta con Clinvetia para resolver dudas y recibir una propuesta adaptada a tu clínica veterinaria.",
    images: ["/twitter-image"],
  },
}

export default function ContactoLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Suspense>{children}</Suspense>
}
