"use client"

import { useTranslationSkeleton } from "@/components/providers/translation-skeleton"
import type { Locale } from "@/lib/i18n"

export function formatBlogDate(isoDate: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Madrid",
  }).format(new Date(`${isoDate}T12:00:00`))
}

/** Fecha del artículo en el idioma elegido con el toggle ES/EN. */
export function BlogDate({ isoDate }: { isoDate: string }) {
  const { locale } = useTranslationSkeleton()
  return <time dateTime={isoDate}>{formatBlogDate(isoDate, locale)}</time>
}
