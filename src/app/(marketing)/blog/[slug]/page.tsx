import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { Badge, badgeVariants } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/GlassCard"
import { VideoEmbed } from "@/components/marketing/video-embed"
import { BlogDate } from "@/components/marketing/blog-date"
import { SITE_URL } from "@/lib/site-url"
import {
  blogPostPath,
  clinvetiaVideos,
  iso8601Duration,
  videoBySlug,
  videoFormat,
  videoFrameClass,
  videoPoster,
  relatedVideos,
  topicPath,
  youtubeEmbedUrl,
} from "@/lib/videos"

const appUrl = SITE_URL

export function generateStaticParams() {
  return clinvetiaVideos.map((video) => ({ slug: video.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const video = videoBySlug(slug)
  if (!video) return {}
  const path = blogPostPath(video)
  const socialImage =
    video.poster && !video.poster.endsWith(".svg") ? video.poster : "/opengraph-image"
  return {
    title: video.title,
    description: video.description,
    keywords: [...video.topics],
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      title: `${video.title} · Blog Clinvetia`,
      description: video.description,
      url: path,
      siteName: "Clinvetia",
      locale: "es_ES",
      publishedTime: video.publishedAt,
      modifiedTime: video.publishedAt,
      tags: [...video.topics],
      images: [{ url: socialImage, alt: video.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${video.title} · Blog Clinvetia`,
      description: video.description,
      images: [socialImage === "/opengraph-image" ? "/twitter-image" : socialImage],
    },
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const video = videoBySlug(slug)
  if (!video) notFound()

  const postUrl = `${appUrl}${blogPostPath(video)}`
  const thumbnailUrl =
    video.poster && !video.poster.endsWith(".svg")
      ? `${appUrl}${video.poster}`
      : `${appUrl}/opengraph-image`
  const organization = { "@type": "Organization", name: "Clinvetia", url: appUrl }
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: video.title,
        description: video.description,
        datePublished: video.publishedAt,
        dateModified: video.publishedAt,
        inLanguage: "es-ES",
        url: postUrl,
        mainEntityOfPage: postUrl,
        image: thumbnailUrl,
        author: organization,
        publisher: organization,
        keywords: video.topics.join(", "),
      },
      ...(video.youtubeId || video.videoUrl
        ? [
            {
              "@type": "VideoObject",
              name: video.title,
              description: video.description,
              thumbnailUrl,
              uploadDate: video.publishedAt,
              duration: iso8601Duration(video.duration),
              inLanguage: "es-ES",
              url: postUrl,
              ...(video.youtubeId
                ? { embedUrl: youtubeEmbedUrl(video.youtubeId) }
                : { contentUrl: video.videoUrl }),
              publisher: organization,
            },
          ]
        : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: appUrl },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${appUrl}/blog` },
          { "@type": "ListItem", position: 3, name: video.title, item: postUrl },
        ],
      },
    ],
  }

  return (
    <article className="relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="pt-16 pb-16 md:pt-24 md:pb-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl">
            <p className="sticky top-20 z-30 mb-6 w-fit">
              <Link
                href="/blog"
                aria-label="Volver al blog"
                className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/70 px-4 py-2 font-semibold text-primary shadow-sm backdrop-blur-md transition-colors hover:bg-background/90 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span aria-hidden>←</span> Volver al blog
              </Link>
            </p>
            <Badge variant="default" className="mb-6">
              Blog · Caso real de clínica, paso a paso
            </Badge>
            <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-5xl">
              {video.title}
            </h1>
            <p className="mb-8 text-sm font-medium text-muted-foreground">
              <BlogDate isoDate={video.publishedAt} />
              {video.duration ? ` · ${video.duration}` : ""}
            </p>
            <GlassCard variant="primary" className="p-4 md:p-6">
              {video.youtubeId || video.videoUrl ? (
                <VideoEmbed video={video} />
              ) : videoPoster(video) ? (
                <div
                  data-video-format={videoFormat(video)}
                  className={`relative overflow-hidden rounded-2xl ${videoFrameClass(video)}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={videoPoster(video)}
                    alt={`Póster del vídeo: ${video.title}`}
                    width={videoFormat(video) === "short" ? 900 : 1600}
                    height={videoFormat(video) === "short" ? 1600 : 900}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </div>
              ) : null}
              <div className="px-2 pt-6">
                {video.body?.map((paragraph) => (
                  <p key={paragraph} className="mt-4 text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
                {video.topics.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label="Temas del artículo">
                    {video.topics.map((topic) => (
                      <li key={topic}>
                        <Link
                          href={topicPath(topic)}
                          aria-label={`Ver artículos de ${topic}`}
                          className={badgeVariants({ variant: "outline" })}
                        >
                          {topic}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                {relatedVideos(video).length > 0 && (
                  <nav className="mt-8" aria-label="Artículos de la misma familia">
                    <h2 className="mb-3 text-lg font-bold">
                      Artículos de la misma familia
                    </h2>
                    <ul className="space-y-2">
                      {relatedVideos(video).map((related) => (
                        <li key={related.slug}>
                          <Link
                            href={blogPostPath(related)}
                            className="font-semibold text-primary underline-offset-4 hover:underline"
                          >
                            {related.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                )}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Button asChild className="w-full sm:w-auto">
                    <Link href="/demo">Reservar demo</Link>
                  </Button>
                  <Button variant="outline" asChild className="w-full sm:w-auto">
                    <Link href="/precios">Precios desde 149 €/mes</Link>
                  </Button>
                  <Button variant="secondary" asChild className="w-full sm:w-auto">
                    <Link href="/calculadora">Calcular ROI de mi clínica</Link>
                  </Button>
                  <Button variant="secondary" asChild className="w-full sm:w-auto">
                    <a
                      href="https://instagram.com/clinvetia"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Ver los Shorts en Instagram
                    </a>
                  </Button>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      </section>
    </article>
  )
}
