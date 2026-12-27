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
}

export const clinvetiaVideos: readonly ClinvetiaVideo[] = []

export function sortedVideos(
  videos: readonly ClinvetiaVideo[] = clinvetiaVideos,
): ClinvetiaVideo[] {
  return [...videos].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
}

export function youtubeEmbedUrl(youtubeId: string): string {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?rel=0`
}
