/**
 * Vídeos de Clinvetia.
 *
 * El vídeo de producto («El WhatsApp de las 23 h») forma parte permanente de
 * la información del producto en la home (sección /#video), no del blog.
 * El blog es para noticias y novedades semanales de interés para las
 * clínicas: queda oculto (`BLOG_VISIBLE = false`, sin enlaces en menú, pie
 * ni sitemap y con /blog redirigiendo a /#video) hasta publicar el primer
 * post; entonces se pone a `true` y se añade la entrada a `clinvetiaVideos`
 * con su `youtubeId` (o `videoUrl`). No inventes fechas ni duraciones.
 */

/** Blog visible en la web. Oculto hasta el primer post de noticias. */
export const BLOG_VISIBLE = false
/** Vídeo largo horizontal 16:9 o Short vertical 9:16. */
export type VideoFormat = "long" | "short"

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
  /**
   * Formato del vídeo: "long" horizontal 16:9 (por defecto) o "short"
   * vertical 9:16. Si falta, se infiere de una URL /shorts/.
   */
  format?: VideoFormat
  /** Póster en la orientación del formato (16:9 largo, 9:16 Short). */
  poster?: string
  /** Póster vertical 9:16, para reutilizar la pieza como Short. */
  posterVertical?: string
  /** Párrafos del artículo del blog. */
  body?: readonly string[]
}

export const clinvetiaVideos: readonly ClinvetiaVideo[] = [
  {
    slug: "whatsapp-urgencias-veterinarias-fuera-de-horario",
    title: "El WhatsApp de las 23 h: la urgencia que no espera a que abras",
    description:
      "Cómo Clinvetia atiende por WhatsApp fuera de horario, clasifica la urgencia veterinaria y cierra la cita sin cargar a recepción.",
    publishedAt: "2026-12-30",
    duration: "1:30",
    youtubeId: "6APC1e76oEM",
    topics: ["WhatsApp", "Urgencias", "Triaje", "Agenda"],
    format: "long",
    poster: "/blog/poster-horizontal-clinvetia.svg",
    posterVertical: "/blog/poster-estilo-videos-clinvetia.svg",
    body: [
      "Son las 23:00 y una persona dueña escribe a la clínica porque su mascota no quiere comer y tiene la tripa hinchada. Si nadie responde, esa urgencia puede acabar en otra clínica.",
      "Clinvetia entiende la consulta, clasifica la urgencia, verifica la agenda y propone el hueco que encaja. No diagnostica: clasifica y deriva, y la decisión clínica sigue siendo del equipo veterinario.",
      "El resultado es una cita cerrada con su recordatorio, sin llamadas perdidas ni recepción desbordada al abrir.",
    ],
  },
]

/** Vídeo permanente de producto, incrustado en la home (/#video). */
export const productVideo: ClinvetiaVideo = clinvetiaVideos[0]

export function sortedVideos(
  videos: readonly ClinvetiaVideo[] = clinvetiaVideos,
): ClinvetiaVideo[] {
  return [...videos].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
}

export function youtubeEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?rel=0&controls=0&enablejsapi=1&playsinline=1&modestbranding=1&iv_load_policy=3`
}

export function videoBySlug(slug: string): ClinvetiaVideo | undefined {
  return clinvetiaVideos.find((video) => video.slug === slug)
}

export function blogPostPath(video: ClinvetiaVideo): string {
  return `/blog/${video.slug}`
}

/** Formato efectivo: el declarado o el inferido de una URL de Shorts. */
export function videoFormat(video: ClinvetiaVideo): VideoFormat {
  if (video.format) return video.format
  const url = video.videoUrl ?? ""
  return /\/shorts\//.test(url) ? "short" : "long"
}

/** Póster que toca según la orientación del vídeo. */
export function videoPoster(video: ClinvetiaVideo): string | undefined {
  return videoFormat(video) === "short"
    ? (video.posterVertical ?? video.poster)
    : video.poster
}

/** Clases del contenedor: 16:9 a todo el ancho o 9:16 centrado y acotado. */
export function videoFrameClass(video: ClinvetiaVideo): string {
  return videoFormat(video) === "short"
    ? "aspect-[9/16] w-full max-w-[min(100%,26rem)] mx-auto"
    : "aspect-video w-full"
}

/** Ruta del blog filtrado por familia/tema (destino de los badges). */
export function topicPath(topic: string): string {
  return `/blog?tema=${encodeURIComponent(topic)}`
}

/** Artículos de la misma familia/tema, del más reciente al más antiguo. */
export function videosByTopic(
  topic: string,
  videos: readonly ClinvetiaVideo[] = clinvetiaVideos,
): ClinvetiaVideo[] {
  const wanted = topic.trim().toLocaleLowerCase("es-ES")
  return sortedVideos(videos).filter((video) =>
    video.topics.some((t) => t.toLocaleLowerCase("es-ES") === wanted),
  )
}

/** Otros artículos que comparten algún tema con este. */
export function relatedVideos(
  video: ClinvetiaVideo,
  videos: readonly ClinvetiaVideo[] = clinvetiaVideos,
): ClinvetiaVideo[] {
  const topics = new Set(video.topics.map((t) => t.toLocaleLowerCase("es-ES")))
  return sortedVideos(videos).filter(
    (other) =>
      other.slug !== video.slug &&
      other.topics.some((t) => topics.has(t.toLocaleLowerCase("es-ES"))),
  )
}

/** Duración legible ("1:30" o "1:02:03") a ISO 8601 ("PT1M30S") para VideoObject. */
export function iso8601Duration(duration: string | undefined): string | undefined {
  if (!duration) return undefined
  const parts = duration.split(":").map((part) => Number(part))
  if (parts.length < 2 || parts.length > 3 || parts.some((part) => !Number.isInteger(part) || part < 0)) {
    return undefined
  }
  const [hours, minutes, seconds] =
    parts.length === 3 ? parts : [0, parts[0], parts[1]]
  const segments = [
    hours > 0 ? `${hours}H` : "",
    minutes > 0 ? `${minutes}M` : "",
    seconds > 0 || (hours === 0 && minutes === 0) ? `${seconds}S` : "",
  ].join("")
  return `PT${segments}`
}
