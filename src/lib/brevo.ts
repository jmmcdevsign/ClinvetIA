import nodemailer from "nodemailer"
type BrevoAttachment = {
  name: string
  content: string
  contentType?: string
}

function htmlToText(html: string) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*\n+/g, "\n\n")
    .trim()
}

function recipientDomains(to: { email: string }[]) {
  return Array.from(new Set(to.map((x) => x.email.split("@")[1]?.toLowerCase()).filter(Boolean)))
}

export async function sendBrevoEmail(params: {
  to: { email: string; name?: string }[]
  subject: string
  htmlContent: string
  attachments?: BrevoAttachment[]
  replyTo?: { email: string; name?: string }
  sender?: { email: string; name?: string }
}) {
  const apiKey = process.env.BREVO_API_KEY
  const senderEmail = process.env.BREVO_SENDER_EMAIL
  const senderName = process.env.BREVO_SENDER_NAME || "Clinvetia"

  if (!senderEmail) return { ok: false, error: "Sender email not configured" }
  if (!apiKey) {
    const fb = await sendFallbackEmail(params, { email: params.sender?.email || senderEmail, name: params.sender?.name || senderName })
    return fb.ok ? fb : { ok: false, error: `Brevo not configured; fallback: ${fb.error}` }
  }

  const body = {
    sender: {
      email: params.sender?.email || senderEmail,
      name: params.sender?.name || senderName,
    },
    to: params.to,
    subject: params.subject,
    htmlContent: params.htmlContent,
    textContent: htmlToText(params.htmlContent),
    attachment: params.attachments,
    replyTo: params.replyTo,
  }

  let lastError = "Brevo error"
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { accept: "application/json", "content-type": "application/json", "api-key": apiKey },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10_000),
      })
      if (res.ok) {
        const data = (await res.json().catch(() => null)) as { messageId?: string } | null
        console.info("Email delivered", {
          provider: "brevo",
          recipients: params.to.length,
          recipientDomains: recipientDomains(params.to),
          attachments: params.attachments?.map((a) => a.name) ?? [],
          messageId: data?.messageId ?? null,
        })
        return { ok: true, provider: "brevo", messageId: data?.messageId ?? null }
      }
      lastError = `Brevo ${res.status}: ${(await res.text()).slice(0, 300)}`
      if (res.status < 500 && res.status !== 429) break
    } catch (e) { lastError = e instanceof Error ? e.message : "Brevo network error" }
  }
  console.error("Brevo delivery failed, trying fallback", { error: lastError.slice(0, 200) })
  const fallback = await sendFallbackEmail(params, body.sender)
  return fallback.ok ? fallback : { ok: false, error: `${lastError}; fallback: ${fallback.error}` }
}

async function sendFallbackEmail(
  params: {
    to: { email: string; name?: string }[]
    subject: string
    htmlContent: string
    attachments?: BrevoAttachment[]
    replyTo?: { email: string }
  },
  sender: { email: string; name: string },
) {
  const errors: string[] = []

  const resendKey = process.env.RESEND_API_KEY?.trim()
  if (resendKey) {
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: `${sender.name} <${process.env.RESEND_FROM_EMAIL || sender.email}>`,
          to: params.to.map((x) => x.email),
          subject: params.subject,
          html: params.htmlContent,
          text: htmlToText(params.htmlContent),
          reply_to: params.replyTo?.email,
          attachments: params.attachments?.map((a) => ({
            filename: a.name,
            content: a.content,
            content_type: a.contentType,
          })),
        }),
        signal: AbortSignal.timeout(10_000),
      })
      if (r.ok) {
        const data = (await r.json().catch(() => null)) as { id?: string } | null
        console.info("Email delivered", {
          provider: "resend",
          recipients: params.to.length,
          recipientDomains: recipientDomains(params.to),
          messageId: data?.id ?? null,
        })
        return { ok: true, provider: "resend", messageId: data?.id ?? null }
      }
      errors.push(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`)
    } catch (e) {
      errors.push(e instanceof Error ? e.message : "Resend error")
    }
    console.error("Resend delivery failed, trying SMTP fallback", {
      error: errors[errors.length - 1]?.slice(0, 200),
    })
  }

  const host = process.env.MAIL_SMTP_HOST || process.env.MAIL_SHARED_SMTP_HOST
  const user = process.env.MAIL_SMTP_USER || process.env.MAIL_SHARED_SMTP_USER
  const pass = process.env.MAIL_SMTP_PASS || process.env.MAIL_SHARED_SMTP_PASS
  if (host && user && pass) {
    try {
      const port = Number(
        process.env.MAIL_SMTP_PORT || process.env.MAIL_SHARED_SMTP_PORT || 465,
      )
      const secureEnv = process.env.MAIL_SMTP_SECURE || process.env.MAIL_SHARED_SMTP_SECURE
      const secure = secureEnv ? ["true", "1", "yes"].includes(secureEnv.toLowerCase()) : port === 465
      const tx = nodemailer.createTransport({ host, port, secure, auth: { user, pass } })
      const info = await tx.sendMail({
        from: `"${sender.name}" <${sender.email}>`,
        to: params.to.map((x) => x.email),
        subject: params.subject,
        html: params.htmlContent,
        text: htmlToText(params.htmlContent),
        replyTo: params.replyTo?.email,
        attachments: params.attachments?.map((a) => ({
          filename: a.name,
          content: Buffer.from(a.content, "base64"),
          contentType: a.contentType,
          contentDisposition: "attachment" as const,
        })),
      })
      const rejected = (info as { rejected?: unknown[] })?.rejected ?? []
      if (rejected.length) {
        throw new Error(`SMTP rejected ${rejected.length} recipient(s)`)
      }
      console.info("Email delivered", {
        provider: "smtp",
        host,
        recipients: params.to.length,
        recipientDomains: recipientDomains(params.to),
        attachments: params.attachments?.map((a) => a.name) ?? [],
        messageId: (info as { messageId?: string })?.messageId ?? null,
      })
      return { ok: true, provider: "smtp", messageId: (info as { messageId?: string })?.messageId ?? null }
    } catch (e) {
      errors.push(e instanceof Error ? e.message : "SMTP error")
    }
  }

  if (errors.length) {
    console.error("Email fallback delivery failed", { error: errors.join("; ").slice(0, 300) })
    return { ok: false, error: errors.join("; ") }
  }
  console.error("Email fallback delivery failed", {
    error: "no fallback configured (RESEND_API_KEY or MAIL_SMTP_*/MAIL_SHARED_SMTP_*)",
  })
  return { ok: false, error: "no fallback configured (RESEND_API_KEY or MAIL_SMTP_*/MAIL_SHARED_SMTP_*)" }
}
