import { describe, expect, it } from "vitest"
import { hasCompleteRoi } from "./roi"

describe("hasCompleteRoi", () => {
  it("blocks booking without ROI", () => {
    expect(hasCompleteRoi(null)).toBe(false)
    expect(hasCompleteRoi({ roi: null })).toBe(false)
    expect(hasCompleteRoi({ roi: { monthlyPatients: 200 } })).toBe(false)
    expect(
      hasCompleteRoi({
        roi: { monthlyPatients: 0, averageTicket: 60, conversionLoss: 10, roi: 1200 },
      }),
    ).toBe(false)
  })

  it("accepts a complete ROI from session or contact", () => {
    const roi = { monthlyPatients: 200, averageTicket: 60, conversionLoss: 10, roi: 1200 }
    expect(hasCompleteRoi({ roi })).toBe(true)
    expect(hasCompleteRoi(roi)).toBe(true)
  })
})
