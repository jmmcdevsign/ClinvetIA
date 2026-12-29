function pad(n: number) {
  return String(n).padStart(2, "0")
}

function toICSDate(date: Date) {
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z"
  )
}

function toICSLocalDate(date: Date) {
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds())
  )
}

function escapeICSText(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n")
}

function foldICSLine(line: string) {
  if (line.length <= 75) return line
  const chunks: string[] = [line.slice(0, 75)]
  let rest = line.slice(75)
  while (rest.length > 74) {
    chunks.push(` ${rest.slice(0, 74)}`)
    rest = rest.slice(74)
  }
  if (rest) chunks.push(` ${rest}`)
  return chunks.join("\r\n")
}

const EUROPE_MADRID_VTIMEZONE = [
  "BEGIN:VTIMEZONE",
  "TZID:Europe/Madrid",
  "X-LIC-LOCATION:Europe/Madrid",
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:+0100",
  "TZOFFSETTO:+0200",
  "TZNAME:CEST",
  "DTSTART:19700329T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:+0200",
  "TZOFFSETTO:+0100",
  "TZNAME:CET",
  "DTSTART:19701025T030000",
  "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
]

export function buildICS(params: {
  uid: string
  start: Date
  end: Date
  summary: string
  description: string
  location: string
  url?: string
  timeZone?: string
  organizerEmail: string
  attendeeEmail: string
  sequence?: number
}) {
  const dtStamp = toICSDate(new Date())
  const dtStart = params.timeZone ? toICSLocalDate(params.start) : toICSDate(params.start)
  const dtEnd = params.timeZone ? toICSLocalDate(params.end) : toICSDate(params.end)
  const uid = params.uid.includes("@") ? params.uid : `${params.uid}@clinvetia.com`

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Clinvetia//Booking//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:REQUEST",
    ...(params.timeZone === "Europe/Madrid" ? EUROPE_MADRID_VTIMEZONE : []),
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    params.timeZone ? `DTSTART;TZID=${params.timeZone}:${dtStart}` : `DTSTART:${dtStart}`,
    params.timeZone ? `DTEND;TZID=${params.timeZone}:${dtEnd}` : `DTEND:${dtEnd}`,
    `SEQUENCE:${params.sequence ?? 0}`,
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    `SUMMARY:${escapeICSText(params.summary)}`,
    `DESCRIPTION:${escapeICSText(params.description)}`,
    `LOCATION:${escapeICSText(params.location)}`,
    ...(params.url ? [`URL:${params.url}`] : []),
    `ORGANIZER:MAILTO:${params.organizerEmail}`,
    `ATTENDEE;ROLE=REQ-PARTICIPANT;RSVP=TRUE:MAILTO:${params.attendeeEmail}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]

  return lines.map(foldICSLine).join("\r\n") + "\r\n"
}
