import { beforeEach, describe, expect, it, vi } from "vitest"

const verifyRecaptchaToken = vi.fn()
const create = vi.fn()

vi.mock("@/lib/db", () => ({ dbConnect: vi.fn(async () => undefined) }))
vi.mock("@/models/Session", () => ({ Session: { create: (...args: unknown[]) => create(...args) } }))
vi.mock("@/lib/recaptcha-server", () => ({
  verifyRecaptchaToken: (...args: unknown[]) => verifyRecaptchaToken(...args),
}))

import { POST } from "./route"

function request(ip: string) {
  return new Request("https://www.clinvetia.com/api/session", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify({ recaptchaToken: "token-de-prueba", roi: { roi: 100 } }),
  })
}

beforeEach(() => {
  verifyRecaptchaToken.mockReset()
  create.mockReset()
  create.mockResolvedValue({})
})

describe("POST /api/session", () => {
  it("allows ROI session when reCAPTCHA is misconfigured", async () => {
    verifyRecaptchaToken.mockResolvedValue({ ok: false, configError: true, reason: "reCAPTCHA verification unavailable" })
    const res = await POST(request("203.0.113.1"))
    expect(res.status).toBe(200)
    expect(create).toHaveBeenCalledTimes(1)
  })

  it("still blocks a genuinely invalid token", async () => {
    verifyRecaptchaToken.mockResolvedValue({ ok: false, reason: "invalid-input-response" })
    const res = await POST(request("203.0.113.2"))
    expect(res.status).toBe(400)
    expect(create).not.toHaveBeenCalled()
  })

  it("rate limits session creation per IP", async () => {
    verifyRecaptchaToken.mockResolvedValue({ ok: true })
    let status = 200
    for (let i = 0; i < 21; i += 1) status = (await POST(request("203.0.113.3"))).status
    expect(status).toBe(429)
  })
})
