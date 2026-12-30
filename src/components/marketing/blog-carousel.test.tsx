import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { BlogCarousel } from "@/components/marketing/blog-carousel"
import type { ClinvetiaVideo } from "@/lib/videos"

const videos: ClinvetiaVideo[] = [
  {
    slug: "whatsapp-23h",
    title: "El WhatsApp de las 23 h",
    description: "Descripción que no debe verse en el carrusel",
    publishedAt: "2026-12-30",
    duration: "1:30",
    youtubeId: "abc123",
    topics: ["WhatsApp", "Urgencias"],
    poster: "/blog/poster-horizontal-clinvetia.svg",
  },
  {
    slug: "agenda-clinica",
    title: "Agenda sin huecos muertos",
    description: "Otra descripción oculta",
    publishedAt: "2026-12-23",
    duration: "2:00",
    youtubeId: "def456",
    topics: ["Agenda"],
    poster: "/blog/poster-horizontal-clinvetia.svg",
  },
  {
    slug: "triaje-whatsapp",
    title: "Triaje por WhatsApp",
    description: "Tercera descripción oculta",
    publishedAt: "2026-12-16",
    topics: ["WhatsApp", "Triaje"],
    poster: "/blog/poster-horizontal-clinvetia.svg",
  },
]

function itemSlugs(container: HTMLElement) {
  return [...container.querySelectorAll("[data-carousel-item]")].map((el) =>
    el.getAttribute("data-carousel-item"),
  )
}

describe("BlogCarousel", () => {
  it("renders Todas plus existing tags and all posts in a snap carousel", () => {
    const { container } = render(<BlogCarousel videos={videos} />)
    for (const chip of ["Todas", "WhatsApp", "Urgencias", "Agenda", "Triaje"]) {
      expect(container.querySelector(`[data-tag-chip="${chip}"]`)).toBeTruthy()
    }
    expect(itemSlugs(container)).toEqual([
      "whatsapp-23h",
      "agenda-clinica",
      "triaje-whatsapp",
    ])
    const track = container.querySelector("[data-carousel-track]")
    expect(track?.className).toContain("snap-x")
    expect(track?.className).toContain("overflow-x-auto")
    expect(screen.getByRole("button", { name: /posts anteriores/i })).toBeTruthy()
    expect(screen.getByRole("button", { name: /posts siguientes/i })).toBeTruthy()
    // Sin descripciones visibles en las tarjetas.
    expect(screen.queryByText(/descripción que no debe verse/i)).toBeNull()
    expect(screen.queryByText(/otra descripción oculta/i)).toBeNull()
  })

  it("filters items when a tag chip is pressed and Todas restores them", () => {
    const { container } = render(<BlogCarousel videos={videos} />)
    fireEvent.click(container.querySelector('[data-tag-chip="Agenda"]')!)
    expect(itemSlugs(container)).toEqual(["agenda-clinica"])
    expect(container.querySelector('[data-tag-chip="Agenda"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    )
    fireEvent.click(container.querySelector('[data-tag-chip="WhatsApp"]')!)
    expect(itemSlugs(container)).toEqual(["whatsapp-23h", "triaje-whatsapp"])
    fireEvent.click(container.querySelector('[data-tag-chip="Todas"]')!)
    expect(itemSlugs(container)).toHaveLength(3)
  })

  it("tag badges on cards filter the same way as chips", () => {
    const { container } = render(<BlogCarousel videos={videos} />)
    fireEvent.click(
      screen.getAllByRole("button", { name: /filtrar por triaje/i })[0],
    )
    expect(itemSlugs(container)).toEqual(["triaje-whatsapp"])
    expect(container.querySelector('[data-tag-chip="Triaje"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    )
  })

  it("honours the initial tag coming from a badge link (?tema=)", () => {
    const { container } = render(
      <BlogCarousel videos={videos} initialTag="urgencias" />,
    )
    expect(itemSlugs(container)).toEqual(["whatsapp-23h"])
    expect(container.querySelector('[data-tag-chip="Urgencias"]')).toHaveAttribute(
      "aria-pressed",
      "true",
    )
  })

  it("arrows scroll the track and mouse drag scrolls without opening cards", () => {
    const { container } = render(<BlogCarousel videos={videos} />)
    const track = container.querySelector("[data-carousel-track]") as HTMLElement
    const scrollBy = vi.fn()
    Object.defineProperty(track, "scrollBy", { configurable: true, value: scrollBy })
    Object.defineProperty(track, "clientWidth", { configurable: true, value: 400 })
    fireEvent.click(screen.getByRole("button", { name: /posts siguientes/i }))
    expect(scrollBy).toHaveBeenCalledWith({ left: 340, behavior: "smooth" })
    fireEvent.click(screen.getByRole("button", { name: /posts anteriores/i }))
    expect(scrollBy).toHaveBeenCalledWith({ left: -340, behavior: "smooth" })

    track.scrollLeft = 100
    fireEvent.pointerDown(track, { pointerType: "mouse", clientX: 300 })
    fireEvent.pointerMove(track, { pointerType: "mouse", clientX: 200 })
    expect(track.scrollLeft).toBe(200)
    fireEvent.pointerUp(track, { pointerType: "mouse", clientX: 200 })
    const link = container.querySelector('[data-carousel-item="whatsapp-23h"] a')!
    const click = new MouseEvent("click", { bubbles: true, cancelable: true })
    link.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
  })

  it("shows an empty state for an unknown tag and Todas recovers", () => {
    const { container } = render(
      <BlogCarousel videos={videos} initialTag="Inexistente" />,
    )
    expect(itemSlugs(container)).toEqual([])
    expect(screen.getByText(/no hay posts con esta etiqueta/i)).toBeTruthy()
    fireEvent.click(container.querySelector('[data-tag-chip="Todas"]')!)
    expect(itemSlugs(container)).toHaveLength(3)
  })
})
