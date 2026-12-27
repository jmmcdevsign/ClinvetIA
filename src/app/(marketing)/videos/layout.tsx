import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Vídeos",
  description:
    "Vídeos largos de Clinvetia: cómo la atención inteligente ayuda a tu clínica veterinaria a atender por WhatsApp, clasificar urgencias y cerrar citas.",
  alternates: {
    canonical: "/videos",
  },
  openGraph: {
    title: "Vídeos · Clinvetia",
    description:
      "Vídeos largos de Clinvetia sobre atención inteligente para clínicas veterinarias: WhatsApp, triaje y agenda automática.",
    url: "/videos",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vídeos · Clinvetia",
    description:
      "Vídeos largos de Clinvetia sobre atención inteligente para clínicas veterinarias: WhatsApp, triaje y agenda automática.",
  },
}

export default function VideosLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <Suspense>{children}</Suspense>
}
