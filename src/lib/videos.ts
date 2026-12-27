/**
 * Vídeos largos de Clinvetia publicados en la web (/blog).
 *
 * Flujo editorial acordado: cada lunes se publica un vídeo largo aquí y su
 * Short en Instagram y Facebook. Para añadir un vídeo, agrega una entrada a
 * `clinvetiaVideos` con su `youtubeId` (o `videoUrl` si se aloja fuera de
 * YouTube) y aparecerá automáticamente en la página, del más reciente al
 * más antiguo. No inventes fechas ni duraciones: usa las reales del vídeo.
 */
export interface ClinvetiaVideo {
  slug: string
  title: string
  description: string
  /** Fecha de publicación ISO (YYYY-MM-DD). */
  publishedAt: string
  /** Duración legible, p. ej. "7:42". */
  duration?: string
  /** ID de YouTube del vídeo largo, si está en YouTube. */
  youtubeId?: string
  /** URL directa del archivo de vídeo, si no está en YouTube. */
  videoUrl?: string
  topics: readonly string[]
  /** Imagen póster del vídeo, si tiene una propia. */
  poster?: string
  /** Párrafos del artículo del blog. */
  body?: readonly string[]
}

export const clinvetiaVideos: readonly ClinvetiaVideo[] = [
  {
    slug: "whatsapp-23h-urgencia-veterinaria-sin-esperar-a-abrir",
    title: "El WhatsApp de las 23 h: la urgencia que no espera a que abras",
    description:
      "Cómo Clinvetia atiende por WhatsApp fuera de horario, clasifica la urgencia veterinaria y cierra la cita sin cargar a recepción.",
    publishedAt: "2026-12-27",
    topics: ["WhatsApp", "Urgencias", "Triaje", "Agenda"],
    poster: "/blog/poster-estilo-videos-clinvetia.svg",
    body: [
      "Son las 23:00 y una persona dueña escribe a la clínica porque su mascota no quiere comer y tiene la tripa hinchada. Si nadie responde, esa urgencia puede acabar en otra clínica.",
      "Clinvetia entiende la consulta, clasifica la urgencia, verifica la agenda y propone el hueco que encaja. No diagnostica: clasifica y deriva, y la decisión clínica sigue siendo del equipo veterinario.",
      "El resultado es una cita cerrada con su recordatorio, sin llamadas perdidas ni recepción desbordada al abrir.",
    ],
  },
]

export function sortedVideos(
  videos: readonly ClinvetiaVideo[] = clinvetiaVideos,
): ClinvetiaVideo[] {
  return [...videos].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
}

export function youtubeEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?rel=0`
}

export function videoBySlug(slug: string): ClinvetiaVideo | undefined {
  return clinvetiaVideos.find((video) => video.slug === slug)
}

export function blogPostPath(video: ClinvetiaVideo): string {
  return `/blog/${video.slug}`
}
