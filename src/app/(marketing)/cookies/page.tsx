import { LegalLayout } from "@/components/layout/legal-layout"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Política de cookies",
  description: "Información sobre cómo utilizamos las cookies para mejorar tu experiencia.",
  alternates: {
    canonical: "/cookies",
  },
  openGraph: {
    title: "Política de cookies",
    description: "Información sobre cómo utilizamos las cookies para mejorar tu experiencia.",
    url: "/cookies",
    siteName: "Clinvetia",
    locale: "es_ES",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Clinvetia — Software veterinario con IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Política de cookies",
    description: "Información sobre cómo utilizamos las cookies para mejorar tu experiencia.",
    images: ["/twitter-image"],
  },
}

const sections = [
  {
    title: "¿Qué son las Cookies?",
    content: "Las cookies son pequeños archivos de texto que los sitios web almacenan en tu dispositivo para recordar tus preferencias y ofrecerte una navegación más fluida."
  },
  {
    title: "Cookies Necesarias",
    content: "Estas son esenciales para que la web funcione. Incluyen la autenticación de sesión, tus preferencias de tema (Light/Dark) y el idioma seleccionado."
  },
  {
    title: "Cookies Analíticas (medición propia)",
    content: "Solo si aceptas la categoría analítica, contamos visitas, páginas vistas y clics en enlaces con un sistema propio de Clinvetia y, si está configurado, con Google Analytics 4 (Google), que solo se carga tras tu aceptación: sin ella no se hace ninguna petición a Google. Guardamos únicamente totales diarios agregados por página, tipo de clic, origen general (directo, buscadores, redes sociales u otros sitios) y tipo de dispositivo (móvil, tableta o escritorio). No guardamos tu dirección IP, ni identificadores de usuario o de dispositivo, ni el historial de navegación de ninguna persona, y los totales se borran automáticamente a los 400 días. La cookie cookie_analytics solo recuerda tu elección durante 180 días."
  },
  {
    title: "Qué no se mide nunca",
    content: "Si rechazas las cookies analíticas, si tu navegador envía la señal Do Not Track o Global Privacy Control, o si navegas con una cuenta interna o de demostración de Clinvetia, no se cuenta ninguna visita ni clic. Tampoco se cuentan los robots y rastreadores automáticos."
  },
  {
    title: "Vídeos del blog (YouTube)",
    content: "Los vídeos largos del blog se muestran primero como imagen póster, sin cargar YouTube ni sus cookies. Solo si pulsas reproducir se carga el reproductor de YouTube en modo de privacidad mejorada (youtube-nocookie.com), y YouTube puede instalar sus propias cookies o tecnologías similares según su política. Si no pulsas reproducir, no se instala ninguna cookie de YouTube."
  },
  {
    title: "Control de Cookies",
    content: "Puedes aceptar, rechazar o personalizar las categorías en el aviso de cookies y cambiar tu elección borrando las cookies de este sitio en tu navegador, con lo que el aviso volverá a aparecer. También puedes configurar tu navegador para bloquearlas, pero algunas partes de la web podrían no funcionar correctamente."
  }
]

export default function CookiesPage() {
  return (
    <LegalLayout
      badge="Cookies"
      title="Política de Cookies"
      description="Transparencia total sobre la tecnología que utilizamos para que nuestra web funcione."
      sections={sections}
      lastUpdated="27 de diciembre de 2026"
    />
  )
}
