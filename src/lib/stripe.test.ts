import { createHmac } from "node:crypto"
import { describe, expect, it } from "vitest"
import { checkoutFormBody, verifyStripeSignature } from "./stripe"

describe("stripe checkout", () => {
  it("piloto 149 EUR/mes sin IVA incluido", () => {
    const body = checkoutFormBody({ plan: "piloto", clinicName: "Clínica X", email: "a@b.es", taxId: "B123" }, "https://www.clinvetia.com")
    expect(body.get("mode")).toBe("subscription")
    expect(body.get("line_items[0][price_data][unit_amount]")).toBe("14900")
    expect(body.get("line_items[0][price_data][tax_behavior]")).toBe("exclusive")
    expect(body.get("metadata[plan]")).toBe("piloto")
  })
  it("estandar 297 EUR/mes", () => {
    const body = checkoutFormBody({ plan: "estandar", clinicName: "Clínica X", email: "a@b.es", taxId: "B123" }, "https://www.clinvetia.com")
    expect(body.get("line_items[0][price_data][unit_amount]")).toBe("29700")
  })
  it("verifica firma webhook y rechaza manipulada", () => {
    const payload = JSON.stringify({ type: "checkout.session.completed" })
    const t = 1700000000
    const sig = createHmac("sha256", "whsec_test").update(`${t}.${payload}`).digest("hex")
    expect(verifyStripeSignature(payload, `t=${t},v1=${sig}`, "whsec_test", t)).toBe(true)
    expect(verifyStripeSignature(payload, `t=${t},v1=${"0".repeat(64)}`, "whsec_test", t)).toBe(false)
  })
})
