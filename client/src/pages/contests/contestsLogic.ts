/*
  Nexora Ink: Contests list (docs/redesign/04-practice-gate.md §2.5.1).
  Pure helpers, tested in tests/ink-contests.test.js: which tab a contest is
  in (by the clock, not the cached phase), times and lengths in words, the
  day groups in the member's own time zone, and the join code.
*/

export interface JudgeContest {
  platform: string
  name: string
  url?: string
  startTime?: number | null
  durationSeconds?: number | null
  phase?: string
}

export type Bucket = 'live' | 'upcoming' | 'past'
export type Tab = Bucket | 'yours'
export const TABS: readonly Tab[] = ['live', 'upcoming', 'past', 'yours']
export const TAB_LABEL: Record<Tab, string> = { live: 'Live', upcoming: 'Upcoming', past: 'Past', yours: 'Yours' }

const PLATFORM: Record<string, string> = { codeforces: 'Codeforces', codechef: 'CodeChef', atcoder: 'AtCoder', leetcode: 'LeetCode' }
export const platformLabel = (p: string) => PLATFORM[String(p).toLowerCase()] ?? p

/** The same key the server stores a reminder under (src/routes/contest-reminders.js). */
export function contestKey(platform: string, startTime: number | null | undefined): string | null {
  const p = String(platform || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 24)
  const t = Math.round(Number(startTime))
  return p && Number.isFinite(t) && t > 0 ? `${p}-${t}` : null
}

export function endOf(c: JudgeContest): number | null {
  return c.startTime != null ? c.startTime + (c.durationSeconds ?? 0) * 1000 : null
}

/** Live, upcoming or past by the clock; the feed's phase only when there is no start time. */
export function bucketAt(c: JudgeContest, now: number): Bucket {
  const end = endOf(c)
  if (c.startTime == null || end == null) {
    const p = String(c.phase || '').toUpperCase()
    return p === 'RUNNING' || p === 'CODING' ? 'live' : p === 'BEFORE' || p === 'PENDING' ? 'upcoming' : 'past'
  }
  if (now < c.startTime) return 'upcoming'
  if (now < end) return 'live'
  return 'past'
}

/** A length in words: "2 h 30 m", "45 m", "10 d" (never "336h"). */
export function durationWords(secs: number | null | undefined): string {
  if (!secs || secs <= 0) return ''
  const mins = Math.round(secs / 60)
  const d = Math.floor(mins / 1440)
  const h = Math.floor((mins % 1440) / 60)
  const m = mins % 60
  if (d) return h ? `${d} d ${h} h` : `${d} d`
  if (h) return m ? `${h} h ${m} m` : `${h} h`
  return `${m} m`
}

/** How far away, in words: "5 days", "1 day", "3 h 12 m", "12 m", "under a minute". */
export function spanWords(ms: number): string {
  const mins = Math.floor(Math.max(0, ms) / 60_000)
  if (mins >= 1440) {
    const d = Math.floor(mins / 1440)
    return `${d} day${d === 1 ? '' : 's'}`
  }
  const h = Math.floor(mins / 60)
  const m = mins % 60
  if (h) return m ? `${h} h ${m} m` : `${h} h`
  return m ? `${m} m` : 'under a minute'
}

/** The row's time line: "Starts in 5 days", "Live · ends in 1 h 14 m", "Ended". */
export function whenLine(c: JudgeContest, now: number): string {
  const b = bucketAt(c, now)
  if (b === 'upcoming') return c.startTime != null ? `Starts in ${spanWords(c.startTime - now)}` : 'Upcoming'
  if (b === 'live') {
    const end = endOf(c)
    return end != null ? `Live · ends in ${spanWords(end - now)}` : 'Live'
  }
  return 'Ended'
}

const fmt = (tz: string | undefined, o: Intl.DateTimeFormatOptions) => {
  try {
    return new Intl.DateTimeFormat('en-IN', { ...o, timeZone: tz })
  } catch {
    return new Intl.DateTimeFormat('en-IN', o)
  }
}
const lowerMeridiem = (s: string) => s.replace(/\b(AM|PM)\b/g, (x) => x.toLowerCase()).replace(/\u202f/g, ' ')

/** "5:30 pm" in the member's zone. */
export function clockTime(ms: number, tz?: string): string {
  return lowerMeridiem(fmt(tz, { hour: 'numeric', minute: '2-digit', hour12: true }).format(ms))
}

/** The tooltip: "Sun 22 Dec, 5:30 pm IST". */
export function absoluteTime(ms: number, tz?: string): string {
  const parts = fmt(tz, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZoneName: 'short' }).formatToParts(ms)
  const v = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const zone = v('timeZoneName')
  return `${v('weekday')} ${v('day')} ${v('month')}, ${clockTime(ms, tz)}${zone ? ` ${zone}` : ''}`
}

