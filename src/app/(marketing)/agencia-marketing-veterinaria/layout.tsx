import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Agencia de marketing veterinario con IA",
  description:
    "Clinvetia es una agencia de marketing veterinario especializada en captación, automatización IA y seguimiento comercial para clínicas veterinarias.",
  alternates: {
    canonical: "/agencia-marketing-veterinaria",
  },
  openGraph: {
    title: "Agencia de marketing veterinario con IA",
    description:
      "Captación de leads, automatización con IA y seguimiento comercial para clínicas veterinarias.",
    url: "/agencia-marketing-veterinaria",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Agencia de marketing veterinario con IA",
    description:
      "Captación de leads, automatización con IA y seguimiento comercial para clínicas veterinarias.",
    images: ["/twitter-image"],
  },
}

export default function AgenciaMarketingVeterinariaLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Suspense>{children}</Suspense>
}
