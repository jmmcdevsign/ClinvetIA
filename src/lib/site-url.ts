const CANONICAL_ORIGIN = "https://www.clinvetia.com"

/**
 * Origen canónico público. El apex (clinvetia.com) redirige a www, así que
 * canonical, sitemap, robots y JSON-LD deben apuntar siempre a www aunque
 * NEXT_PUBLIC_APP_URL venga sin www o con http.
 */
export function siteUrl(raw: string | undefined = process.env.NEXT_PUBLIC_APP_URL): string {
  if (!raw) return CANONICAL_ORIGIN
  try {
    const url = new URL(raw)
    if (url.hostname === "clinvetia.com" || url.hostname === "www.clinvetia.com") {
      return CANONICAL_ORIGIN
    }
    return url.origin
  } catch {
    return CANONICAL_ORIGIN
  }
}

export const SITE_URL = siteUrl()
