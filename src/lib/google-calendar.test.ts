import { afterEach, describe, expect, it, vi } from "vitest"
import {
  deleteBookingFromGoogleCalendar,
  readGoogleCalendarConfig,
  syncBookingToGoogleCalendar,
} from "./google-calendar"

const originalEnv = { ...process.env }

afterEach(() => {
  process.env = { ...originalEnv }
  vi.restoreAllMocks()
})

describe("google-calendar", () => {
  it("is unconfigured without credentials and sync is a no-op", async () => {
    delete process.env.GOOGLE_CALENDAR_ID
    delete process.env.GOOGLE_CALENDAR_CLIENT_EMAIL
    delete process.env.GOOGLE_CALENDAR_PRIVATE_KEY
    expect(readGoogleCalendarConfig()).toBeNull()
    await expect(
      syncBookingToGoogleCalendar({
        bookingId: "test",
        date: new Date("2026-12-29T00:00:00.000Z"),
        time: "10:00",
        duration: 30,
      }),
    ).resolves.toBeNull()
    await expect(deleteBookingFromGoogleCalendar(null)).resolves.toBe(true)
  })
})
