"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX, X } from "lucide-react"
import {
  videoFormat,
  videoFrameClass,
  videoPoster,
  youtubeEmbedUrl,
  type ClinvetiaVideo,
} from "@/lib/videos"

/**
 * Reproductor Clinvetia, igual que el de jmmcdevsign pero con los colores
 * Clinvetia: fachada con póster sin cargar YouTube hasta pulsar, chrome
 * propio, toque en pantalla para play/pause y fullscreen del contenedor
 * custom (nunca abre YouTube). En iPhone Safari, sin Fullscreen API en
 * contenedores, usa capa fija a pantalla completa.
 */
export function VideoEmbed({ video }: { video: ClinvetiaVideo }) {
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [nativeFs, setNativeFs] = useState(false)
  const [volume, setVolume] = useState(80)
  const [muted, setMuted] = useState(false)
  const frameRef = useRef<HTMLDivElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const nativeRef = useRef<HTMLVideoElement>(null)
  const format = videoFormat(video)
  const frameClass = videoFrameClass(video)
  const poster = videoPoster(video)

  const command = useCallback((func: string, args: unknown[] = []) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args }),
      "https://www.youtube-nocookie.com",
    )
  }, [])

  const applyVolume = useCallback((nextVolume: number, nextMuted: boolean) => {
    if (video.youtubeId) {
      command("setVolume", [nextVolume])
      command(nextMuted || nextVolume === 0 ? "mute" : "unMute")
    } else if (nativeRef.current) {
      nativeRef.current.volume = nextVolume / 100
      nativeRef.current.muted = nextMuted || nextVolume === 0
    }
  }, [command, video.youtubeId])

  const changeVolume = (value: number) => {
    setVolume(value)
    setMuted(value === 0)
    applyVolume(value, value === 0)
  }
  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    applyVolume(volume, next)
  }

  const toggle = useCallback(() => {
    if (!video.youtubeId && !video.videoUrl) return
    if (!started) {
      setStarted(true)
      setPlaying(true)
      return
    }
    if (video.youtubeId) {
      command(playing ? "pauseVideo" : "playVideo")
    } else if (nativeRef.current) {
      if (playing) nativeRef.current.pause()
      else void nativeRef.current.play()
    }
    setPlaying((value) => !value)
  }, [command, playing, started, video.youtubeId, video.videoUrl])

  const nativeActiveRef = useRef(false)

  const exitFullscreen = useCallback(() => {
    setExpanded(false)
    nativeActiveRef.current = false
    setNativeFs(false)
    const doc = document as Document & { webkitExitFullscreen?: () => Promise<void> }
    try {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
      else if (doc.webkitExitFullscreen) void doc.webkitExitFullscreen()
    } catch {
      // El modo inmersivo fijo ya se ha cerrado; el nativo es solo mejora.
    }
  }, [])

  const toggleFullscreen = useCallback(() => {
    const frame = frameRef.current
    if (!frame) return
    if (expanded || nativeActiveRef.current) {
      exitFullscreen()
      return
    }
    // SIEMPRE primero el modo inmersivo fijo (100dvw/100dvh): en iPhone
    // Safari no hay Fullscreen API para contenedores y depender de ella
    // dejaba el botón sin efecto visible. El nativo se intenta después,
    // solo como mejora, y si falla o no existe se mantiene el fijo.
    setExpanded(true)
    try {
      const el = frame as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void> | void
      }
      const request = el.requestFullscreen
        ? el.requestFullscreen()
        : el.webkitRequestFullscreen
          ? el.webkitRequestFullscreen()
          : undefined
      if (request && typeof request.catch === "function") {
        request.catch(() => {
          nativeActiveRef.current = false
          setNativeFs(false)
        })
      }
    } catch {
      nativeActiveRef.current = false
      setNativeFs(false)
    }
  }, [expanded, exitFullscreen])

  useEffect(() => {
    const onChange = () => {
      const active = Boolean(document.fullscreenElement)
      if (active) {
        nativeActiveRef.current = true
        setNativeFs(true)
      } else if (nativeActiveRef.current) {
        // Esc del navegador salió del nativo: salir también del inmersivo.
        nativeActiveRef.current = false
        setNativeFs(false)
        setExpanded(false)
      }
    }
    document.addEventListener("fullscreenchange", onChange)
    document.addEventListener("webkitfullscreenchange", onChange)
    return () => {
      document.removeEventListener("fullscreenchange", onChange)
      document.removeEventListener("webkitfullscreenchange", onChange)
    }
  }, [])

  useEffect(() => {
    if (!expanded) return
    const previousBodyOverflow = document.body.style.overflow
    const previousHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = "hidden"
    document.documentElement.style.overflow = "hidden"
    // Causa raíz en iPhone: un ancestro con backdrop-filter/filter/transform
    // (la tarjeta Liquid Glass) crea bloque contenedor y el `fixed inset-0`
    // quedaba atrapado dentro de la tarjeta en vez de ocupar el viewport.
    // Se neutralizan esos ancestros mientras dura el inmersivo (quedan
    // tapados por el overlay oscuro) y se restauran al salir, sin mover
    // el iframe de sitio para no reiniciar la reproducción.
    const neutralized: Array<{
      el: HTMLElement
      backdropFilter: string
      filter: string
      transform: string
      willChange: string
      contain: string
    }> = []
    let ancestor =
      document.querySelector('[data-video-immersive="true"]')?.parentElement ?? null
    while (ancestor && ancestor !== document.body) {
      const style = window.getComputedStyle(ancestor)
      if (
        style.backdropFilter !== "none" ||
        style.filter !== "none" ||
        style.transform !== "none" ||
        style.willChange.includes("transform") ||
        style.contain !== "none"
      ) {
        neutralized.push({
          el: ancestor,
          backdropFilter: ancestor.style.backdropFilter,
          filter: ancestor.style.filter,
          transform: ancestor.style.transform,
          willChange: ancestor.style.willChange,
          contain: ancestor.style.contain,
        })
        ancestor.style.backdropFilter = "none"
        ancestor.style.setProperty("-webkit-backdrop-filter", "none")
        ancestor.style.filter = "none"
        ancestor.style.transform = "none"
        ancestor.style.willChange = "auto"
        ancestor.style.contain = "none"
      }
      ancestor = ancestor.parentElement
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") exitFullscreen()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = previousBodyOverflow
      document.documentElement.style.overflow = previousHtmlOverflow
      for (const item of neutralized) {
        item.el.style.backdropFilter = item.backdropFilter
        item.el.style.removeProperty("-webkit-backdrop-filter")
        item.el.style.filter = item.filter
        item.el.style.transform = item.transform
        item.el.style.willChange = item.willChange
        item.el.style.contain = item.contain
      }
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [expanded, exitFullscreen])

  const isFullscreen = expanded || nativeFs
  return (
    <div
      ref={frameRef}
      data-video-stage=""
      data-video-immersive={expanded ? "true" : "false"}
      className={
        expanded
          ? "fixed inset-0 z-[9999] flex h-[100dvh] w-[100dvw] items-center justify-center bg-black p-0"
          : "relative rounded-[1.75rem] bg-[#04060c] p-2 shadow-[0_24px_70px_-18px_rgba(2,6,23,0.85)] ring-1 ring-black/60 sm:p-3 [&:fullscreen]:flex [&:fullscreen]:h-full [&:fullscreen]:w-full [&:fullscreen]:items-center [&:fullscreen]:justify-center [&:fullscreen]:rounded-none [&:fullscreen]:bg-black [&:fullscreen]:p-0"
      }
    >
    <div
      data-video-format={format}
      className={
        isFullscreen
          ? "group relative h-full w-full overflow-hidden bg-black"
          : `group relative overflow-hidden rounded-2xl bg-black ring-1 ring-white/10 ${frameClass} ${format === "long" ? "[@media(orientation:landscape)]:mx-auto [@media(orientation:landscape)]:w-[min(100%,calc((100dvh-7rem)*16/9))]" : "[@media(orientation:landscape)]:max-h-[calc(100dvh-7rem)]"}`
      }
    >
      <div className="absolute inset-0">
        {started && video.youtubeId ? (
          <iframe
            ref={iframeRef}
            src={`${youtubeEmbedUrl(video.youtubeId)}&autoplay=1&mute=1&origin=${encodeURIComponent(window.location.origin)}`}
            title={video.title}
            className="absolute inset-0 h-full w-full scale-[1.03]"
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            onLoad={() => { command("playVideo"); setTimeout(() => applyVolume(volume, muted), 800) }}
            loading="lazy"
          />
        ) : started && video.videoUrl ? (
          <video
            ref={nativeRef}
            autoPlay
            playsInline
            preload="metadata"
            poster={poster}
            className="absolute inset-0 h-full w-full object-cover"
            aria-label={video.title}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          >
            <source src={video.videoUrl} />
          </video>
        ) : poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={poster}
            alt=""
            width={format === "short" ? 900 : 1600}
            height={format === "short" ? 1600 : 900}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/25 via-background to-secondary/25">
            <Image src="/logo.png" alt="" width={96} height={96} className="h-24 w-auto opacity-25" />
          </div>
        )}

        <button
          type="button"
          onClick={toggle}
          aria-label={`${playing ? "Pausar" : "Reproducir"} vídeo: ${video.title}`}
          className="absolute inset-0 flex cursor-pointer items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {!playing && (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/40">
              <Play className="h-7 w-7 fill-current" aria-hidden />
            </span>
          )}
        </button>

        <div className={`absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-black/95 px-3 sm:px-4 ${isFullscreen ? "h-[calc(3rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)]" : "pointer-events-none h-12"}`}>
          <span className="text-xs font-bold tracking-widest text-white">
            {"{ VIDEO // "}
            <span className="text-secondary">CLINVETIA</span>
            {" }"}
          </span>
          <span className="flex items-center gap-2">
            {video.duration && (
              <span className="rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">
                {video.duration}
              </span>
            )}
            {isFullscreen && (
              <button
                type="button"
                onClick={exitFullscreen}
                aria-label="Cerrar pantalla completa"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            )}
          </span>
        </div>

        <div className={`absolute inset-x-0 bottom-0 z-10 flex items-center gap-1.5 bg-black/95 py-2 pl-2 sm:gap-3 sm:pl-4 ${isFullscreen ? "h-[calc(3.5rem+env(safe-area-inset-bottom))] pb-[calc(0.5rem+env(safe-area-inset-bottom))] pr-3 [@media(orientation:landscape)]:gap-3 [@media(orientation:landscape)]:pr-4 [@media(orientation:portrait)]:gap-1.5" : "h-14 pr-24 [@media(orientation:landscape)]:pr-4"}`}>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pausar" : "Reproducir"}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground"
          >
            {playing ? (
              <Pause className="h-5 w-5 fill-current" aria-hidden />
            ) : (
              <Play className="h-5 w-5 fill-current" aria-hidden />
            )}
          </button>
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            aria-label={expanded || nativeFs ? "Salir de pantalla completa" : "Pantalla completa"}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-secondary text-secondary-foreground"
          >
            {expanded || nativeFs ? (
              <Minimize className="h-5 w-5" aria-hidden />
            ) : (
              <Maximize className="h-5 w-5" aria-hidden />
            )}
          </button>
          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
            <button type="button" onClick={toggleMute} aria-label={muted || volume === 0 ? "Activar sonido" : "Silenciar"} className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white">
              {muted || volume === 0 ? <VolumeX className="h-5 w-5" aria-hidden /> : <Volume2 className="h-5 w-5" aria-hidden />}
            </button>
            <input type="range" min={0} max={100} value={muted ? 0 : volume} onChange={(e) => changeVolume(Number(e.target.value))} aria-label="Volumen" className="w-full min-w-0 max-w-20 flex-1 cursor-pointer accent-[var(--secondary)] [@media(orientation:landscape)]:max-w-44 sm:max-w-44" />
          </div>
        </div>
      </div>
    </div>
    </div>
  )
}
