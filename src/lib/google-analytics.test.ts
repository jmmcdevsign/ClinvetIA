import { describe, expect, it } from "vitest"

import {
  gaScriptUrl,
  hasStoredAnalyticsConsent,
  isValidGaMeasurementId,
  shouldLoadGoogleAnalytics,
} from "./google-analytics"

describe("Google Analytics 4 con consentimiento", () => {
  it("solo acepta IDs de medición GA4 con formato válido", () => {
    expect(isValidGaMeasurementId("G-ABC123XYZ9")).toBe(true)
    expect(isValidGaMeasurementId(undefined)).toBe(false)
    expect(isValidGaMeasurementId("")).toBe(false)
    expect(isValidGaMeasurementId("UA-123456-1")).toBe(false)
    expect(isValidGaMeasurementId("G-")).toBe(false)
  })

  it("construye la URL del script de gtag", () => {
    expect(gaScriptUrl("G-ABC123XYZ9")).toBe(
      "https://www.googletagmanager.com/gtag/js?id=G-ABC123XYZ9",
    )
  })

  it("lee el consentimiento del banner (cookie o localStorage)", () => {
    expect(hasStoredAnalyticsConsent("cookie_analytics=1", null)).toBe(true)
    expect(hasStoredAnalyticsConsent("cookie_analytics=0", null)).toBe(false)
    expect(hasStoredAnalyticsConsent("", JSON.stringify({ analytics: true }))).toBe(true)
    expect(hasStoredAnalyticsConsent("", JSON.stringify({ analytics: false }))).toBe(false)
    expect(hasStoredAnalyticsConsent("", "no-json")).toBe(false)
    expect(hasStoredAnalyticsConsent(null, null)).toBe(false)
  })

  it("sin consentimiento no se carga GA4 (cero peticiones a Google)", () => {
    expect(
      shouldLoadGoogleAnalytics({ measurementId: "G-ABC123XYZ9", consent: false }),
    ).toBe(false)
    expect(shouldLoadGoogleAnalytics({ measurementId: undefined, consent: true })).toBe(false)
    expect(
      shouldLoadGoogleAnalytics({
        measurementId: "G-ABC123XYZ9",
        consent: true,
        doNotTrack: true,
      }),
    ).toBe(false)
    expect(
      shouldLoadGoogleAnalytics({
        measurementId: "G-ABC123XYZ9",
        consent: true,
        globalPrivacyControl: true,
      }),
    ).toBe(false)
    expect(
      shouldLoadGoogleAnalytics({
        measurementId: "G-ABC123XYZ9",
        consent: true,
        excludedPath: true,
      }),
    ).toBe(false)
    expect(
      shouldLoadGoogleAnalytics({ measurementId: "G-ABC123XYZ9", consent: true }),
    ).toBe(true)
  })
})
