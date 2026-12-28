import { expect, test } from "@playwright/test"

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "cookie_consent",
      JSON.stringify({
        scope: "none",
        necessary: true,
        analytics: false,
        marketing: false,
      }),
    )
  })
})

test("home renders primary marketing actions", async ({ page }) => {
  await page.goto("/")
  await page.waitForLoadState("domcontentloaded")

  await expect(page).toHaveTitle(/Clinvet/i)
  await expect(page.locator('a[href="/demo"]').first()).toBeVisible({ timeout: 15000 })
  await expect(page.locator('a[href="/calculadora"]').first()).toBeVisible({ timeout: 15000 })
})

test("/solucion renders core value proposition", async ({ page }) => {
  await page.goto("/solucion")
  await page.waitForLoadState("domcontentloaded")

  await expect(page).toHaveURL(/\/solucion$/)
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 15000 })
  await expect(page.locator('a[href="/contacto"]').first()).toBeVisible({ timeout: 15000 })
})

test("/contacto renders contact flow", async ({ page }) => {
  await page.goto("/contacto")
  await page.waitForLoadState("domcontentloaded")

  await expect(page).toHaveURL(/\/contacto$/)
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 15000 })
  await expect(page.locator('input[name="nombre"]').first()).toBeVisible({ timeout: 15000 })
})

test("/blog renders the blog section", async ({ page }) => {
  await page.goto("/blog")
  await page.waitForLoadState("domcontentloaded")

  await expect(page).toHaveURL(/\/blog$/)
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 15000 })
  await expect(page.locator('a[href="/blog"]').first()).toBeVisible({ timeout: 15000 })
})

test("/admin/estadisticas requires an admin session", async ({ page }) => {
  await page.goto("/admin/estadisticas")
  await expect(page).toHaveURL(/\/admin\/login$/, { timeout: 30000 })
})

test("analytics endpoint ignores visitors without consent", async ({ request }) => {
  const response = await request.post("/api/analytics", {
    data: { type: "pageview", path: "/", referrer: null, isVisit: true },
  })
  expect(response.status()).toBe(204)
})

test("/admin/login renders admin access", async ({ page }) => {
  await page.goto("/admin/login")
  await page.waitForLoadState("domcontentloaded")

  await expect(page).toHaveURL(/\/admin\/login$/)
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 15000 })
  await expect(page.getByLabel(/email/i).first()).toBeVisible({ timeout: 15000 })
})

test("blog article shows horizontal 16:9 poster and sticky back link", async ({ page }) => {
  await page.goto("/blog/whatsapp-23h-urgencia-veterinaria-sin-esperar-a-abrir")
  await page.waitForLoadState("domcontentloaded")

  const poster = page.locator('img[src="/blog/poster-horizontal-clinvetia.svg"]').first()
  await expect(poster).toBeVisible({ timeout: 15000 })
  const box = await poster.boundingBox()
  expect(box).not.toBeNull()
  expect(box!.width / box!.height).toBeGreaterThan(1.7)
  expect(box!.width / box!.height).toBeLessThan(1.85)

  const back = page.getByRole("link", { name: "Volver al blog" })
  await expect(back).toBeVisible()
  await page.mouse.move(640, 360)
  await page.mouse.wheel(0, 900)
  await expect(back).toBeInViewport({ timeout: 15000 })
  const backdrop = await back.evaluate(
    (el) => getComputedStyle(el).backdropFilter,
  )
  expect(backdrop).toContain("blur")
})

test("blog topic badge navigates to the same family filter", async ({ page }) => {
  await page.goto("/blog/whatsapp-23h-urgencia-veterinaria-sin-esperar-a-abrir")
  const badge = page.getByRole("link", { name: "Ver artículos de WhatsApp" })
  await expect(badge).toHaveAttribute("href", "/blog?tema=WhatsApp")
  await page.mouse.move(640, 360)
  await page.mouse.wheel(0, 900)
  await expect(badge).toBeInViewport({ timeout: 15000 })
  await badge.click()
  await expect(page).toHaveURL(/\/blog\?tema=WhatsApp$/)
  await expect(
    page.getByRole("link", { name: "Leer el caso completo" }),
  ).toBeVisible({ timeout: 15000 })
})

test("blog and article render in English when EN is selected", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("clinvetia:locale", "en")
  })
  await page.goto("/blog")
  await expect(
    page.locator("text=Real clinic cases, step by step >> visible=true").first(),
  ).toBeVisible({
    timeout: 15000,
  })
  await page.goto("/blog/whatsapp-23h-urgencia-veterinaria-sin-esperar-a-abrir")
  await expect(page.getByRole("link", { name: "Back to blog" })).toBeVisible({
    timeout: 15000,
  })
  await expect(
    page.getByRole("heading", { name: /The 11 pm WhatsApp/ }),
  ).toBeVisible()
})
