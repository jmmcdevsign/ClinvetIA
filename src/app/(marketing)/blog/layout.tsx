import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Blog de Clinvetia: vídeos largos sobre cómo la atención inteligente ayuda a tu clínica veterinaria a atender por WhatsApp, clasificar urgencias y cerrar citas.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "Blog · Clinvetia",
    description:
      "Vídeos largos de Clinvetia sobre atención inteligente para clínicas veterinarias: WhatsApp, triaje y agenda automática.",
    url: "/blog",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog · Clinvetia",
    description:
      "Vídeos largos de Clinvetia sobre atención inteligente para clínicas veterinarias: WhatsApp, triaje y agenda automática.",
  },
}

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Suspense>{children}</Suspense>
}
