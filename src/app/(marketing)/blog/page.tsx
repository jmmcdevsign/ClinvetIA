import Image from "next/image"
import Link from "next/link"
import { Play } from "lucide-react"

import { Badge, badgeVariants } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/GlassCard"
import { CtaSection } from "@/components/marketing/cta-section"
import { VideoEmbed } from "@/components/marketing/video-embed"
import { BlogDate } from "@/components/marketing/blog-date"
import { blogPostPath, sortedVideos, topicPath, videosByTopic } from "@/lib/videos"

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ tema?: string }>
}) {
  const { tema } = await searchParams
  const videos = tema ? videosByTopic(tema) : sortedVideos()
  const [featured, ...rest] = videos

  return (
    <div className="relative">
      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section className="pt-16 pb-12 md:pt-24 md:pb-16">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl text-center">
            <Image
              src="/logo.png"
              alt="Clinvetia"
              width={72}
              height={72}
              loading="eager"
              className="mx-auto mb-6 h-16 w-auto md:h-20"
            />
            <Badge variant="default" className="mb-6">
              Blog · Casos reales de clínica, paso a paso
            </Badge>
            <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl">
              Clinvetia en vídeo:{" "}
              <span className="text-gradient-primary">
                atención inteligente para tu clínica
              </span>
            </h1>
          </div>
        </div>
      </section>

      {tema && (
        <section className="pb-8" aria-label="Artículos de la familia">
          <div className="container mx-auto px-4">
            <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3">
              <Badge variant="secondary">Artículos de la familia</Badge>
              <span className="font-semibold">{tema}</span>
              <Link
                href="/blog"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Ver todos los artículos
              </Link>
              {videos.length === 0 && (
                <p className="w-full text-muted-foreground">
                  No hay artículos de esta familia todavía.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── VÍDEO DESTACADO / PRÓXIMO ─────────────────────────────────────── */}
      <section className="pb-16 md:pb-24" aria-label="Vídeo destacado">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl">
            {featured ? (
              <GlassCard variant="primary" className="p-4 md:p-6">
                <VideoEmbed video={featured} />
                <div className="px-2 pt-5">
                  <p className="mb-2 text-sm font-medium text-muted-foreground">
                    <BlogDate isoDate={featured.publishedAt} />
                    {featured.duration ? ` · ${featured.duration}` : ""}
                  </p>
                  <h2 className="mb-2 text-2xl font-bold tracking-tight md:text-3xl">
                    {featured.title}
                  </h2>
                  <p className="mt-4">
                    <Link
                      href={blogPostPath(featured)}
                      className="font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      Leer el caso completo
                    </Link>
                  </p>
                  {featured.topics.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2" aria-label="Temas del vídeo">
                      {featured.topics.map((topic) => (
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
                </div>
              </GlassCard>
            ) : (
              <GlassCard variant="primary" className="p-4 md:p-6">
                <div
                  data-video-format="long"
                  className="relative aspect-video w-full overflow-hidden rounded-2xl bg-gradient-to-br from-primary/25 via-background to-secondary/25"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/blog/poster-horizontal-clinvetia.svg"
                    alt="Clinvetia"
                    width={1600}
                    height={900}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-4 mx-auto flex w-fit items-center gap-2 rounded-full bg-black/70 px-4 py-2 text-sm font-semibold text-white">
                    <Play className="h-4 w-4 fill-current" aria-hidden />
                    Clinvetia
                  </span>
                </div>
                <div className="flex flex-col gap-3 px-2 pt-5 sm:flex-row sm:flex-wrap sm:items-center">
                  <Button asChild className="w-full sm:w-auto">
                    <Link href="/demo">Reservar demo</Link>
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
              </GlassCard>
            )}
          </div>
        </div>
      </section>

      {/* ── ARCHIVO ───────────────────────────────────────────────────────── */}
      {rest.length > 0 && (
        <section className="pb-16 md:pb-24" aria-label="Vídeos anteriores">
          <div className="container mx-auto px-4">
            <h2 className="mx-auto mb-8 max-w-6xl text-3xl font-bold tracking-tight">
              Vídeos anteriores
            </h2>
            <ul className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
              {rest.map((video) => (
                <li key={video.slug}>
                  <GlassCard className="h-full p-4">
                    <VideoEmbed video={video} />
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
                    </div>
                  </GlassCard>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaSection
        badge="¿Lo vemos en tu clínica?"
        title="La misma atención que ves en los vídeos, en tu recepción"
        description="Reserva una demo y comprueba cómo Clinvetia atiende por WhatsApp, clasifica urgencias y cierra citas con tu agenda."
        actions={[
          { label: "Reservar demo", href: "/demo", icon: "calendar" },
          { label: "Cómo funciona", href: "/como-funciona", variant: "secondary" },
        ]}
      />
    </div>
  )
}
