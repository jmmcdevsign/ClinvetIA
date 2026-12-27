import { google } from "googleapis"
import { buildBookingRange } from "@/lib/booking-date"

export type GoogleCalendarConfig = {
  calendarId: string
  clientEmail: string
  privateKey: string
  impersonatedUser?: string
  timeZone: string
}

export type GoogleCalendarSyncResult = {
  eventId: string
  htmlLink: string | null
  googleMeetLink: string | null
}

type GoogleCalendarBookingParams = {
  bookingId: string
  date: Date
  time: string
  duration: number
  eventId?: string | null
  summary?: string
  description?: string
  attendeeEmail?: string | null
  operatorEmail?: string | null
}

export function readGoogleCalendarConfig(): GoogleCalendarConfig | null {
  const calendarId = process.env.GOOGLE_CALENDAR_ID?.trim()
  const clientEmail = process.env.GOOGLE_CALENDAR_CLIENT_EMAIL?.trim()
  const privateKey = process.env.GOOGLE_CALENDAR_PRIVATE_KEY?.trim().replace(/\\n/g, "\n")

  if (!calendarId || !clientEmail || !privateKey) {
    return null
  }

  const impersonatedUser = process.env.GOOGLE_CALENDAR_IMPERSONATED_USER?.trim()
  const timeZone = process.env.GOOGLE_CALENDAR_TIMEZONE?.trim() || "Europe/Madrid"

  return {
    calendarId,
    clientEmail,
    privateKey,
    ...(impersonatedUser ? { impersonatedUser } : {}),
    timeZone,
  }
}

function calendarClient(config: GoogleCalendarConfig) {
  const auth = new google.auth.JWT({
    email: config.clientEmail,
    key: config.privateKey,
    scopes: ["https://www.googleapis.com/auth/calendar.events"],
    subject: config.impersonatedUser,
  })
  return google.calendar({ version: "v3", auth })
}

/**
 * Crea (o actualiza si viene eventId) el evento de la cita en Google
 * Calendar, con la persona usuaria como invitada y enlace de Meet.
 * Sin credenciales configuradas devuelve null: la cita sigue creada y el
 * correo lleva el .ics para añadirla al calendario.
 */
export async function syncBookingToGoogleCalendar(
  params: GoogleCalendarBookingParams,
): Promise<GoogleCalendarSyncResult | null> {
  const config = readGoogleCalendarConfig()
  if (!config) return null

  const { start, end } = buildBookingRange(params.date, params.time, params.duration)
  const attendees = Array.from(
    new Set(
      [params.attendeeEmail, params.operatorEmail].filter(
        (value): value is string => Boolean(value),
      ),
    ),
  ).map((email) => ({ email }))

  try {
    const calendar = calendarClient(config)
    const requestBody = {
      summary: params.summary || "Demo Clinvetia",
      description:
        params.description ||
        `Demo personalizada de Clinvetia. Reserva ${params.bookingId}.`,
      start: { dateTime: start.toISOString(), timeZone: config.timeZone },
      end: { dateTime: end.toISOString(), timeZone: config.timeZone },
      attendees,
      conferenceData: {
        createRequest: {
          requestId: `clinvetia-${params.bookingId}`,
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 24 * 60 },
          { method: "popup", minutes: 30 },
        ],
      },
    }

    const response = params.eventId
      ? await calendar.events.patch({
          calendarId: config.calendarId,
          eventId: params.eventId,
          conferenceDataVersion: 1,
          sendUpdates: "all",
          requestBody,
        })
      : await calendar.events.insert({
          calendarId: config.calendarId,
          conferenceDataVersion: 1,
          sendUpdates: "all",
          requestBody,
        })

    const event = response.data
    if (!event.id) return null
    const meetLink =
      event.hangoutLink ||
      event.conferenceData?.entryPoints?.find(
        (entry) => entry.entryPointType === "video",
      )?.uri ||
      null
    return {
      eventId: event.id,
      htmlLink: event.htmlLink ?? null,
      googleMeetLink: meetLink,
    }
  } catch (error) {
    console.error("Google Calendar sync failed", {
      bookingId: params.bookingId,
      name: error instanceof Error ? error.name : "unknown",
    })
    return null
  }
}

export async function deleteBookingFromGoogleCalendar(eventId?: string | null) {
  if (!eventId) return true
  const config = readGoogleCalendarConfig()
  if (!config) return false
  try {
    await calendarClient(config).events.delete({
      calendarId: config.calendarId,
      eventId,
      sendUpdates: "all",
    })
    return true
  } catch (error) {
    console.error("Google Calendar delete failed", {
      name: error instanceof Error ? error.name : "unknown",
    })
    return false
  }
}
