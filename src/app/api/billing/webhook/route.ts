import { NextResponse } from "next/server"
import { dbConnect } from "@/lib/db"
import { isPlanId } from "@/lib/plans"
import { verifyStripeSignature } from "@/lib/stripe"
import { Clinic } from "@/models/Clinic"

interface StripeEvent {
  type: string
  data: { object: Record<string, unknown> }
}

function str(v: unknown): string {
  return typeof v === "string" ? v : ""
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim() || ""
  const payload = await req.text()
  if (!verifyStripeSignature(payload, req.headers.get("stripe-signature"), secret)) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 })
  }
  const event = JSON.parse(payload) as StripeEvent
  const obj = event.data.object
  const metadata = (obj.metadata || {}) as Record<string, unknown>

  await dbConnect()
  if (event.type === "checkout.session.completed" && isPlanId(metadata.plan)) {
    const email = str((obj.customer_details as Record<string, unknown> | undefined)?.email) || str(obj.customer_email)
    if (email) {
      await Clinic.findOneAndUpdate(
        { email },
        {
          name: str(metadata.clinicName) || email,
          email,
          taxId: str(metadata.taxId),
          plan: metadata.plan,
          status: "active",
          stripeCustomerId: str(obj.customer),
          stripeSubscriptionId: str(obj.subscription),
        },
        { upsert: true, new: true }
      )
    }
  }
  if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const status = event.type.endsWith("deleted") ? "canceled" : str(obj.status) === "past_due" ? "past_due" : "active"
    const periodEnd = typeof obj.current_period_end === "number" ? new Date(obj.current_period_end * 1000) : undefined
    await Clinic.findOneAndUpdate(
      { stripeSubscriptionId: str(obj.id) },
      { status, ...(isPlanId(metadata.plan) ? { plan: metadata.plan } : {}), ...(periodEnd ? { currentPeriodEnd: periodEnd } : {}) }
    )
  }
  return NextResponse.json({ received: true })
}
