"use client"

import { useState } from "react"
import Image from "next/image"
import { Play } from "lucide-react"
import { youtubeEmbedUrl, type ClinvetiaVideo } from "@/lib/videos"

/**
 * Fachada de vídeo: no carga YouTube (ni sus cookies) hasta que la persona
 * pulsa reproducir. Sin youtubeId usa el reproductor nativo con videoUrl.
 */
export function VideoEmbed({ video }: { video: ClinvetiaVideo }) {
  const [playing, setPlaying] = useState(false)

  if (playing && video.youtubeId) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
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
        className="aspect-video w-full rounded-2xl bg-black"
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
      className="group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary/25 via-background to-secondary/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {video.poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={video.poster}
          alt=""
          className="absolute inset-0 h-full w-full object-contain"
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
