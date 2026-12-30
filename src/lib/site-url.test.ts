import { describe, expect, it } from "vitest"

import { siteUrl } from "./site-url"

describe("siteUrl", () => {
  it("usa www como origen canónico por defecto", () => {
    expect(siteUrl(undefined)).toBe("https://www.clinvetia.com")
    expect(siteUrl("")).toBe("https://www.clinvetia.com")
  })

  it("normaliza el apex y http al origen canónico www", () => {
    expect(siteUrl("https://clinvetia.com")).toBe("https://www.clinvetia.com")
    expect(siteUrl("http://clinvetia.com/")).toBe("https://www.clinvetia.com")
    expect(siteUrl("https://www.clinvetia.com/")).toBe("https://www.clinvetia.com")
  })

  it("respeta otros orígenes (preview/local) sin barra final", () => {
    expect(siteUrl("https://clinvetia-git-feat.vercel.app/")).toBe(
      "https://clinvetia-git-feat.vercel.app",
    )
    expect(siteUrl("http://localhost:3000")).toBe("http://localhost:3000")
  })

  it("cae al origen canónico con valores inválidos", () => {
    expect(siteUrl("no-es-una-url")).toBe("https://www.clinvetia.com")
  })
})
