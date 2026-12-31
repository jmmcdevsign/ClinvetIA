import { describe, expect, it } from "vitest"

import { bookingSubmitErrorMessage, resolveBookingSessionToken } from "./booking-flow"

const uuid = "123e4567-e89b-12d3-a456-426614174000"

describe("resolveBookingSessionToken", () => {
  it("falls back to the persisted ROI token when the session store is empty", () => {
    expect(resolveBookingSessionToken(null, uuid)).toBe(uuid)
  })
  it("rejects invalid tokens", () => {
    expect(resolveBookingSessionToken("nope", "also-nope")).toBeNull()
  })
})

describe("bookingSubmitErrorMessage", () => {
  it("explains roi_required in Spanish and English instead of failing silently", () => {
    const error = Object.assign(new Error("Antes de reservar, completa tu cálculo ROI."), {
      data: { code: "roi_required" },
    })
    expect(bookingSubmitErrorMessage(error, "es")).toContain("calculadora")
    expect(bookingSubmitErrorMessage(error, "en")).toContain("ROI calculation")
  })
})
