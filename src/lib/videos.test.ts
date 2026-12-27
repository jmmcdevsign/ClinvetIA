import { describe, expect, it } from "vitest"
import { blogPostPath, clinvetiaVideos, sortedVideos, videoBySlug, youtubeEmbedUrl } from "./videos"

describe("videos", () => {
  it("publishes the first post with an SEO slug and poster", () => {
    expect(clinvetiaVideos).toHaveLength(1)
    const [post] = clinvetiaVideos
    expect(post.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    expect(post.poster).toBe("/blog/poster-estilo-videos-clinvetia.svg")
    expect(videoBySlug(post.slug)).toBe(post)
    expect(blogPostPath(post)).toBe(`/blog/${post.slug}`)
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
      "https://www.youtube-nocookie.com/embed/abc123?rel=0",
    )
  })
})
