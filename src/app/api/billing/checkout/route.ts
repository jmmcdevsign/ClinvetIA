import { NextResponse } from "next/server"
import { z } from "zod"
import { createCheckoutSession, stripeConfigured } from "@/lib/stripe"
import { SITE_URL } from "@/lib/site-url"

const schema = z.object({
  plan: z.enum(["piloto", "estandar"]),
  clinicName: z.string().min(2).max(120),
  email: z.string().email(),
  taxId: z.string().min(5).max(20),
})

export async function POST(req: Request) {
  if (!stripeConfigured()) {
    return NextResponse.json({ error: "billing_not_configured", message: "El cobro aún no está activado. Escríbenos a info@clinvetia.com y te damos de alta manualmente." }, { status: 503 })
  }
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "invalid_input" }, { status: 400 })
  try {
    const { url } = await createCheckoutSession(parsed.data, SITE_URL)
    return NextResponse.json({ url })
  } catch {
    return NextResponse.json({ error: "stripe_checkout_failed" }, { status: 502 })
  }
}
