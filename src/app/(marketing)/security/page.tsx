import { LegalLayout } from "@/components/layout/legal-layout"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Seguridad",
  description: "Detalles sobre nuestras medidas de seguridad y protección de la infraestructura.",
  alternates: {
    canonical: "/security",
  },
  openGraph: {
    title: "Seguridad",
    description: "Detalles sobre nuestras medidas de seguridad y protección de la infraestructura.",
    url: "/security",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Seguridad",
    description: "Detalles sobre nuestras medidas de seguridad y protección de la infraestructura.",
    images: ["/twitter-image"],
  },
}

const sections = [
  {
    title: "Cifrado de Datos",
    content: "La comunicación entre tu clínica y Clinvetia viaja cifrada mediante HTTPS/TLS."
  },
  {
    title: "Infraestructura Segura",
    content: "Clinvetia se aloja en infraestructura cloud de proveedores reconocidos, con acceso restringido a los sistemas de producción."
  },
  {
    title: "Copias de Seguridad",
    content: "Aplicamos copias de seguridad y medidas de recuperación acordes al plan contratado; el detalle aplicable se confirma en el alta de cada clínica."
  },
  {
    title: "Protección de IA",
    content: "Nuestros modelos de IA están aislados por cliente. Los datos de una clínica nunca se utilizan para responder consultas de otra."
  },
  {
    title: "Reporte de Vulnerabilidades",
    content: "Si detectas cualquier fallo de seguridad, por favor infórmanos de inmediato a info@clinvetia.com."
  }
]

export default function SecurityPage() {
  return (
    <LegalLayout
      badge="Seguridad"
      title="Seguridad en Clinvetia"
      description="Medidas de seguridad y protección de datos de tu clínica, sin promesas que no podamos acreditar."
      sections={sections}
      lastUpdated="24 de febrero de 2026"
    />
  )
}
