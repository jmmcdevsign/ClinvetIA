import type { Metadata } from "next"

import { SeoLandingPage } from "@/components/marketing/seo-landing-page"
import { getSeoLandingConfig } from "@/lib/seo-landings"

const config = getSeoLandingConfig("seguimiento-comercial-para-clinicas-veterinarias")

export const metadata: Metadata = {
  title: config.metaTitle,
  description: config.metaDescription,
  alternates: {
    canonical: `/${config.slug}`,
  },
  openGraph: {
    title: config.metaTitle,
    description: config.metaDescription,
    url: `/${config.slug}`,
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: `/${config.slug}/opengraph-image`, width: 1200, height: 630, alt: config.metaTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: config.metaTitle,
    description: config.metaDescription,
    images: [`/${config.slug}/twitter-image`],
  },
}

export default function SeguimientoComercialParaClinicasVeterinariasPage() {
  return <SeoLandingPage config={config} />
}
