import { LegalLayout } from "@/components/layout/legal-layout"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Términos de uso",
  description: "Términos y condiciones legales para el uso de la plataforma Clinvetia.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Términos de uso",
    description: "Términos y condiciones legales para el uso de la plataforma Clinvetia.",
    url: "/terms",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Términos de uso",
    description: "Términos y condiciones legales para el uso de la plataforma Clinvetia.",
    images: ["/twitter-image"],
  },
}

const sections = [
  {
    title: "Aceptación de los Términos",
    content: "Al acceder y utilizar Clinvetia, aceptas cumplir con estos términos de servicio. Si no estás de acuerdo con alguna parte, no debes utilizar la plataforma."
  },
  {
    title: "Uso del Servicio",
    content: "Clinvetia proporciona herramientas de IA para la gestión veterinaria. Te comprometes a usar el servicio de manera responsable y profesional, respetando siempre el criterio médico veterinario."
  },
  {
    title: "Responsabilidad",
    content: "El sistema de IA es una herramienta de apoyo. La responsabilidad final sobre diagnósticos, tratamientos y atención médica recae siempre en el profesional veterinario colegiado."
  },
  {
    title: "Propiedad Intelectual",
    content: "Todo el software, algoritmos y diseños de Clinvetia son propiedad exclusiva de la empresa. Se concede una licencia de uso limitada y no transferible por la duración del contrato."
  },
  {
    title: "Blog y contenido audiovisual",
    content: "Los artículos, vídeos, imágenes y demás contenidos del blog de Clinvetia son de carácter informativo e ilustrativo: muestran casos de uso del sistema y no constituyen diagnóstico, consejo veterinario ni recomendación clínica para ningún animal concreto. Ante una urgencia, acude a tu clínica veterinaria o a un servicio de urgencias. No puedes reproducir ni reutilizar los contenidos del blog con fines comerciales sin autorización previa; sí puedes compartir los enlaces a cada artículo."
  },
  {
    title: "Enlaces a redes sociales",
    content: "El blog puede enlazar a los perfiles de Clinvetia en Instagram y Facebook, donde se publican los vídeos cortos de cada tema. Esos servicios se rigen por sus propias condiciones y políticas de privacidad."
  },
  {
    title: "Planes, precio e IVA (B2B)",
    content: "Clinvetia se contrata entre empresas o profesionales. Plan Piloto: 149 €/mes, limitado a 1 sede, 1 agenda y hasta 3 usuarios, con estadísticas esenciales y sin recordatorio previo ni gestión avanzada. Plan Estándar: 297 €/mes, usuarios sin límite, recordatorio, estadísticas completas y gestión avanzada. Precios sin IVA; el IVA aplicable se añade en la factura según la normativa vigente y los datos fiscales facilitados por la clínica."
  },
  {
    title: "Pago y facturación",
    content: "El pago se realiza por suscripción mensual mediante Stripe. La clínica facilita nombre, correo de facturación y NIF/CIF veraces para la emisión de la factura. Si un pago falla, Clinvetia puede suspender el acceso tras aviso hasta regularizarlo."
  },
  {
    title: "Cancelación",
    content: "Puedes cancelar tu suscripción en cualquier momento. El acceso al servicio se mantendrá activo hasta el final del periodo de facturación actual."
  }
]

export default function TermsPage() {
  return (
    <LegalLayout
      badge="Legal"
      title="Términos de Uso"
      description="Regulamos la relación entre Clinvetia y tu centro veterinario para garantizar el mejor servicio."
      sections={sections}
      lastUpdated="27 de diciembre de 2026"
    />
  )
}
