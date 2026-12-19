/*
  Contest builder under Nexora Ink (docs/redesign/04-practice-gate.md §2.5.2):
  the pure parts, tested by tests/ink-contest-builder.test.js. Sections, which
  section each publish requirement belongs to, h:mm durations, the start time
  in words, the save line and the list moves.
*/

export const SECTIONS = ['questions', 'timing', 'scoring', 'join', 'publish'] as const
export type Section = (typeof SECTIONS)[number]

export const SECTION_LABEL: Record<Section, string> = {
  questions: 'Questions',
  timing: 'Timing',
  scoring: 'Scoring',
  join: 'Who can join',
  publish: 'Publish',
}

export function pickSection(raw: string | null): Section {
  return (SECTIONS as readonly string[]).includes(raw ?? '') ? (raw as Section) : 'questions'
}

/** Which section fixes one of the server's "still needed" lines (src/routes/hosted-contests.js publishProblems). */
export function sectionOf(missing: string): Section {
  if (/title/.test(missing)) return 'publish'
  if (/window|closes|start/.test(missing)) return 'timing'
  if (/password/.test(missing)) return 'join'
  return 'questions'
}

export type SectionState = { state: 'ok' | 'bad' | 'none'; why: string }

/** The outline's marks: what still needs doing, per section. */
export function sectionChecks(missing: string[] | null, itemCount: number, published: boolean): Record<Section, SectionState> {
  const out = Object.fromEntries(SECTIONS.map((s) => [s, { state: 'ok', why: '' }])) as Record<Section, SectionState>
  for (const m of missing ?? []) {
    const s = sectionOf(m)
    if (out[s].state !== 'bad') out[s] = { state: 'bad', why: `Needs ${m}` }
  }
  if (!itemCount) out.questions = { state: 'bad', why: 'Add at least one question' }
  if (out.publish.state === 'ok' && !published) out.publish = { state: 'none', why: 'Not published yet' }
  return out
}

/** Why Publish is off, for its tooltip; null when it may go ahead. */
export function publishBlocker(missing: string[] | null, itemCount: number): string | null {
  if (!itemCount) return 'Add at least one question'
  if (missing == null) return 'Checking…'
  if (missing.length) return `Still needed: ${missing.join(', ')}`
  return null
}

/** 150 → "2:30"; 45 → "0:45". */
export function hmm(mins: number): string {
  const m = Math.max(0, Math.round(mins))
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
}

/** "2:30" → 150, "0:45" → 45, "90" → 90 minutes; null when it isn't a time. */
export function parseHmm(text: string): number | null {
  const t = text.trim()
  let m: RegExpMatchArray | null
  if ((m = t.match(/^(\d{1,3}):([0-5]\d)$/))) return Number(m[1]) * 60 + Number(m[2])
  if ((m = t.match(/^(\d{1,5})$/))) return Number(m[1])
  return null
}

/** The duration field's error, or null. Matches the server's 5 minutes to 7 days. */
export function durationError(text: string): string | null {
  const m = parseHmm(text)
  if (m == null) return 'Write it as h:mm, like 2:30'
  if (m < 5) return 'At least 5 minutes'
  if (m > 7 * 24 * 60) return 'At most 7 days'
  return null
}

/** "Sun 22 Dec 2026, 5:30 pm" in the member's own time zone. */
export function startWords(iso: string | null | undefined, timeZone?: string): string {
  const t = iso ? Date.parse(iso) : NaN
  if (!Number.isFinite(t)) return ''
  const parts = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone }).formatToParts(new Date(t))
  const p = (k: string) => parts.find((x) => x.type === k)?.value ?? ''
  return `${p('weekday')} ${p('day')} ${p('month')} ${p('year')}, ${p('hour')}:${p('minute')} ${p('dayPeriod').toLowerCase()}`
}

/** "2026-12-06T10:00" in local time, for <input type="datetime-local">. */
export function toLocal(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}
export const fromLocal = (v: string): string | null => (v && !Number.isNaN(new Date(v).getTime()) ? new Date(v).toISOString() : null)

/** "Saved just now", "Saved 3 s ago", "Saved 2 min ago". */
export function savedText(at: number | null, now: number): string {
  if (at == null) return ''
  const s = Math.max(0, Math.round((now - at) / 1000))
  if (s < 2) return 'Saved just now'
  if (s < 60) return `Saved ${s} s ago`
  return `Saved ${Math.floor(s / 60)} min ago`
}

/** Move one entry; out-of-range moves return the same list. */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list
  const next = [...list]
  const [x] = next.splice(from, 1)
  next.splice(to, 0, x)
  return next
}

/** What a screen reader hears after a move: "Two Sum moved to 3 of 5". */
export function moveLine(title: string, to: number, count: number): string {
  return `${title} moved to ${to + 1} of ${count}`
}

/** The freeze field's hint, or an error when it is longer than the contest. */
export function freezeLine(freezeMins: number, durationMins: number): { hint: string; error: string | null } {
  if (!freezeMins) return { hint: 'Off: everyone sees every result as it comes.', error: null }
  if (freezeMins >= durationMins) return { hint: '', error: 'Shorter than the contest, please' }
  return { hint: `From minute ${durationMins - freezeMins}, others' results show “?” until the end.`, error: null }
}

/** The Publish confirmation's lines. */
export function publishLines(c: { startTime: string; code: string; settings: { mode: 'fixed' | 'window'; endTime: string | null } }, timeZone?: string): string {
  const when = c.settings.mode === 'window' ? `Opens ${startWords(c.startTime, timeZone)}` : `Starts ${startWords(c.startTime, timeZone)}`
  return `${when}. People join with the code ${c.code}. The questions stay hidden until it starts.`
}
