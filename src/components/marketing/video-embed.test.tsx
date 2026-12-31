import { fireEvent, render, screen } from "@testing-library/react"
import { vi } from "vitest"
import { describe, expect, it } from "vitest"

import { VideoEmbed } from "@/components/marketing/video-embed"
import type { ClinvetiaVideo } from "@/lib/videos"

const base: ClinvetiaVideo = {
  slug: "caso",
  title: "Caso de clínica",
  description: "",
  publishedAt: "2026-12-28",
  topics: [],
  poster: "/blog/poster-horizontal-clinvetia.svg",
  posterVertical: "/blog/poster-estilo-videos-clinvetia.svg",
}

describe("VideoEmbed", () => {
  it("renders a long video poster horizontal 16:9 covering the frame", () => {
    const { container } = render(<VideoEmbed video={{ ...base, format: "long" }} />)

    const frame = container.querySelector("[data-video-format]")
    expect(frame).toHaveAttribute("data-video-format", "long")
    expect(frame?.className).toContain("aspect-video")
    expect(frame?.className).toContain("w-full")

    const poster = container.querySelector("img")
    expect(poster).toHaveAttribute("src", "/blog/poster-horizontal-clinvetia.svg")
    expect(poster?.className).toContain("object-cover")
    expect(poster?.className).not.toContain("object-contain")
  })

  it("renders a Short poster vertical 9:16 centred and width-capped", () => {
    const { container } = render(<VideoEmbed video={{ ...base, format: "short" }} />)

    const frame = container.querySelector("[data-video-format]")
    expect(frame).toHaveAttribute("data-video-format", "short")
    expect(frame?.className).toContain("aspect-[9/16]")
    expect(frame?.className).toContain("mx-auto")
    expect(frame?.className).toContain("max-w-[min(100%,26rem)]")

    const poster = container.querySelector("img")
    expect(poster).toHaveAttribute("src", "/blog/poster-estilo-videos-clinvetia.svg")
    expect(poster?.className).toContain("object-cover")
  })

  it("loads the YouTube iframe only after pressing play", () => {
    const { container } = render(
      <VideoEmbed video={{ ...base, format: "long", youtubeId: "abc123" }} />,
    )
    expect(container.querySelector("iframe")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: /reproducir vídeo/i }))
    const iframe = container.querySelector("iframe")
    expect(iframe?.getAttribute("src")).toContain("youtube-nocookie.com/embed/abc123")
    expect(container.querySelector("[data-video-format]")?.className).toContain("aspect-video")
    expect(iframe?.getAttribute("src")).toContain("controls=0")
  })

  it("renders a native vertical player with poster for a Short file", () => {
    const { container } = render(
      <VideoEmbed
        video={{ ...base, format: "short", videoUrl: "https://example.com/short.mp4" }}
      />,
    )
    fireEvent.click(screen.getByRole("button", { name: /reproducir vídeo/i }))
    const player = container.querySelector("video")
    expect(container.querySelector("[data-video-format]")).toHaveAttribute("data-video-format", "short")
    expect(player).toHaveAttribute(
      "poster",
      "/blog/poster-estilo-videos-clinvetia.svg",
    )
    expect(container.querySelector("[data-video-format]")?.className).toContain("aspect-[9/16]")
  })

  it("falls back to the logo when the video has no poster", () => {
    const { container } = render(
      <VideoEmbed video={{ ...base, poster: undefined, posterVertical: undefined }} />,
    )
    expect(container.querySelector("img")?.getAttribute("src")).toContain("logo")
  })

  it("toggles play/pause on tap and fullscreen on the custom container", async () => {
    const requestFullscreen = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(HTMLElement.prototype, "requestFullscreen", {
      configurable: true,
      value: requestFullscreen,
    })
    render(<VideoEmbed video={{ ...base, format: "long", youtubeId: "abc123" }} />)
    fireEvent.click(screen.getByRole("button", { name: /reproducir vídeo/i }))
    expect(screen.getByRole("button", { name: /pausar vídeo/i })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: /pausar vídeo/i }))
    expect(screen.getByRole("button", { name: /reproducir vídeo/i })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: /pantalla completa/i }))
    expect(requestFullscreen).toHaveBeenCalled()
  })

  it("has volume slider and mute, and falls back to fixed fullscreen without API", () => {
    Object.defineProperty(HTMLElement.prototype, "requestFullscreen", { configurable: true, value: undefined })
    const { container } = render(<VideoEmbed video={{ ...base, format: "long", youtubeId: "abc123" }} />)
    fireEvent.click(screen.getByRole("button", { name: /reproducir vídeo/i }))
    const slider = screen.getByLabelText(/volumen/i)
    fireEvent.change(slider, { target: { value: "30" } })
    expect(slider).toHaveValue("30")
    fireEvent.click(screen.getByRole("button", { name: /silenciar/i }))
    expect(screen.getByRole("button", { name: /activar sonido/i })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: /pantalla completa/i }))
    expect(container.querySelector("[data-video-stage]")?.className).toContain("fixed")
    expect(screen.getByRole("button", { name: /salir de pantalla completa/i })).toBeTruthy()
    // Fullscreen va a la izquierda, antes que volumen, para que Moka no lo tape
    const fs = screen.getByRole("button", { name: /salir de pantalla completa/i })
    expect(fs.compareDocumentPosition(slider) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(container.querySelector("[data-video-stage]")).toBeTruthy()
  })

  it("stays in fixed immersive mode when requestFullscreen rejects (iPhone Safari)", async () => {
    const requestFullscreen = vi.fn().mockRejectedValue(new Error("not supported"))
    Object.defineProperty(HTMLElement.prototype, "requestFullscreen", {
      configurable: true,
      value: requestFullscreen,
    })
    const { container } = render(
      <div data-glass-card="" style={{ backdropFilter: "blur(12px)" }}>
        <VideoEmbed video={{ ...base, format: "long", youtubeId: "abc123" }} />
      </div>,
    )
    fireEvent.click(screen.getByRole("button", { name: /pantalla completa/i }))
    const stage = container.querySelector("[data-video-stage]")
    expect(requestFullscreen).toHaveBeenCalled()
    expect(stage).toHaveAttribute("data-video-immersive", "true")
    expect(stage?.className).toContain("fixed")
    expect(stage?.className).toContain("w-[100dvw]")
    expect(stage?.className).toContain("h-[100dvh]")
    expect(stage?.className).toContain("z-[9999]")
    expect(document.body.style.overflow).toBe("hidden")
    // El ancestro con backdrop-filter deja de atrapar el fixed.
    const card = container.querySelector("[data-glass-card]") as HTMLElement
    expect(card.style.backdropFilter).toBe("none")
    // Esc sale del inmersivo y restaura scroll y ancestro.
    fireEvent.keyDown(document, { key: "Escape" })
    expect(stage).toHaveAttribute("data-video-immersive", "false")
    expect(stage?.className).not.toContain("fixed")
    expect(document.body.style.overflow).not.toBe("hidden")
    expect(card.style.backdropFilter).toBe("blur(12px)")
  })

  it("enters immersive immediately and exits with the close button", () => {
    Object.defineProperty(HTMLElement.prototype, "requestFullscreen", {
      configurable: true,
      value: vi.fn().mockResolvedValue(undefined),
    })
    const { container } = render(
      <VideoEmbed video={{ ...base, format: "long", youtubeId: "abc123" }} />,
    )
    fireEvent.click(screen.getByRole("button", { name: /pantalla completa/i }))
    const stage = container.querySelector("[data-video-stage]")
    expect(stage).toHaveAttribute("data-video-immersive", "true")
    expect(stage?.className).toContain("fixed")
    fireEvent.click(screen.getByRole("button", { name: /cerrar pantalla completa/i }))
    expect(stage).toHaveAttribute("data-video-immersive", "false")
    expect(document.body.style.overflow).not.toBe("hidden")
  })

  it("shows pointer cursor on every player control", () => {
    Object.defineProperty(HTMLElement.prototype, "requestFullscreen", {
      configurable: true,
      value: vi.fn().mockResolvedValue(undefined),
    })
    render(<VideoEmbed video={{ ...base, format: "long", youtubeId: "abc123" }} />)
    // Pantalla de play/pause, play/pause, mute y pantalla completa.
    for (const button of screen.getAllByRole("button")) {
      expect(button.className).toContain("cursor-pointer")
    }
    expect(screen.getByLabelText(/volumen/i).className).toContain("cursor-pointer")
    // El botón cerrar solo aparece en pantalla completa.
    fireEvent.click(screen.getByRole("button", { name: /pantalla completa/i }))
    expect(
      screen.getByRole("button", { name: /cerrar pantalla completa/i }).className,
    ).toContain("cursor-pointer")
  })
})
