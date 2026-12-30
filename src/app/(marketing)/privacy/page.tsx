import { LegalLayout } from "@/components/layout/legal-layout"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Información detallada sobre cómo protegemos y gestionamos tus datos personales.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Política de privacidad",
    description: "Información detallada sobre cómo protegemos y gestionamos tus datos personales.",
    url: "/privacy",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Política de privacidad",
    description: "Información detallada sobre cómo protegemos y gestionamos tus datos personales.",
    images: ["/twitter-image"],
  },
}

const sections = [
  {
    title: "Recopilación de Datos",
    content: "Recopilamos información necesaria para la prestación de nuestros servicios de IA veterinaria, incluyendo datos de contacto de la clínica, información de agenda y detalles básicos de pacientes proporcionados por los dueños."
  },
  {
    title: "Uso de la Información",
    content: "Los datos se utilizan exclusivamente para entrenar y mejorar la precisión de nuestros agentes de IA en tu clínica, gestionar citas y enviar recordatorios automáticos autorizados."
  },
  {
    title: "Protección de Datos",
    content: "Implementamos medidas de seguridad de nivel empresarial, incluyendo cifrado de extremo a extremo y auditorías periódicas, para garantizar que la información de tus pacientes esté siempre a salvo."
  },
  {
    title: "Tus Derechos",
    content: "Como usuario, tienes derecho a acceder, rectificar o eliminar tus datos personales en cualquier momento, conforme al RGPD y la normativa vigente."
  },
  {
    title: "Estadísticas de visitas y clics",
    content: "Con tu consentimiento para las cookies analíticas, medimos visitas, páginas vistas y clics con un sistema propio y, si está configurado, con Google Analytics 4 (Google), que solo se carga tras ese consentimiento; sin él no se hace ninguna petición a Google. Solo guardamos totales diarios agregados por página, tipo de clic, origen general y tipo de dispositivo, durante 400 días como máximo; no guardamos direcciones IP ni identificadores y no elaboramos perfiles de ninguna persona. Sin consentimiento, con las señales Do Not Track o Global Privacy Control activas, o navegando con una cuenta interna o de demostración, no se mide nada. El detalle está en la política de cookies."
  },
  {
    title: "Blog y vídeos",
    content: "El blog de Clinvetia muestra artículos y vídeos largos sobre atención inteligente para clínicas veterinarias. Los vídeos de YouTube no se cargan hasta que pulsas reproducir: solo entonces tu navegador se conecta con YouTube (dominio youtube-nocookie.com), que puede tratar datos técnicos como tu dirección IP y el vídeo reproducido según su propia política de privacidad. Los enlaces a Instagram y Facebook solo se abren si los pulsas. Los casos del blog son ilustrativos y no incluyen datos personales de clientes ni pacientes."
  },
  {
    title: "Compartición con Terceros",
    content: "Clinvetia nunca vende tus datos a terceros. Solo compartimos información con proveedores de servicios esenciales (como servicios de mensajería) bajo estrictos contratos de confidencialidad."
  }
]

export default function PrivacyPage() {
  return (
    <LegalLayout
      badge="Privacidad"
      title="Tu privacidad es nuestra prioridad"
      description="En Clinvetia nos tomamos muy en serio la seguridad de los datos de tu clínica y tus pacientes."
      sections={sections}
      lastUpdated="27 de diciembre de 2026"
    />
  )
}
