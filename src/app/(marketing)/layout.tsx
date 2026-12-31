import type { Metadata } from "next"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { SmoothScroll } from "@/components/providers/smooth-scroll"
import { MarketingOverlays } from "@/components/marketing/marketing-overlays"

export const metadata: Metadata = {
  title: {
    template: "%s · Clinvetia",
    absolute: "Clinvetia — Software veterinario con IA",
  },
  description:
    "Clinvetia es el SaaS de atención inteligente para clínicas veterinarias: Moka atiende en tu web, clasifica consultas sin diagnosticar, propone huecos y confirma por correo con .ics.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Clinvetia — Software veterinario con IA",
    description:
      "Clinvetia es el SaaS de atención inteligente para clínicas veterinarias: Moka atiende en tu web, clasifica consultas sin diagnosticar, propone huecos y confirma por correo con .ics.",
    url: "/",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Clinvetia — Software veterinario con IA",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clinvetia — Software veterinario con IA",
    description:
      "Clinvetia es el SaaS de atención inteligente para clínicas veterinarias: Moka atiende en tu web, clasifica consultas sin diagnosticar, propone huecos y confirma por correo con .ics.",
    images: ["/twitter-image"],
  },
}

// ── Marketing Layout ──────────────────────────────────────────────────────────
// Estructura: SmoothScroll → Navbar sticky → <main flex-1> → Footer.
export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <SmoothScroll />
      <div className="flex min-h-screen flex-col overflow-x-clip max-w-full">
        <Navbar />
        <main className="flex-1 pt-16 max-w-full">
          {children}
        </main>
        <Footer />
        <MarketingOverlays />
      </div>
    </>
  )
}
