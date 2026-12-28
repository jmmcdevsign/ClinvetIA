"use client"

import { useState } from "react"
import Image from "next/image"
import { Play } from "lucide-react"
import {
  videoFormat,
  videoFrameClass,
  videoPoster,
  youtubeEmbedUrl,
  type ClinvetiaVideo,
} from "@/lib/videos"

/**
 * Fachada de vídeo: no carga YouTube (ni sus cookies) hasta que la persona
 * pulsa reproducir. Sin youtubeId usa el reproductor nativo con videoUrl.
 * El marco sigue la orientación: largo horizontal 16:9 a todo el ancho,
 * Short vertical 9:16 centrado y acotado; el póster lo cubre sin bandas.
 */
export function VideoEmbed({ video }: { video: ClinvetiaVideo }) {
  const [playing, setPlaying] = useState(false)
  const format = videoFormat(video)
  const frameClass = videoFrameClass(video)
  const poster = videoPoster(video)

  if (playing && video.youtubeId) {
    return (
      <div
        data-video-format={format}
        className={`relative overflow-hidden rounded-2xl bg-black ${frameClass}`}
      >
        <iframe
          src={`${youtubeEmbedUrl(video.youtubeId)}&autoplay=1`}
          title={video.title}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    )
  }

  if (!video.youtubeId && video.videoUrl) {
    return (
      <video
        controls
        preload="none"
        poster={poster}
        data-video-format={format}
        className={`rounded-2xl bg-black object-cover ${frameClass}`}
        aria-label={video.title}
      >
        <source src={video.videoUrl} />
      </video>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Reproducir vídeo: ${video.title}`}
      data-video-format={format}
      className={`group relative flex items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary/25 via-background to-secondary/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${frameClass}`}
    >
      {poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={poster}
          alt=""
          width={format === "short" ? 900 : 1600}
          height={format === "short" ? 1600 : 900}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <Image
          src="/logo.png"
          alt=""
          width={96}
          height={96}
          className="absolute h-24 w-auto opacity-25"
        />
      )}
      <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-200 group-hover:scale-105">
        <Play className="h-7 w-7 fill-current" aria-hidden />
      </span>
      {video.duration && (
        <span className="absolute right-3 bottom-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">
          {video.duration}
        </span>
      )}
    </button>
  )
}
