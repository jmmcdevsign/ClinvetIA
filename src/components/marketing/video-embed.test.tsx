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
})
