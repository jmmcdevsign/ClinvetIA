import { afterEach, describe, expect, it, vi } from "vitest"

const { sendMail, createTransport } = vi.hoisted(() => {
  const sendMail = vi.fn(async () => ({}))
  const createTransport = vi.fn(() => ({ sendMail }))
  return { sendMail, createTransport }
})
vi.mock("nodemailer", () => ({ default: { createTransport } }))

import { sendBrevoEmail } from "./brevo"

afterEach(() => {
  vi.restoreAllMocks()
  sendMail.mockClear()
  createTransport.mockClear()
  for (const key of [
    "RESEND_API_KEY",
    "MAIL_SMTP_HOST",
    "MAIL_SMTP_USER",
    "MAIL_SMTP_PASS",
    "MAIL_SMTP_PORT",
    "MAIL_SMTP_SECURE",
    "MAIL_SHARED_SMTP_HOST",
    "MAIL_SHARED_SMTP_USER",
    "MAIL_SHARED_SMTP_PASS",
    "MAIL_SHARED_SMTP_PORT",
    "MAIL_SHARED_SMTP_SECURE",
  ]) delete process.env[key]
})

describe("sendBrevoEmail fallback", () => {
  it("Brevo OK devuelve messageId y envia texto plano", async () => {
    process.env.BREVO_API_KEY = "x"
    process.env.BREVO_SENDER_EMAIL = "info@clinvetia.com"
    const f = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ messageId: "msg-1" }), { status: 201 }),
    )
    await expect(
      sendBrevoEmail({
        to: [{ email: "cliente@gmail.com" }],
        subject: "Tu demo esta confirmada",
        htmlContent: "<p>Hola</p><p>Demo</p>",
        attachments: [{ name: "clinvetia-demo.ics", content: "eA==", contentType: "text/calendar" }],
      }),
    ).resolves.toEqual({ ok: true, provider: "brevo", messageId: "msg-1" })
    const body = JSON.parse(String(f.mock.calls[0][1]?.body))
    expect(body.to).toEqual([{ email: "cliente@gmail.com" }])
    expect(body.textContent).toContain("Hola")
    expect(body.attachment[0].name).toBe("clinvetia-demo.ics")
  })

  it("usa Resend si Brevo falla", async () => {
    process.env.BREVO_API_KEY = "x"
    process.env.BREVO_SENDER_EMAIL = "info@clinvetia.com"
    process.env.RESEND_API_KEY = "y"
    vi.spyOn(console, "error").mockImplementation(() => {})
    const f = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("inactive", { status: 401 }))
      .mockResolvedValueOnce(new Response("{}", { status: 200 }))
    await expect(
      sendBrevoEmail({
        to: [{ email: "a@b.com" }],
        subject: "Cita",
        htmlContent: "<p>ok</p>",
        attachments: [{ name: "c.ics", content: "eA==" }],
      }),
    ).resolves.toMatchObject({ ok: true })
    expect(f).toHaveBeenCalledTimes(2)
    expect(String(f.mock.calls[1][0])).toContain("resend")
  })

  it("si Resend falla sigue con SMTP compartido y adjunto .ics", async () => {
    process.env.BREVO_API_KEY = "x"
    process.env.BREVO_SENDER_EMAIL = "info@clinvetia.com"
    process.env.RESEND_API_KEY = "y"
    process.env.MAIL_SHARED_SMTP_HOST = "smtp.example.com"
    process.env.MAIL_SHARED_SMTP_USER = "user"
    process.env.MAIL_SHARED_SMTP_PASS = "pass"
    process.env.MAIL_SHARED_SMTP_PORT = "587"
    process.env.MAIL_SHARED_SMTP_SECURE = "false"
    vi.spyOn(console, "error").mockImplementation(() => {})
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("inactive", { status: 401 }))
      .mockResolvedValueOnce(new Response("bad", { status: 403 }))
    await expect(
      sendBrevoEmail({
        to: [{ email: "a@b.com" }],
        subject: "Tu demo ha sido reagendada",
        htmlContent: "<p>ok</p>",
        attachments: [{ name: "clinvetia-demo-reagendada.ics", content: "eA==", contentType: "text/calendar" }],
      }),
    ).resolves.toMatchObject({ ok: true })
    expect(createTransport).toHaveBeenCalledWith(
      expect.objectContaining({ host: "smtp.example.com", port: 587, secure: false }),
    )
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        attachments: [
          expect.objectContaining({
            filename: "clinvetia-demo-reagendada.ics",
            contentType: "text/calendar",
            contentDisposition: "attachment",
          }),
        ],
      }),
    )
  })

  it("destinatario rechazado por SMTP es fallo, no éxito silencioso", async () => {
    process.env.BREVO_API_KEY = "x"
    process.env.BREVO_SENDER_EMAIL = "info@clinvetia.com"
    process.env.MAIL_SHARED_SMTP_HOST = "smtp.buzondecorreo.com"
    process.env.MAIL_SHARED_SMTP_USER = "info@clinvetia.com"
    process.env.MAIL_SHARED_SMTP_PASS = "pass"
    process.env.MAIL_SHARED_SMTP_PORT = "465"
    process.env.MAIL_SHARED_SMTP_SECURE = "true"
    vi.spyOn(console, "error").mockImplementation(() => {})
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("inactive", { status: 401 }))
    sendMail.mockResolvedValueOnce({ rejected: ["a@b.com"], accepted: [] })
    const r = await sendBrevoEmail({
      to: [{ email: "a@b.com" }],
      subject: "Tu demo ha sido reagendada",
      htmlContent: "ok",
      attachments: [{ name: "clinvetia-demo-reagendada.ics", content: "eA==" }],
    })
    expect(r.ok).toBe(false)
    expect(r.error).toContain("SMTP rejected")
    expect(createTransport).toHaveBeenCalledWith(
      expect.objectContaining({ host: "smtp.buzondecorreo.com", port: 465, secure: true }),
    )
  })

  it("informa causa si no hay fallback", async () => {
    process.env.BREVO_API_KEY = "x"
    process.env.BREVO_SENDER_EMAIL = "info@clinvetia.com"
    vi.spyOn(console, "error").mockImplementation(() => {})
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("inactive", { status: 401 }))
    const r = await sendBrevoEmail({ to: [{ email: "a@b.com" }], subject: "Cita", htmlContent: "ok" })
    expect(r.ok).toBe(false)
    expect(r.error).toContain("401")
  })
})
