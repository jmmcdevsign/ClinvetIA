import { expect, test } from "@playwright/test"

import { BLOG_VISIBLE } from "../../src/lib/videos"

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
  test.skip(!BLOG_VISIBLE, "blog oculto hasta el primer post")
  await page.goto("/blog")
  await page.waitForLoadState("domcontentloaded")

  await expect(page).toHaveURL(/\/blog$/)
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 15000 })
  await expect(page.locator('a[href="/blog"]').first()).toBeVisible({ timeout: 15000 })
})

test("blog hidden: /blog redirects to the product video on home, no blog links", async ({ page }) => {
  test.skip(BLOG_VISIBLE, "blog visible")
  await page.goto("/blog")
  await expect(page).toHaveURL(/#video$/, { timeout: 15000 })
  await expect(
    page.getByRole("heading", { name: /urgencia fuera de horario/ }),
  ).toBeVisible({ timeout: 15000 })
  await expect(page.locator('a[href="/blog"]')).toHaveCount(0)

  await page.goto("/blog/whatsapp-urgencias-veterinarias-fuera-de-horario")
  await expect(page).toHaveURL(/#video$/, { timeout: 15000 })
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

test("product video on home shows horizontal 16:9 poster", async ({ page }) => {
  await page.goto("/#video")
  await page.waitForLoadState("domcontentloaded")

  const poster = page.locator('img[src="/blog/poster-horizontal-clinvetia.svg"]').first()
  await expect(poster).toBeVisible({ timeout: 15000 })
  const box = await poster.boundingBox()
  expect(box).not.toBeNull()
  expect(box!.width / box!.height).toBeGreaterThan(1.7)
  expect(box!.width / box!.height).toBeLessThan(1.85)

})

test("blog topic badge navigates to the same family filter", async ({ page }) => {
  test.skip(!BLOG_VISIBLE, "blog oculto hasta el primer post")
  await page.goto("/blog/whatsapp-urgencias-veterinarias-fuera-de-horario")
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

test("product video section renders in English when EN is selected", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("clinvetia:locale", "en")
  })
  await page.goto("/#video")
  await expect(
    page.getByRole("heading", {
      name: /How Clinvetia handles an out-of-hours emergency/,
    }),
  ).toBeVisible({ timeout: 15000 })
})

for (const viewport of [
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]) {
  test(`product video player immersive fullscreen fills ${viewport.width}x${viewport.height} without native API (iPhone Safari)`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.addInitScript(() => {
      // iPhone Safari: sin Fullscreen API útil en contenedores.
      Object.defineProperty(HTMLElement.prototype, "requestFullscreen", {
        configurable: true,
        value: () => Promise.reject(new Error("not supported")),
      })
    })
    await page.goto("/#video")
    const stage = page.locator("[data-video-stage]").first()
    await expect(stage).toBeVisible({ timeout: 15000 })
    const fullscreenButton = page.getByRole("button", {
      name: "Pantalla completa",
      exact: true,
    })
    await fullscreenButton.scrollIntoViewIfNeeded()
    await fullscreenButton.click()

    await expect(stage).toHaveAttribute("data-video-immersive", "true")
    const box = await stage.boundingBox()
    expect(box).not.toBeNull()
    expect(Math.round(box!.x)).toBe(0)
    expect(Math.round(box!.y)).toBe(0)
    expect(Math.round(box!.width)).toBe(viewport.width)
    expect(Math.round(box!.height)).toBe(viewport.height)
    const position = await stage.evaluate((el) => getComputedStyle(el).position)
    expect(position).toBe("fixed")
    const bodyOverflow = await page.evaluate(
      () => document.body.style.overflow,
    )
    expect(bodyOverflow).toBe("hidden")
    // Controles visibles dentro del inmersivo, sin abrir YouTube.
    await expect(
      page.getByRole("button", { name: "Salir de pantalla completa" }),
    ).toBeVisible()
    await expect(page.getByLabel("Volumen")).toBeVisible()
    await expect(page).toHaveURL(/#video$/)

    await page.keyboard.press("Escape")
    await expect(stage).toHaveAttribute("data-video-immersive", "false")
    const restoredOverflow = await page.evaluate(
      () => document.body.style.overflow,
    )
    expect(restoredOverflow).not.toBe("hidden")
  })
}

test("blog carousel filters posts by tag chips and badges on mobile", async ({
  page,
}) => {
  test.skip(!BLOG_VISIBLE, "blog oculto hasta el primer post")
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/blog")
  const carousel = page.locator("[data-blog-carousel]")
  await carousel.scrollIntoViewIfNeeded()
  await expect(carousel.locator('[data-tag-chip="Todas"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  for (const tag of ["WhatsApp", "Urgencias", "Triaje", "Agenda"]) {
    await expect(carousel.locator(`[data-tag-chip="${tag}"]`)).toBeVisible()
  }
  await expect(carousel.locator("[data-carousel-item]")).toHaveCount(1)

  await carousel.locator('[data-tag-chip="WhatsApp"]').click()
  await expect(carousel.locator('[data-tag-chip="WhatsApp"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await expect(page).toHaveURL(/\/blog\?tema=WhatsApp$/)
  await expect(carousel.locator("[data-carousel-item]")).toHaveCount(1)
  await expect(
    carousel.locator(
      '[data-carousel-item="whatsapp-urgencias-veterinarias-fuera-de-horario"]',
    ),
  ).toBeVisible()

  // La badge de la tarjeta filtra igual que el chip.
  await carousel.locator('[data-tag-badge="Triaje"]').click()
  await expect(carousel.locator('[data-tag-chip="Triaje"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await expect(page).toHaveURL(/\/blog\?tema=Triaje$/)

  await carousel.locator('[data-tag-chip="Todas"]').click()
  await expect(carousel.locator('[data-tag-chip="Todas"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await expect(page).toHaveURL(/\/blog$/)
  await expect(carousel.locator("[data-carousel-item]")).toHaveCount(1)
})

test("escenarios desktop hover overlay scrolls internally instead of cutting text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 700 })
  await page.goto("/escenarios")
  const overlay = page.locator("[data-escenario-overlay]").first()
  await overlay.scrollIntoViewIfNeeded()
  await overlay.hover()
  await expect(overlay).toHaveCSS("opacity", "1")
  await expect(overlay).toHaveCSS("overflow-y", "auto")

  const metrics = await overlay.evaluate((el) => ({
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
    scrollTop: el.scrollTop,
  }))
  expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight)
  expect(metrics.scrollTop).toBe(0)
  // La primera caja no queda cortada por arriba al abrir el hover.
  await expect(overlay.getByText("Problema", { exact: true })).toBeVisible()

  const box = await overlay.boundingBox()
  expect(box).not.toBeNull()
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
  await page.mouse.wheel(0, 600)
  await expect
    .poll(() => overlay.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0)

  // Al final del scroll interno se alcanza la última caja, sin corte.
  await overlay.evaluate((el) => {
    el.scrollTop = el.scrollHeight
  })
  const resultado = overlay.getByText(
    "La clínica recibe el caso clasificado y decide la atención.",
  )
  await expect(resultado).toBeVisible()
  const resultadoBox = await resultado.boundingBox()
  expect(resultadoBox).not.toBeNull()
  expect(resultadoBox!.y + resultadoBox!.height).toBeLessThanOrEqual(
    box!.y + box!.height + 1,
  )
})
