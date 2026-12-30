/**
 * Vídeos largos de Clinvetia publicados en la web (/blog).
 *
 * Flujo editorial acordado: cada jueves se publica un vídeo largo aquí y su
 * Short en Instagram y Facebook (jmmcdevsign sale los lunes). Para añadir un vídeo, agrega una entrada a
 * `clinvetiaVideos` con su `youtubeId` (o `videoUrl` si se aloja fuera de
 * YouTube) y aparecerá automáticamente en la página, del más reciente al
 * más antiguo. No inventes fechas ni duraciones: usa las reales del vídeo.
 */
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
    title: "El WhatsApp de las 23h: la urgencia que no espera a que abras",
    description:
      "Qué pasa con las consultas veterinarias que llegan de noche por WhatsApp y cómo clasificarlas por urgencia y cerrar la cita sin cargar a recepción.",
    publishedAt: "2026-12-30",
    duration: "1:30",
    youtubeId: "6APC1e76oEM",
    topics: ["WhatsApp", "Urgencias", "Triaje", "Agenda"],
    format: "long",
    poster: "/blog/portada-whatsapp-23h.svg",
    posterVertical: "/blog/poster-estilo-videos-clinvetia.svg",
    body: [
      "Son las 23:00. La clínica está cerrada, recepción ya no está, y un dueño escribe por WhatsApp: «Toby no quiere comer y tiene la tripa hinchada».",
      "Ese mensaje no puede esperar a mañana, pero tampoco debería depender de que alguien del equipo esté pendiente del móvil toda la noche. Y si nadie responde, esa urgencia no desaparece: se va a otra clínica.",
      "Responder rápido no basta. El problema de fuera de horario no es solo contestar. Es entender qué está pasando, clasificar si es una urgencia o algo que puede esperar a primera hora, mirar la disponibilidad real de la agenda y cerrar la cita. Cuatro pasos que, hechos a mano y de madrugada, cargan justo a la persona que más falta hace por la mañana: recepción.",
      "Así se resuelve el flujo. Con Clinvetia, la consulta entra por WhatsApp, se entiende y se clasifica por urgencia, y se cruza con la agenda para proponer el hueco que encaja. El dueño recibe la cita confirmada y su recordatorio, y el equipo se encuentra por la mañana el caso ordenado, con su prioridad ya marcada.",
      "Importante: la IA no diagnostica. Clasifica y deriva; la decisión clínica sigue siendo del veterinario, como debe ser.",
      "Lo que gana la clínica: ninguna consulta nocturna queda sin respuesta, recepción deja de ser el cuello de botella y el dueño siente que su clínica está ahí también a las 23:00. No es un chatbot que contesta por contestar: es un sistema de atención inteligente pensado para clínicas veterinarias.",
      "¿Tu clínica responde fuera de horario? Reserva una demo en clinvetia.com y te enseñamos el flujo completo, de la consulta a la cita confirmada.",
    ],
  },
]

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
