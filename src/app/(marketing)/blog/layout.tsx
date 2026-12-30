import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Blog de IA veterinaria para clínicas",
  description:
    "Blog de Clinvetia: vídeos largos sobre cómo la atención inteligente ayuda a tu clínica veterinaria a atender por WhatsApp, clasificar urgencias y cerrar citas.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "Blog de IA veterinaria para clínicas · Clinvetia",
    description:
      "Vídeos largos de Clinvetia sobre atención inteligente para clínicas veterinarias: WhatsApp, triaje y agenda automática.",
    url: "/blog",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog de IA veterinaria para clínicas · Clinvetia",
    description:
      "Vídeos largos de Clinvetia sobre atención inteligente para clínicas veterinarias: WhatsApp, triaje y agenda automática.",
    images: ["/twitter-image"],
  },
}

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Suspense>{children}</Suspense>
}
