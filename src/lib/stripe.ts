import { createHmac, timingSafeEqual } from "node:crypto"
import { PLAN_LIMITS, type PlanId } from "@/lib/plans"

export function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim())
}

export function stripeWebhookConfigured(): boolean {
  return Boolean(process.env.STRIPE_WEBHOOK_SECRET?.trim())
}

export interface CheckoutInput {
  plan: PlanId
  clinicName: string
  email: string
  taxId: string
}

export function checkoutFormBody(input: CheckoutInput, origin: string): URLSearchParams {
  const limits = PLAN_LIMITS[input.plan]
  const body = new URLSearchParams()
  body.set("mode", "subscription")
  body.set("customer_email", input.email)
  body.set("success_url", `${origin}/contratar/gracias?plan=${input.plan}`)
  body.set("cancel_url", `${origin}/precios`)
  body.set("line_items[0][quantity]", "1")
  const priceId = input.plan === "piloto" ? process.env.STRIPE_PRICE_PILOTO : process.env.STRIPE_PRICE_ESTANDAR
  if (priceId?.trim()) {
    body.set("line_items[0][price]", priceId.trim())
  } else {
    body.set("line_items[0][price_data][currency]", "eur")
    body.set("line_items[0][price_data][unit_amount]", String(limits.priceEurPerMonth * 100))
    body.set("line_items[0][price_data][tax_behavior]", "exclusive")
    body.set("line_items[0][price_data][recurring][interval]", "month")
    body.set("line_items[0][price_data][product_data][name]", `Clinvetia ${input.plan === "piloto" ? "Piloto" : "Estándar"}`)
  }
  if (process.env.STRIPE_AUTOMATIC_TAX === "true") {
    body.set("automatic_tax[enabled]", "true")
    body.set("tax_id_collection[enabled]", "true")
  }
  body.set("billing_address_collection", "required")
  body.set("metadata[plan]", input.plan)
  body.set("metadata[clinicName]", input.clinicName)
  body.set("metadata[taxId]", input.taxId)
  body.set("subscription_data[metadata][plan]", input.plan)
  body.set("subscription_data[metadata][clinicName]", input.clinicName)
  body.set("subscription_data[metadata][taxId]", input.taxId)
  return body
}

export async function createCheckoutSession(input: CheckoutInput, origin: string): Promise<{ url: string }> {
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  if (!key) throw new Error("billing_not_configured")
  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: checkoutFormBody(input, origin),
  })
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: { message?: string } }
  if (!res.ok || !data.url) throw new Error(data.error?.message || "stripe_checkout_failed")
  return { url: data.url }
}

export function verifyStripeSignature(payload: string, header: string | null, secret: string, nowSeconds = Math.floor(Date.now() / 1000)): boolean {
  if (!header || !secret) return false
  const parts = Object.fromEntries(header.split(",").map((p) => {
    const i = p.indexOf("=")
    return [p.slice(0, i), p.slice(i + 1)]
  }))
  const timestamp = Number(parts.t)
  if (!timestamp || Math.abs(nowSeconds - timestamp) > 300 || !parts.v1) return false
  const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex")
  const a = Buffer.from(expected)
  const b = Buffer.from(parts.v1)
  return a.length === b.length && timingSafeEqual(a, b)
}
