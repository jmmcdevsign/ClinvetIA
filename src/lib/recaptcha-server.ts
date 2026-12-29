export type RecaptchaVerifyResult = {
  ok: boolean
  reason?: string
  score?: number
  reasons?: string[]
  assessmentName?: string
  configError?: boolean
}

const DEV_BYPASS_TOKEN = "recaptcha-dev-bypass-token"
const ASSESSMENT_TIMEOUT_MS = 5000

type RecaptchaLegacyResponse = {
  success: boolean
  score?: number
  action?: string
  "error-codes"?: string[]
}

type RecaptchaAssessmentResponse = {
  name?: string
  tokenProperties?: {
    valid?: boolean
    invalidReason?: string
    action?: string
    hostname?: string
  }
  riskAnalysis?: {
    score?: number
    reasons?: string[]
  }
}

function enterpriseConfig() {
  const projectId = process.env.RECAPTCHA_ENTERPRISE_PROJECT_ID
  const apiKey = process.env.RECAPTCHA_ENTERPRISE_API_KEY
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY
  if (!projectId || !apiKey || !siteKey) return null
  return { projectId, apiKey, siteKey }
}

async function verifyLegacy(params: {
  token: string
  action: string
  minScore: number
  ip?: string | null
}): Promise<RecaptchaVerifyResult> {
  const secret = process.env.RECAPTCHA_SECRET_KEY
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      return { ok: false, reason: "Missing reCAPTCHA credentials", configError: true }
    }
    return { ok: true, reason: "recaptcha-dev-bypass", score: 1 }
  }

  const form = new URLSearchParams()
  form.set("secret", secret)
  form.set("response", params.token)
  if (params.ip) form.set("remoteip", params.ip)

  let response: RecaptchaLegacyResponse | null = null
  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      cache: "no-store",
      signal: AbortSignal.timeout(ASSESSMENT_TIMEOUT_MS),
    })
    if (!res.ok) return { ok: false, reason: "reCAPTCHA verification unavailable", configError: true }
    response = (await res.json()) as RecaptchaLegacyResponse
  } catch {
    return { ok: false, reason: "reCAPTCHA verification unavailable", configError: true }
  }

  if (!response?.success) {
    const codes = response?.["error-codes"] ?? []
    if (codes.includes("invalid-keys")) {
      console.error(
        "reCAPTCHA siteverify returned invalid-keys: RECAPTCHA_SECRET_KEY does not match NEXT_PUBLIC_RECAPTCHA_SITE_KEY",
      )
      return { ok: false, reason: "reCAPTCHA verification unavailable", score: response?.score, configError: true }
    }
    return {
      ok: false,
      reason: codes.join(", ") || "Invalid reCAPTCHA",
      score: response?.score,
    }
  }
  if (response.action !== params.action) {
    return { ok: false, reason: "Invalid reCAPTCHA action", score: response.score }
  }
  if (typeof response.score !== "number" || response.score < params.minScore) {
    return { ok: false, reason: "Low reCAPTCHA score", score: response.score }
  }
  return { ok: true, score: response.score }
}

export async function verifyRecaptchaToken(params: {
  token?: string
  action: string
  minScore?: number
  ip?: string | null
  userAgent?: string | null
}): Promise<RecaptchaVerifyResult> {
  const { token, action, minScore = 0.5, ip, userAgent } = params
  if (!token) {
    return { ok: false, reason: "Missing reCAPTCHA token" }
  }

  if (process.env.NODE_ENV !== "production" && token === DEV_BYPASS_TOKEN) {
    return { ok: true, reason: "recaptcha-dev-bypass", score: 1 }
  }

  if (process.env.RECAPTCHA_MODE === "classic") {
    return verifyLegacy({ token, action, minScore, ip })
  }

  const config = enterpriseConfig()
  if (!config) {
    return verifyLegacy({ token, action, minScore, ip })
  }

  let response: RecaptchaAssessmentResponse | null = null
  try {
    const res = await fetch(
      `https://recaptchaenterprise.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}/assessments?key=${encodeURIComponent(config.apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: {
            token,
            siteKey: config.siteKey,
            expectedAction: action,
            userIpAddress: ip || undefined,
            userAgent: userAgent || undefined,
          },
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(ASSESSMENT_TIMEOUT_MS),
      },
    )
    if (!res.ok) {
      const detail = (await res.json().catch(() => null)) as {
        error?: { status?: string; message?: string }
      } | null
      const googleStatus = detail?.error?.status?.slice(0, 80)
      const googleMessage = detail?.error?.message?.slice(0, 300)
      console.error(
        `reCAPTCHA Enterprise assessment failed with HTTP ${res.status}` +
          (googleStatus ? ` status=${googleStatus}` : "") +
          (googleMessage ? ` message=${googleMessage}` : ""),
      )
      if (process.env.RECAPTCHA_SECRET_KEY) {
        return verifyLegacy({ token, action, minScore, ip })
      }
      return { ok: false, reason: "reCAPTCHA verification unavailable", configError: true }
    }
    response = (await res.json()) as RecaptchaAssessmentResponse
  } catch {
    console.error("reCAPTCHA Enterprise assessment request failed")
    if (process.env.RECAPTCHA_SECRET_KEY) {
      return verifyLegacy({ token, action, minScore, ip })
    }
    return { ok: false, reason: "reCAPTCHA verification unavailable", configError: true }
  }

  const score = response?.riskAnalysis?.score
  const base = {
    score,
    reasons: response?.riskAnalysis?.reasons,
    assessmentName: response?.name,
  }

  if (!response?.tokenProperties?.valid) {
    return {
      ok: false,
      reason: response?.tokenProperties?.invalidReason || "Invalid reCAPTCHA token",
      ...base,
    }
  }
  if (response.tokenProperties.action !== action) {
    return { ok: false, reason: "Invalid reCAPTCHA action", ...base }
  }
  if (typeof score !== "number" || score < minScore) {
    return { ok: false, reason: "Low reCAPTCHA score", ...base }
  }
  return { ok: true, ...base }
}

export async function annotateRecaptchaAssessment(params: {
  assessmentName?: string
  annotation?: "LEGITIMATE" | "FRAUDULENT"
  reasons?: Array<"CORRECT_PASSWORD" | "INCORRECT_PASSWORD">
}): Promise<void> {
  const config = enterpriseConfig()
  if (!config || !params.assessmentName) return
  if (!/^projects\/[^/]+\/assessments\/[^/]+$/.test(params.assessmentName)) return

  try {
    await fetch(
      `https://recaptchaenterprise.googleapis.com/v1/${params.assessmentName}:annotate?key=${encodeURIComponent(config.apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          annotation: params.annotation,
          reasons: params.reasons,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(ASSESSMENT_TIMEOUT_MS),
      },
    )
  } catch {
    return
  }
}
