import { Booking } from "@/models/Booking"
import { Contact } from "@/models/Contact"
import { sendBrevoEmail } from "@/lib/brevo"
import { leadSummaryEmail } from "@/lib/emails"
import { buildICS } from "@/lib/ics"
import {
  appendBookingEmailEvent,
  buildGoogleMeetLink,
  ensureBookingGoogleMeetLink,
} from "@/lib/booking-communication"
import {
  buildBookingDateTime,
  buildBookingRange,
  endOfUtcDay,
  formatBookingDate,
  startOfUtcDay,
} from "@/lib/booking-date"
import { syncBookingToGoogleCalendar } from "@/lib/google-calendar"
import { hasCompleteRoi, type RoiData } from "@/lib/roi"
import type { ChatSlot } from "@/lib/chat-contract"

export function buildLeadNameFromEmail(email: string) {
  const local = email.split("@")[0] || "Cliente"
  const sanitized = local.replace(/[._-]+/g, " ").trim()
  return sanitized.length > 1 ? sanitized[0].toUpperCase() + sanitized.slice(1) : "Cliente"
}

export async function upsertContactForChat(params: {
  bookingId: string
  sessionToken?: string | null
  email: string
  phone: string
  roi?: {
    monthlyPatients?: number | null
    averageTicket?: number | null
    conversionLoss?: number | null
    roi?: number | null
  } | null
}) {
  const nombre = buildLeadNameFromEmail(params.email)
  const payload = {
    nombre,
    email: params.email,
    telefono: params.phone,
    clinica: "Pendiente de completar",
    mensaje: "Reserva creada desde chat asistido",
    bookingId: params.bookingId,
    sessionToken: params.sessionToken ?? null,
    roi: params.roi ?? {},
  }

  const existingRaw = await Contact.findOne({ bookingId: params.bookingId }).select("_id").lean<{ _id: unknown } | null>()
  const existing = Array.isArray(existingRaw) ? existingRaw[0] : existingRaw
  if (existing?._id) {
    await Contact.updateOne({ _id: existing._id }, { $set: payload })
    return
  }
  await Contact.create(payload)
}

export async function sendBookingSummaryEmailFromChat(params: {
  bookingId: string
  date: Date
  time: string
  duration: number
  email: string
  phone: string
  operatorEmail?: string | null
  subject?: string
  emailEventCategory?: string
  emailMessage?: string
  sessionToken?: string | null
  roi?: {
    monthlyPatients?: number | null
    averageTicket?: number | null
    conversionLoss?: number | null
    roi?: number | null
  } | null
}) {
  const supportEmail = process.env.BREVO_REPLY_TO || "info@clinvetia.com"
  const brandName = "Clinvetia"
  const name = buildLeadNameFromEmail(params.email)
  const dateLabel = formatBookingDate(params.date, "es-ES", { weekday: "long", day: "numeric", month: "long" })
  const meetingLink = await ensureBookingGoogleMeetLink(params.bookingId)
  const { start, end } = buildBookingRange(params.date, params.time, params.duration)
  const ics = buildICS({
    uid: params.bookingId,
    start,
    end,
    summary: params.emailEventCategory === "booking_rescheduled" ? "Demo Clinvetia (reagendada)" : "Demo Clinvetia",
    description: `Demo personalizada con Clinvetia. Enlace Google Meet: ${meetingLink}`,
    location: meetingLink,
    url: meetingLink,
    timeZone: "Europe/Madrid",
    organizerEmail: supportEmail,
    attendeeEmail: params.email,
    sequence: params.emailEventCategory === "booking_rescheduled" ? 1 : 0,
  })

  await upsertContactForChat({
    bookingId: params.bookingId,
    sessionToken: params.sessionToken ?? null,
    email: params.email,
    phone: params.phone,
    roi: params.roi ?? null,
  })

  const subject = params.subject || "Tu cita está confirmada"
  const roiForEmail = params.roi
    ? {
        monthlyPatients: params.roi.monthlyPatients ?? undefined,
        averageTicket: params.roi.averageTicket ?? undefined,
        conversionLoss: params.roi.conversionLoss ?? undefined,
        roi: params.roi.roi ?? undefined,
      }
    : null
  const message = params.emailMessage || "Reserva creada desde chat asistido"
  const htmlContent = leadSummaryEmail({
    brandName,
    nombre: name,
    email: params.email,
    telefono: params.phone,
    clinica: "Pendiente de completar",
    mensaje: message,
    supportEmail,
    booking: {
      dateLabel,
      timeLabel: params.time,
      duration: params.duration,
      meetingLink,
    },
    roi: roiForEmail,
  })

  const deliveryTargets = Array.from(
    new Set(
      [params.email, supportEmail, params.operatorEmail].filter(
        (value): value is string => Boolean(value)
      )
    )
  )
  let allDelivered = true
  for (const target of deliveryTargets) {
    const emailResult = await sendBrevoEmail({
      to: [{ email: target, name: target === params.email ? name : brandName }],
      subject,
      htmlContent,
      attachments: [{
        name: params.emailEventCategory === "booking_rescheduled" ? "clinvetia-demo-reagendada.ics" : "clinvetia-cita.ics",
        content: Buffer.from(ics).toString("base64"),
        contentType: "text/calendar",
      }],
      replyTo: { email: supportEmail },
    })

    allDelivered &&= emailResult.ok
    if (!emailResult.ok) {
      console.error("Booking summary email failed", {
        bookingId: params.bookingId,
        target,
        category: params.emailEventCategory || "customer_summary",
        error: emailResult.error,
      })
    }

    await appendBookingEmailEvent({
      bookingId: params.bookingId,
      category: params.emailEventCategory || "customer_summary",
      subject,
      intendedRecipient: params.email ?? null,
      deliveredTo: target,
      status: emailResult.ok ? "sent" : "failed",
      error: emailResult.ok ? null : emailResult.error ?? "Email delivery failed",
      message,
      googleMeetLink: meetingLink,
    })
  }

  return allDelivered
}