function dayParts(ms: number, tz?: string) {
  const parts = fmt(tz, { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' }).formatToParts(ms)
  const v = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return { key: `${v('year')}-${v('month')}-${v('day')}`, day: Number(v('day')), weekday: v('weekday') }
}

/** The calendar day in the member's zone, "2026-12-22". */
export const dayKey = (ms: number, tz?: string) => dayParts(ms, tz).key

/** The date block of a row: day number and weekday ("22", "Sun"). */
export function dateBlock(ms: number, tz?: string): { day: number; weekday: string } {
  const p = dayParts(ms, tz)
  return { day: p.day, weekday: p.weekday }
}

/** "Tue 22 Dec" (no comma, whatever the browser's locale data). */
export function dayLabel(ms: number, tz?: string): string {
  const parts = fmt(tz, { weekday: 'short', day: 'numeric', month: 'short' }).formatToParts(ms)
  const v = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return `${v('weekday')} ${v('day')} ${v('month')}`
}

export interface DayGroup<T> {
  key: string
  label: string
  items: T[]
}

/**
 * Contests grouped by the day they start in the member's zone, labelled
 * "Today", "Tomorrow", "Yesterday" or "Sun 22 Dec". Upcoming and live run
 * soonest first; past runs newest first. A contest with no start time goes
 * last, under "Date not announced".
 */
export function groupByDay<T extends JudgeContest>(list: T[], now: number, tz?: string, newestFirst = false): DayGroup<T>[] {
  const today = dayParts(now, tz).key
  const tomorrow = dayParts(now + 86_400_000, tz).key
  const yesterday = dayParts(now - 86_400_000, tz).key
  const sorted = [...list].sort((a, b) => {
    const x = a.startTime ?? Infinity
    const y = b.startTime ?? Infinity
    if (x === y) return 0
    if (x === Infinity) return 1
    if (y === Infinity) return -1
    return newestFirst ? y - x : x - y
  })
  const groups: DayGroup<T>[] = []
  for (const c of sorted) {
    const key = c.startTime != null ? dayParts(c.startTime, tz).key : 'none'
    let g = groups[groups.length - 1]
    if (!g || g.key !== key) {
      const label =
        key === 'none'
          ? 'Date not announced'
          : key === today
            ? 'Today'
            : key === tomorrow
              ? 'Tomorrow'
              : key === yesterday
                ? 'Yesterday'
                : dayLabel(c.startTime as number, tz)
      g = { key, label, items: [] }
      groups.push(g)
    }
    g.items.push(c)
  }
  return groups
}

/** How many contests each tab holds right now. */
export function tabCounts(list: JudgeContest[], now: number, yours: number): Record<Tab, number> {
  const n: Record<Tab, number> = { live: 0, upcoming: 0, past: 0, yours }
  for (const c of list) n[bucketAt(c, now)]++
  return n
}

/** The tab from the address; the default is Live when something is live, else Upcoming. Live is absent when nothing is live. */
export function pickTab(param: string | null, counts: Record<Tab, number>): Tab {
  const t = TABS.find((x) => x === param)
  if (t && !(t === 'live' && counts.live === 0)) return t
  return counts.live > 0 ? 'live' : 'upcoming'
}

/** "Couldn't reach CodeChef, showing the others" (one line, names joined). */
export function failedLine(failed: string[] | undefined): string | null {
  if (!failed?.length) return null
  const names = failed.length === 1 ? failed[0] : `${failed.slice(0, -1).join(', ')} and ${failed[failed.length - 1]}`
  return `Couldn't reach ${names}, showing the others.`
}

/**
 * A join code as typed or pasted: "nx-7k2qpa", "NX 7K2 QPA", "7K2QPA" all
 * become "NX-7K2QPA". Anything else is null.
 */
export function normalizeCode(input: string): string | null {
  const s = String(input || '').toUpperCase().replace(/[\s-]+/g, '')
  const body = s.startsWith('NX') && s.length === 8 ? s.slice(2) : s
  return /^[A-Z2-9]{6}$/.test(body) ? `NX-${body}` : null
}

/** A scanned QR holds the contest link (…/contests/c/NX-7K2QPA) or the code itself. */
export function codeFromScan(text: string): string | null {
  const m = /\/contests\/c\/([^/?#\s]+)/.exec(text)
  let raw = m ? m[1] : text
  try {
    raw = decodeURIComponent(raw)
  } catch {
    /* keep it as it is */
  }
  return normalizeCode(raw)
}
