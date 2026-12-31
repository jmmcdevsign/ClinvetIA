import { describe, expect, it } from "vitest"
import {
  BLOG_VISIBLE,
  blogPostPath,
  iso8601Duration,
  clinvetiaVideos,
  productVideo,
  sortedVideos,
  videoBySlug,
  videoFormat,
  videoFrameClass,
  videoPoster,
  youtubeEmbedUrl,
  type ClinvetiaVideo,
} from "./videos"

const base: ClinvetiaVideo = {
  slug: "caso",
  title: "Caso",
  description: "",
  publishedAt: "2026-12-28",
  topics: [],
  poster: "/blog/poster-horizontal-clinvetia.svg",
  posterVertical: "/blog/poster-estilo-videos-clinvetia.svg",
}

describe("videos", () => {
  it("publishes the first post with an SEO slug and horizontal poster", () => {
    expect(clinvetiaVideos).toHaveLength(1)
    const [post] = clinvetiaVideos
    expect(post.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    expect(post.format).toBe("long")
    expect(post.poster).toBe("/blog/poster-horizontal-clinvetia.svg")
    expect(post.posterVertical).toBe("/blog/poster-estilo-videos-clinvetia.svg")
    expect(videoBySlug(post.slug)).toBe(post)
    expect(blogPostPath(post)).toBe(`/blog/${post.slug}`)
  })

  it("keeps the product video permanent and the blog hidden until the first post", () => {
    expect(productVideo.youtubeId).toBe("6APC1e76oEM")
    expect(productVideo).toBe(clinvetiaVideos[0])
    expect(BLOG_VISIBLE).toBe(false)
  })

  it("sorts videos newest first without mutating the source", () => {
    const source = [
      { slug: "a", title: "A", description: "", publishedAt: "2026-12-28", topics: [] },
      { slug: "b", title: "B", description: "", publishedAt: "2027-01-04", topics: [] },
    ]
    expect(sortedVideos(source).map((video) => video.slug)).toEqual(["b", "a"])
    expect(source.map((video) => video.slug)).toEqual(["a", "b"])
  })

  it("builds a privacy-enhanced YouTube embed URL", () => {
    expect(youtubeEmbedUrl("abc123")).toBe(
      "https://www.youtube-nocookie.com/embed/abc123?rel=0&controls=0&enablejsapi=1&playsinline=1&modestbranding=1&iv_load_policy=3",
    )
  })

  it("defaults to long 16:9 and uses the horizontal poster", () => {
    expect(videoFormat(base)).toBe("long")
    expect(videoFrameClass(base)).toContain("aspect-video")
    expect(videoFrameClass(base)).toContain("w-full")
    expect(videoPoster(base)).toBe("/blog/poster-horizontal-clinvetia.svg")
  })

  it("uses vertical 9:16 centred frame and poster for Shorts", () => {
    const short: ClinvetiaVideo = { ...base, format: "short" }
    expect(videoFormat(short)).toBe("short")
    expect(videoFrameClass(short)).toContain("aspect-[9/16]")
    expect(videoFrameClass(short)).toContain("mx-auto")
    expect(videoFrameClass(short)).toContain("max-w-[min(100%,26rem)]")
    expect(videoPoster(short)).toBe("/blog/poster-estilo-videos-clinvetia.svg")
  })

  it("infers short format from a /shorts/ URL when format is absent", () => {
    const inferred: ClinvetiaVideo = {
      ...base,
      videoUrl: "https://www.youtube.com/shorts/abc123",
    }
    expect(videoFormat(inferred)).toBe("short")
    expect(
      videoFormat({ ...base, videoUrl: "https://www.youtube.com/watch?v=abc123" }),
    ).toBe("long")
    expect(videoFormat({ ...inferred, format: "long" })).toBe("long")
  })
})

describe("familias del blog", () => {
  it("builds the filtered blog path for a topic badge", async () => {
    const { topicPath, videosByTopic, relatedVideos } = await import("./videos")
    expect(topicPath("WhatsApp")).toBe("/blog?tema=WhatsApp")
    expect(topicPath("Cita confirmada")).toBe("/blog?tema=Cita%20confirmada")
    expect(videosByTopic("whatsapp").map((v) => v.slug)).toEqual([
      "whatsapp-urgencias-veterinarias-fuera-de-horario",
    ])
    expect(videosByTopic("Inexistente")).toEqual([])
    const [post] = clinvetiaVideos
    expect(relatedVideos(post)).toEqual([])
    const sibling = { ...post, slug: "otro-caso", publishedAt: "2027-01-04" }
    expect(relatedVideos(post, [post, sibling]).map((v) => v.slug)).toEqual([
      "otro-caso",
    ])
  })
})

describe("iso8601Duration", () => {
  it("convierte duraciones legibles a ISO 8601", () => {
    expect(iso8601Duration("1:30")).toBe("PT1M30S")
    expect(iso8601Duration("0:45")).toBe("PT45S")
    expect(iso8601Duration("1:02:03")).toBe("PT1H2M3S")
    expect(iso8601Duration("2:00")).toBe("PT2M")
  })

  it("devuelve undefined sin duración válida", () => {
    expect(iso8601Duration(undefined)).toBeUndefined()
    expect(iso8601Duration("90")).toBeUndefined()
    expect(iso8601Duration("a:b")).toBeUndefined()
  })
})