export type MokaBookingResult =
  | { ok: false; reason: "roi_required" | "slot_unavailable" }
  | {
      ok: true
      booking: {
        id: string
        accessToken: string
        date: Date
        time: string
        duration: number
      }
      emailDelivered: boolean
      calendarSynced: boolean
    }

/**
 * Crea la cita de demo desde Vetia, de extremo a extremo:
 * ROI obligatorio → hueco libre → reserva confirmada → evento de Google
 * Calendar (si hay credenciales) → contacto → correo de confirmación con
 * .ics a la persona usuaria y a soporte.
 */
export async function createMokaBooking(params: {
  slot: ChatSlot
  email: string
  phone: string
  sessionToken?: string | null
  roi?: RoiData | null
}): Promise<MokaBookingResult> {
  if (!hasCompleteRoi(params.roi)) {
    return { ok: false, reason: "roi_required" }
  }

  const date = new Date(`${params.slot.date}T00:00:00.000Z`)
  const duration = 30
  const conflict = await Booking.findOne({
    date: { $gte: startOfUtcDay(date), $lte: endOfUtcDay(date) },
    time: params.slot.time,
    status: "confirmed",
  }).lean()
  if (conflict) {
    return { ok: false, reason: "slot_unavailable" }
  }

  const demoDateTime = buildBookingDateTime(date, params.slot.time)
  const demoExpiresAt = new Date(demoDateTime)
  demoExpiresAt.setUTCMinutes(demoExpiresAt.getUTCMinutes() + duration)
  const formExpiresAt = new Date()
  formExpiresAt.setMinutes(formExpiresAt.getMinutes() + 10)

  const booking = new Booking({
    date,
    time: params.slot.time,
    duration,
    status: "confirmed",
    sessionToken: params.sessionToken ?? null,
    accessToken: crypto.randomUUID(),
    expiresAt: endOfUtcDay(date),
    formExpiresAt,
    demoExpiresAt,
  })
  booking.googleMeetLink = buildGoogleMeetLink(String(booking._id))
  await booking.save()

  const synced = await syncBookingToGoogleCalendar({
    bookingId: String(booking._id),
    date: booking.date,
    time: booking.time,
    duration: booking.duration,
    attendeeEmail: params.email,
    operatorEmail: booking.operatorEmail ?? null,
  })
  if (synced) {
    await Booking.updateOne(
      { _id: booking._id },
      {
        $set: {
          googleCalendarEventId: synced.eventId,
          googleCalendarHtmlLink: synced.htmlLink,
          ...(synced.googleMeetLink
            ? { googleMeetLink: synced.googleMeetLink }
            : {}),
        },
      },
    )
  }

  const emailDelivered = await sendBookingSummaryEmailFromChat({
    bookingId: String(booking._id),
    date: booking.date,
    time: booking.time,
    duration: booking.duration,
    email: params.email,
    phone: params.phone,
    operatorEmail: booking.operatorEmail ?? null,
    sessionToken: params.sessionToken ?? null,
    roi: params.roi ?? null,
  })

  return {
    ok: true,
    booking: {
      id: String(booking._id),
      accessToken: String(booking.accessToken),
      date: booking.date,
      time: booking.time,
      duration: booking.duration,
    },
    emailDelivered,
    calendarSynced: Boolean(synced),
  }
}
