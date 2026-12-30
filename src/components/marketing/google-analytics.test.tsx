import { render } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("next/navigation", () => ({
  usePathname: () => "/blog",
}))

async function renderGa() {
  vi.resetModules()
  const { GoogleAnalytics } = await import("./google-analytics")
  return render(<GoogleAnalytics />)
}

describe("GoogleAnalytics", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = "G-ABC123XYZ9"
    document.head.innerHTML = ""
    window.localStorage.clear()
    document.cookie = "cookie_analytics=; path=/; max-age=0"
  })

  afterEach(() => {
    delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
  })

  it("sin consentimiento analítico no carga ningún script de Google", async () => {
    await renderGa()
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull()
  })

  it("con consentimiento analítico carga gtag una sola vez", async () => {
    document.cookie = "cookie_analytics=1; path=/"
    await renderGa()
    const scripts = document.querySelectorAll('script[src*="googletagmanager"]')
    expect(scripts).toHaveLength(1)
    expect(scripts[0].getAttribute("src")).toContain("id=G-ABC123XYZ9")
  })

  it("sin ID configurado no carga nada aunque haya consentimiento", async () => {
    delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
    document.cookie = "cookie_analytics=1; path=/"
    await renderGa()
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull()
  })
})
