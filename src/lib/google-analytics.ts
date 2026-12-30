import { hasAnalyticsConsent } from "./analytics"

/** ID de medición GA4 válido (G-XXXXXXXXXX). Sin ID válido no se carga nada. */
export function isValidGaMeasurementId(id: string | undefined | null): id is string {
  return typeof id === "string" && /^G-[A-Z0-9]{4,}$/.test(id.trim())
}

export function gaScriptUrl(measurementId: string): string {
  return `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
}

/**
 * Consentimiento analítico guardado por el banner existente:
 * cookie `cookie_analytics=1` o el JSON de localStorage `cookie_consent`.
 */
export function hasStoredAnalyticsConsent(
  cookieHeader: string | null | undefined,
  storedConsentJson: string | null | undefined,
): boolean {
  if (hasAnalyticsConsent(cookieHeader)) return true
  if (!storedConsentJson) return false
  try {
    return (JSON.parse(storedConsentJson) as { analytics?: unknown }).analytics === true
  } catch {
    return false
  }
}

export interface GaLoadDecision {
  measurementId: string | undefined | null
  consent: boolean
  doNotTrack?: boolean
  globalPrivacyControl?: boolean
  excludedPath?: boolean
}

/** GA4 solo se carga con ID configurado, consentimiento analítico y sin DNT/GPC. */
export function shouldLoadGoogleAnalytics(decision: GaLoadDecision): boolean {
  return (
    isValidGaMeasurementId(decision.measurementId) &&
    decision.consent &&
    !decision.doNotTrack &&
    !decision.globalPrivacyControl &&
    !decision.excludedPath
  )
}
