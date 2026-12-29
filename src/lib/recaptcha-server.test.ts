import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { annotateRecaptchaAssessment, verifyRecaptchaToken } from "./recaptcha-server"

const fetchMock = vi.fn()

function jsonResponse(body: unknown, ok = true) {
  return { ok, json: async () => body }
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock)
  fetchMock.mockReset()
  process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY = "site-key"
  process.env.RECAPTCHA_ENTERPRISE_PROJECT_ID = "project-id"
  process.env.RECAPTCHA_ENTERPRISE_API_KEY = "api-key"
  delete process.env.RECAPTCHA_SECRET_KEY
  delete process.env.RECAPTCHA_MODE
})

afterEach(() => {
  vi.unstubAllGlobals()
  delete process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY
  delete process.env.RECAPTCHA_ENTERPRISE_PROJECT_ID
  delete process.env.RECAPTCHA_ENTERPRISE_API_KEY
  delete process.env.RECAPTCHA_SECRET_KEY
  delete process.env.RECAPTCHA_MODE
})

describe("verifyRecaptchaToken with Google Cloud Fraud Defense", () => {
  it("creates an assessment with expected action, IP and user agent", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        name: "projects/123/assessments/abc",
        tokenProperties: { valid: true, action: "admin_login", hostname: "clinvetia.com" },
        riskAnalysis: { score: 0.9, reasons: [] },
      }),
    )

    const result = await verifyRecaptchaToken({
      token: "token",
      action: "admin_login",
      minScore: 0.5,
      ip: "203.0.113.10",
      userAgent: "TestBrowser/1.0",
    })

    expect(result).toMatchObject({ ok: true, score: 0.9, assessmentName: "projects/123/assessments/abc" })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toContain("recaptchaenterprise.googleapis.com/v1/projects/project-id/assessments")
    expect(JSON.parse(init.body)).toEqual({
      event: {
        token: "token",
        siteKey: "site-key",
        expectedAction: "admin_login",
        userIpAddress: "203.0.113.10",
        userAgent: "TestBrowser/1.0",
      },
    })
  })

  it("rejects action mismatch and low scores", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        tokenProperties: { valid: true, action: "contact_submit" },
        riskAnalysis: { score: 0.9 },
      }),
    )
    await expect(verifyRecaptchaToken({ token: "t", action: "admin_login" })).resolves.toMatchObject({
      ok: false,
      reason: "Invalid reCAPTCHA action",
    })

    fetchMock.mockResolvedValue(
      jsonResponse({
        tokenProperties: { valid: true, action: "admin_login" },
        riskAnalysis: { score: 0.3, reasons: ["AUTOMATION"] },
      }),
    )
    await expect(
      verifyRecaptchaToken({ token: "t", action: "admin_login", minScore: 0.5 }),
    ).resolves.toMatchObject({ ok: false, reason: "Low reCAPTCHA score", reasons: ["AUTOMATION"] })
  })

  it("falls back to legacy siteverify when the assessment API errors", async () => {
    process.env.RECAPTCHA_SECRET_KEY = "legacy-secret"
    fetchMock
      .mockResolvedValueOnce({ ok: false, status: 403, json: async () => ({ error: {} }) })
      .mockResolvedValueOnce(jsonResponse({ success: true, action: "admin_login", score: 0.9 }))

    const result = await verifyRecaptchaToken({ token: "t", action: "admin_login" })

    expect(result).toMatchObject({ ok: true, score: 0.9 })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[1][0]).toContain("recaptcha/api/siteverify")
  })

  it("maps legacy invalid-keys to a configuration error, not a user error", async () => {
    process.env.RECAPTCHA_SECRET_KEY = "legacy-secret"
    fetchMock
      .mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ error: { status: "INVALID_ARGUMENT", message: "site key not found" } }),
      })
      .mockResolvedValueOnce(jsonResponse({ success: false, "error-codes": ["invalid-keys"] }))

    const result = await verifyRecaptchaToken({ token: "t", action: "session_create" })

    expect(result).toMatchObject({ ok: false, reason: "reCAPTCHA verification unavailable", configError: true })
  })

  it("fails closed when the assessment API errors and no legacy secret exists", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 403, json: async () => ({ error: {} }) })

    const result = await verifyRecaptchaToken({ token: "t", action: "admin_login" })

    expect(result).toMatchObject({ ok: false, reason: "reCAPTCHA verification unavailable", configError: true })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it("uses legacy siteverify only when Enterprise is not configured", async () => {
    delete process.env.RECAPTCHA_ENTERPRISE_PROJECT_ID
    delete process.env.RECAPTCHA_ENTERPRISE_API_KEY
    process.env.RECAPTCHA_SECRET_KEY = "legacy-secret"
    fetchMock.mockResolvedValue(jsonResponse({ success: true, action: "admin_login", score: 0.9 }))

    const result = await verifyRecaptchaToken({ token: "t", action: "admin_login" })

    expect(result.ok).toBe(true)
    expect(fetchMock.mock.calls[0][0]).toContain("recaptcha/api/siteverify")
  })

  it("uses classic siteverify in classic mode even if Enterprise vars exist", async () => {
    process.env.RECAPTCHA_MODE = "classic"
    process.env.RECAPTCHA_SECRET_KEY = "legacy-secret"
    fetchMock.mockResolvedValue(jsonResponse({ success: true, action: "session_create", score: 0.9 }))

    const result = await verifyRecaptchaToken({ token: "t", action: "session_create" })

    expect(result.ok).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toContain("recaptcha/api/siteverify")
  })

  it("annotates a login assessment", async () => {
    fetchMock.mockResolvedValue(jsonResponse({}))

    await annotateRecaptchaAssessment({
      assessmentName: "projects/123/assessments/abc",
      annotation: "LEGITIMATE",
      reasons: ["CORRECT_PASSWORD"],
    })

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toContain("projects/123/assessments/abc:annotate")
    expect(JSON.parse(init.body)).toEqual({ annotation: "LEGITIMATE", reasons: ["CORRECT_PASSWORD"] })
  })
})
