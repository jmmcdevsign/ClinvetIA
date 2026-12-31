export type BookingLocale = "es" | "en"

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function resolveBookingSessionToken(
  storeToken: string | null | undefined,
  storedToken: string | null | undefined,
): string | null {
  if (storeToken && UUID_RE.test(storeToken)) return storeToken
  if (storedToken && UUID_RE.test(storedToken)) return storedToken
  return null
}

export function bookingSubmitErrorMessage(
  error: unknown,
  locale: BookingLocale = "es",
): string {
  const data =
    error && typeof error === "object" && "data" in error
      ? (error as { data?: { code?: string } | null }).data
      : null
  const message = error instanceof Error ? error.message : ""
  if (data?.code === "roi_required" || message.includes("completa tu cálculo ROI")) {
    return locale === "en"
      ? "Before booking, complete your ROI calculation with Vetia or the calculator on this page, then confirm again."
      : "Antes de reservar, completa tu cálculo ROI con Vetia o con la calculadora de esta página y vuelve a confirmar."
  }
  if (message === "Slot unavailable") {
    return locale === "en"
      ? "That time is no longer available. Choose another slot."
      : "Esa hora ya no está disponible. Elige otra."
  }
  if (message) return message
  return locale === "en" ? "We could not confirm the booking." : "No se pudo confirmar la reserva."
}
