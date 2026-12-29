import { describe, expect, it } from "vitest"
import { buildICS } from "./ics"

describe("buildICS", () => {
  it("incluye VTIMEZONE Europe/Madrid y escapa texto", () => {
    const ics = buildICS({
      uid: "booking-1",
      start: new Date("2026-12-30T17:30:00.000Z"),
      end: new Date("2026-12-30T18:00:00.000Z"),
      summary: "Demo Clinvetia (reagendada)",
      description: "Demo, con enlace; revisa tu agenda",
      location: "https://meet.google.com/abc-defg-hij",
      url: "https://meet.google.com/abc-defg-hij",
      timeZone: "Europe/Madrid",
      organizerEmail: "info@clinvetia.com",
      attendeeEmail: "cliente@example.com",
      sequence: 1,
    })
    expect(ics).toContain("BEGIN:VTIMEZONE\r\nTZID:Europe/Madrid")
    expect(ics).toContain("DTSTART;TZID=Europe/Madrid:20261230T173000")
    expect(ics).toContain("DTEND;TZID=Europe/Madrid:20261230T180000")
    expect(ics).toContain("UID:booking-1@clinvetia.com")
    expect(ics).toContain("SEQUENCE:1")
    expect(ics).toContain("DESCRIPTION:Demo\\, con enlace\\; revisa tu agenda")
    expect(ics.endsWith("\r\n")).toBe(true)
  })
})
