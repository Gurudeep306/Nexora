/*
  An iCalendar file (RFC 5545) made on the device, no server and no
  dependency: the subject plan's "Export to calendar" (docs/redesign/03 §D4).
  All-day events (VALUE=DATE), so Google Calendar and Apple Calendar put
  each on its own day whatever the time zone. Lines are CRLF and folded at
  75 octets; text is escaped (\\ ; , and newlines).
*/

export interface IcsEvent {
  /** ISO day, "2026-12-16". */
  date: string
  title: string
  description?: string
  /** Stable part of the UID (the same plan exported twice updates, not duplicates). */
  id: string
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** Fold a content line at 75 octets (RFC 5545 §3.1), never inside a UTF-8 character. */
export function foldLine(line: string): string {
  const enc = new TextEncoder()
  if (enc.encode(line).length <= 75) return line
  const out: string[] = []
  let cur = ''
  let size = 0
  const limit = () => (out.length ? 74 : 75) // continuation lines start with a space
  for (const ch of line) {
    const n = enc.encode(ch).length
    if (size + n > limit()) {
      out.push(cur)
      cur = ''
      size = 0
    }
    cur += ch
    size += n
  }
  out.push(cur)
  return out.join('\r\n ')
}

const day = (iso: string) => iso.replace(/-/g, '')
function nextDay(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}

/** The whole file. `stamp` is when it was made (DTSTAMP), as a Date. */
export function icsCalendar(name: string, events: readonly IcsEvent[], stamp: Date): string {
  const ts = stamp.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NexoraGuru//Study plan//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${esc(name)}`]
  for (const e of events) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${esc(e.id)}@nexoraguru.in`,
      `DTSTAMP:${ts}`,
      `DTSTART;VALUE=DATE:${day(e.date)}`,
      `DTEND;VALUE=DATE:${day(nextDay(e.date))}`,
      `SUMMARY:${esc(e.title)}`,
      ...(e.description ? [`DESCRIPTION:${esc(e.description)}`] : []),
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  return lines.map(foldLine).join('\r\n') + '\r\n'
}

/** Download the file in the browser. */
export function downloadIcs(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
