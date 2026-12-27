import { beforeEach, describe, expect, it, vi } from "vitest"

const {
  bookingFindOne,
  bookingSave,
  bookingUpdateOne,
  contactFindOne,
  contactCreate,
  sendBrevoEmail,
  syncCalendar,
} = vi.hoisted(() => ({
  bookingFindOne: vi.fn(),
  bookingSave: vi.fn(),
  bookingUpdateOne: vi.fn(),
  contactFindOne: vi.fn(),
  contactCreate: vi.fn(),
  sendBrevoEmail: vi.fn(),
  syncCalendar: vi.fn(),
}))

vi.mock("@/models/Booking", () => {
  class Booking {
    _id = "booking-test-id"
    accessToken = "token-test"
    googleMeetLink: string | null = null
    operatorEmail = null
    date: Date
    time: string
    duration: number
    constructor(data: { date: Date; time: string; duration: number }) {
      this.date = data.date
      this.time = data.time
      this.duration = data.duration
    }
    save = bookingSave
    static findOne = bookingFindOne
    static updateOne = bookingUpdateOne
  }
  return { Booking }
})
vi.mock("@/models/Contact", () => ({
  Contact: { findOne: contactFindOne, create: contactCreate, updateOne: vi.fn() },
}))
vi.mock("@/lib/brevo", () => ({ sendBrevoEmail }))
vi.mock("@/lib/google-calendar", () => ({
  syncBookingToGoogleCalendar: syncCalendar,
}))
vi.mock("@/lib/booking-communication", () => ({
  buildGoogleMeetLink: (id: string) => `https://meet.google.com/new#booking-${id}`,
  ensureBookingGoogleMeetLink: async (id: string) =>
    `https://meet.google.com/new#booking-${id}`,
  appendBookingEmailEvent: vi.fn(),
}))

import { createMokaBooking } from "./moka-booking"

const slot = { date: "2026-12-29", time: "10:00", label: "martes 29, 10:00" }
const roi = { monthlyPatients: 200, averageTicket: 60, conversionLoss: 10, roi: 1200 }

beforeEach(() => {
  vi.clearAllMocks()
  bookingFindOne.mockReturnValue({ lean: async () => null })
  bookingSave.mockResolvedValue(undefined)
  bookingUpdateOne.mockResolvedValue(undefined)
  contactFindOne.mockReturnValue({
    select: () => ({ lean: async () => null }),
  })
  contactCreate.mockResolvedValue(undefined)
  sendBrevoEmail.mockResolvedValue({ ok: true })
  syncCalendar.mockResolvedValue(null)
})

describe("createMokaBooking", () => {
  it("refuses to create a booking without ROI", async () => {
    await expect(
      createMokaBooking({ slot, email: "a@clinica.test", phone: "600000000", roi: null }),
    ).resolves.toEqual({ ok: false, reason: "roi_required" })
    expect(bookingSave).not.toHaveBeenCalled()
    expect(sendBrevoEmail).not.toHaveBeenCalled()
  })

  it("creates booking, calendar event and confirmation email end to end", async () => {
    syncCalendar.mockResolvedValue({
      eventId: "event-1",
      htmlLink: "https://calendar.google.com/event-1",
      googleMeetLink: "https://meet.google.com/abc-defg-hij",
    })
    const result = await createMokaBooking({
      slot,
      email: "a@clinica.test",
      phone: "600000000",
      sessionToken: "session-test",
      roi,
    })
    expect(result).toMatchObject({
      ok: true,
      emailDelivered: true,
      calendarSynced: true,
      booking: { id: "booking-test-id", time: "10:00", duration: 30 },
    })
    expect(bookingSave).toHaveBeenCalledTimes(1)
    expect(syncCalendar).toHaveBeenCalledWith(
      expect.objectContaining({ attendeeEmail: "a@clinica.test" }),
    )
    expect(contactCreate).toHaveBeenCalledTimes(1)
    // Correo a la persona usuaria y a soporte, con .ics adjunto
    expect(sendBrevoEmail).toHaveBeenCalledTimes(2)
    const firstCall = sendBrevoEmail.mock.calls[0][0]
    expect(firstCall.to[0].email).toBe("a@clinica.test")
    expect(firstCall.attachments[0].name).toBe("clinvetia-cita.ics")
  })

  it("still books and emails when Google Calendar is not configured", async () => {
    const result = await createMokaBooking({
      slot,
      email: "a@clinica.test",
      phone: "600000000",
      roi,
    })
    expect(result).toMatchObject({ ok: true, calendarSynced: false, emailDelivered: true })
  })
})
