import { describe, expect, it } from "vitest"

import { completedRoiCalculator, detectChatIntents, lostRoiCalculator, lostRoiReference, wantsRoiCalculator } from "@/lib/chat-intents"

describe("detectChatIntents", () => {
  it("keeps booking intent when the message starts with a discourse 'no' but confirms a booking", () => {
    expect(detectChatIntents("no, vamos a reservar una demo")).toEqual({
      wantsBooking: true,
      wantsReschedule: false,
      wantsCancel: false,
    })
  })

  it("detects direct demo requests as booking intent", () => {
    expect(detectChatIntents("quiero una demo")).toEqual({
      wantsBooking: true,
      wantsReschedule: false,
      wantsCancel: false,
    })
  })

  it("keeps booking intent for affirmative follow-ups about demos", () => {
    expect(detectChatIntents("sí, quiero reservar una demo")).toEqual({
      wantsBooking: true,
      wantsReschedule: false,
      wantsCancel: false,
    })
  })

  it("detects direct booking negation", () => {
    expect(detectChatIntents("no quiero reservar ahora")).toEqual({
      wantsBooking: false,
      wantsReschedule: false,
      wantsCancel: false,
    })
  })

  it("detects reschedule intent even with common misspellings", () => {
    expect(detectChatIntents("quiero reagendare esta cita con este id")).toEqual({
      wantsBooking: true,
      wantsReschedule: true,
      wantsCancel: false,
    })
  })

  it("detects explicit requests to reopen the ROI calculator", () => {
    expect(wantsRoiCalculator("abre de nuevo la calculadora por favor")).toBe(true)
  })

  it("does not confuse generic product questions with calculator reopen requests", () => {
    expect(wantsRoiCalculator("explícame la calculadora ROI")).toBe(false)
  })

  it("reopens the ROI calculator when the visitor lost it in Spanish", () => {
    for (const message of [
      "he perdido la roi moka",
      "se me ha perdido la calculadora",
      "no encuentro la calculadora ROI",
      "la calculadora se me ha cerrado",
      "¿dónde está la calculadora?",
      "cerré la calculadora sin querer",
    ]) {
      expect(lostRoiCalculator(message), message).toBe(true)
      expect(wantsRoiCalculator(message), message).toBe(true)
    }
  })

  it("reopens the ROI calculator when the visitor lost it in English", () => {
    for (const message of [
      "I lost the ROI calculator",
      "I can't find the calculator",
      "the ROI calculator disappeared",
      "where is the ROI calculator?",
      "I closed the calculator by mistake",
    ]) {
      expect(lostRoiCalculator(message), message).toBe(true)
      expect(wantsRoiCalculator(message), message).toBe(true)
    }
  })

  it("does not treat lost appointments or ROI questions as a lost calculator", () => {
    expect(lostRoiCalculator("perdemos citas por WhatsApp y quiero ver el ROI")).toBe(false)
    expect(lostRoiCalculator("¿cuánto ROI pierdo si no respondo a tiempo?")).toBe(false)
    expect(wantsRoiCalculator("explícame cómo funciona la calculadora ROI")).toBe(false)
  })

  it("detects pronoun-only lost references and completed ROI in both languages", () => {
    expect(lostRoiReference("la he perdido")).toBe(true)
    expect(lostRoiReference("it disappeared")).toBe(true)
    expect(completedRoiCalculator("ya hice el ROI")).toBe(true)
    expect(completedRoiCalculator("ROI done")).toBe(true)
    expect(completedRoiCalculator("quiero hacer el ROI")).toBe(false)
  })
})

