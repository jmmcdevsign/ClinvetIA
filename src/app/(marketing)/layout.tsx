import type { Metadata } from "next"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { SmoothScroll } from "@/components/providers/smooth-scroll"
import { MarketingOverlays } from "@/components/marketing/marketing-overlays"

export const metadata: Metadata = {
  title: {
    template: "%s · Clinvetia",
    absolute: "Software veterinario con IA para clínicas · Clinvetia",
  },
  description:
    "Clinvetia es el software veterinario con IA para tu clínica: Vetia atiende en tu web, clasifica sin diagnosticar y propone huecos. Desde 149 €/mes. Reserva demo.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Software veterinario con IA para clínicas · Clinvetia",
    description:
      "Clinvetia es el software veterinario con IA para tu clínica: Vetia atiende en tu web, clasifica sin diagnosticar y propone huecos. Desde 149 €/mes. Reserva demo.",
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
    title: "Software veterinario con IA para clínicas · Clinvetia",
    description:
      "Clinvetia es el software veterinario con IA para tu clínica: Vetia atiende en tu web, clasifica sin diagnosticar y propone huecos. Desde 149 €/mes. Reserva demo.",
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
