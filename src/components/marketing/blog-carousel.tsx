"use client"

import { useMemo, useRef, useState } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Play } from "lucide-react"

import { BlogDate } from "@/components/marketing/blog-date"
import { badgeVariants } from "@/components/ui/badge"
import { GlassCard } from "@/components/ui/GlassCard"
import {
  blogPostPath,
  videoPoster,
  type ClinvetiaVideo,
} from "@/lib/videos"

/**
 * Carrusel de posts/vídeos del blog filtrando por etiquetas (topics):
 * chips «Todas» + etiquetas existentes, pista arrastrable con scroll-snap
 * y flechas. Las badges de cada tarjeta filtran igual que los chips.
 * Sin descripciones visibles: solo póster, fecha, título y etiquetas.
 */
export function BlogCarousel({
  videos,
  initialTag,
}: {
  videos: readonly ClinvetiaVideo[]
  initialTag?: string
}) {
  const tags = useMemo(() => {
    const seen = new Map<string, string>()
    for (const video of videos) {
      for (const topic of video.topics) {
        const key = topic.toLocaleLowerCase("es-ES")
        if (!seen.has(key)) seen.set(key, topic)
      }
    }
    return [...seen.values()]
  }, [videos])

  const [selected, setSelected] = useState<string | null>(() => {
    if (!initialTag) return null
    const match = tags.find(
      (tag) =>
        tag.toLocaleLowerCase("es-ES") ===
        initialTag.trim().toLocaleLowerCase("es-ES"),
    )
    return match ?? initialTag
  })
  const trackRef = useRef<HTMLUListElement>(null)
  const dragRef = useRef<{ startX: number; startScroll: number; moved: boolean } | null>(null)

  const filtered = selected
    ? videos.filter((video) =>
        video.topics.some(
          (topic) =>
            topic.toLocaleLowerCase("es-ES") ===
            selected.toLocaleLowerCase("es-ES"),
        ),
      )
    : videos

  const select = (tag: string | null) => {
    setSelected(tag)
    if (trackRef.current) trackRef.current.scrollLeft = 0
    if (typeof window !== "undefined") {
      const url = tag ? `/blog?tema=${encodeURIComponent(tag)}` : "/blog"
      window.history.replaceState(null, "", url)
    }
  }

  const scrollByPage = (direction: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({ left: direction * track.clientWidth * 0.85, behavior: "smooth" })
  }

  return (
    <div data-blog-carousel="">
      <div
        className="mb-6 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filtrar por etiqueta"
      >
        <button
          type="button"
          data-tag-chip="Todas"
          aria-pressed={selected === null}
          onClick={() => select(null)}
          className={
            selected === null
              ? "rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              : "rounded-full border border-border/60 bg-background/60 px-4 py-2 text-sm font-semibold text-foreground hover:border-primary/60"
          }
        >
          Todas
        </button>
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            data-tag-chip={tag}
            aria-pressed={selected === tag}
            onClick={() => select(tag)}
            className={
              selected === tag
                ? "rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                : "rounded-full border border-border/60 bg-background/60 px-4 py-2 text-sm font-semibold text-foreground hover:border-primary/60"
            }
          >
            {tag}
          </button>
        ))}
        <span className="ml-auto flex gap-2">
          <button
            type="button"
            aria-label="Posts anteriores"
            onClick={() => scrollByPage(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border/60 bg-background/60 text-foreground hover:border-primary/60"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Posts siguientes"
            onClick={() => scrollByPage(1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border/60 bg-background/60 text-foreground hover:border-primary/60"
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="text-muted-foreground">
          No hay posts con esta etiqueta todavía.
        </p>
      ) : (
        <ul
          ref={trackRef}
          aria-label="Carrusel de posts y vídeos"
          data-carousel-track=""
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden cursor-grab active:cursor-grabbing"
          onPointerDown={(event) => {
            if (event.pointerType !== "mouse") return
            dragRef.current = {
              startX: event.clientX,
              startScroll: event.currentTarget.scrollLeft,
              moved: false,
            }
          }}
          onPointerMove={(event) => {
            const drag = dragRef.current
            if (!drag) return
            const delta = event.clientX - drag.startX
            if (Math.abs(delta) > 6) drag.moved = true
            if (drag.moved) event.currentTarget.scrollLeft = drag.startScroll - delta
          }}
          onPointerUp={() => {
            // Deja el flag un tick para que el click posterior al arrastre
            // no abra la tarjeta; un tap/click limpio sí navega.
            const drag = dragRef.current
            setTimeout(() => {
              if (dragRef.current === drag) dragRef.current = null
            }, 0)
          }}
          onPointerCancel={() => {
            dragRef.current = null
          }}
          onClickCapture={(event) => {
            if (dragRef.current?.moved) {
              event.preventDefault()
              event.stopPropagation()
              dragRef.current = null
            }
          }}
        >
          {filtered.map((video) => (
            <li
              key={video.slug}
              data-carousel-item={video.slug}
              className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[31.5%]"
            >
              <GlassCard className="h-full p-4">
                <Link
                  href={blogPostPath(video)}
                  aria-label={`Leer el caso completo: ${video.title}`}
                  className="relative block aspect-video overflow-hidden rounded-2xl bg-black ring-1 ring-white/10"
                  draggable={false}
                >
                  {videoPoster(video) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={videoPoster(video)}
                      alt=""
                      width={1600}
                      height={900}
                      draggable={false}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : null}
                  <span className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/40">
                    <Play className="h-5 w-5 fill-current" aria-hidden />
                  </span>
                  {video.duration && (
                    <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">
                      {video.duration}
                    </span>
                  )}
                </Link>
                <div className="px-2 pt-4">
                  <p className="mb-1 text-sm font-medium text-muted-foreground">
                    <BlogDate isoDate={video.publishedAt} />
                    {video.duration ? ` · ${video.duration}` : ""}
                  </p>
                  <h3 className="mb-2 text-xl font-bold">
                    <Link href={blogPostPath(video)} className="hover:underline">
                      {video.title}
                    </Link>
                  </h3>
                  {video.topics.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-2" aria-label="Etiquetas del post">
                      {video.topics.map((topic) => (
                        <li key={topic}>
                          <button
                            type="button"
                            data-tag-badge={topic}
                            aria-label={`Filtrar por ${topic}`}
                            aria-pressed={selected === topic}
                            onClick={() => select(topic)}
                            className={badgeVariants({ variant: "outline" })}
                          >
                            {topic}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </GlassCard>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
