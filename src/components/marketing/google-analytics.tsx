"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

import { ANALYTICS_CONSENT_EVENT, isExcludedPath } from "@/lib/analytics"
import {
  gaScriptUrl,
  hasStoredAnalyticsConsent,
  isValidGaMeasurementId,
  shouldLoadGoogleAnalytics,
} from "@/lib/google-analytics"

const MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID

type GtagWindow = Window & {
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
  [key: `ga-disable-${string}`]: boolean | undefined
}

function analyticsConsentGranted(): boolean {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  let stored: string | null = null
  try {
    stored = window.localStorage.getItem("cookie_consent")
  } catch {
    stored = null
  }
  return shouldLoadGoogleAnalytics({
    measurementId: MEASUREMENT_ID,
    consent: hasStoredAnalyticsConsent(document.cookie, stored),
    doNotTrack: nav.doNotTrack === "1",
    globalPrivacyControl: Boolean(nav.globalPrivacyControl),
  })
}

/**
 * Google Analytics 4 cargado SOLO tras aceptar las cookies analíticas en el
 * banner existente. Sin consentimiento (o sin NEXT_PUBLIC_GA_MEASUREMENT_ID)
 * no se inserta el script ni se hace ninguna petición a Google. La medición
 * propia agregada (AnalyticsTracker) sigue funcionando igual.
 */
export function GoogleAnalytics() {
  const pathname = usePathname()
  const loadedRef = useRef(false)
  const lastPageviewRef = useRef<string | null>(null)

  useEffect(() => {
    if (!isValidGaMeasurementId(MEASUREMENT_ID)) return
    if (!pathname || isExcludedPath(pathname)) return

    const sync = () => {
      const win = window as unknown as GtagWindow
      if (!analyticsConsentGranted()) {
        if (loadedRef.current) {
          win[`ga-disable-${MEASUREMENT_ID}`] = true
          win.gtag?.("consent", "update", { analytics_storage: "denied" })
          lastPageviewRef.current = null
        }
        return
      }

      win[`ga-disable-${MEASUREMENT_ID}`] = false
      if (!loadedRef.current) {
        loadedRef.current = true
        win.dataLayer = win.dataLayer ?? []
        win.gtag = (...args: unknown[]) => {
          win.dataLayer?.push(args)
        }
        win.gtag("consent", "default", {
          analytics_storage: "granted",
          ad_storage: "denied",
          ad_user_data: "denied",
          ad_personalization: "denied",
        })
        win.gtag("js", new Date())
        win.gtag("config", MEASUREMENT_ID, { send_page_view: false })
        const script = document.createElement("script")
        script.async = true
        script.src = gaScriptUrl(MEASUREMENT_ID)
        script.dataset.clinvetiaGa = MEASUREMENT_ID
        document.head.appendChild(script)
      } else {
        win.gtag?.("consent", "update", { analytics_storage: "granted" })
      }

      if (lastPageviewRef.current !== pathname) {
        lastPageviewRef.current = pathname
        win.gtag?.("event", "page_view", {
          page_path: pathname,
          page_location: window.location.href,
          page_title: document.title,
        })
      }
    }

    sync()
    window.addEventListener(ANALYTICS_CONSENT_EVENT, sync)
    return () => window.removeEventListener(ANALYTICS_CONSENT_EVENT, sync)
  }, [pathname])

  return null
}
