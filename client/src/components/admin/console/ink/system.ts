/*
  Admin → Server health under Nexora Ink (docs/redesign/06 §F15): the pure
  words and numbers. No '@/' imports (tests/redesign-admin-system.test.js).
*/

export type Tone = 'ok' | 'warn' | 'err' | 'off'
export type ServiceState = 'ok' | 'warn' | 'err' | 'off'

const n = (v: number) => v.toLocaleString('en-IN')

/** "8 min", "3 h 12 min", "2 d 4 h". */
export function uptimeText(sec: number): string {
  const d = Math.floor(sec / 86400)
  const h = Math.floor((sec % 86400) / 3600)
  const m = Math.floor((sec % 3600) / 60)
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${Math.max(0, m)} min`
}

export interface SystemInfo {
  node: string
  platform: string
  env: string
  commit: string | null
  uptimeSec: number
  startedAt: string
  cpus: number
  load: number[]
  memory: { rssMb: number; heapUsedMb: number; heapTotalMb: number; freeMb: number; totalMb: number }
  sessions: number | null
  users: number | null
  online: number | null
}

/** The four facts of the strip (06 F15): label, value, note. */
export function stripFacts(s: SystemInfo, since: (iso: string) => string): { label: string; value: string; note: string }[] {
  const used = s.memory.totalMb - s.memory.freeMb
  const machine = s.memory.totalMb ? Math.round((used / s.memory.totalMb) * 100) : 0
  return [
    { label: 'Up for', value: uptimeText(s.uptimeSec), note: `since ${since(s.startedAt)}` },
    { label: 'Memory', value: `${n(s.memory.rssMb)} MB`, note: `machine ${machine}%` },
    { label: 'Load 1 min', value: String(s.load[0] ?? 0), note: `on ${s.cpus} CPU${s.cpus === 1 ? '' : 's'}` },
    {
      label: 'Sessions',
      value: s.sessions === null ? 'Unknown' : n(s.sessions),
      note: s.online === null ? 'presence off' : `${n(s.online)} online`,
    },
  ]
}

/** A service's dot. */
export const toneOf = (state: ServiceState | null): Tone => (state === 'ok' ? 'ok' : state === 'warn' ? 'warn' : state === 'err' ? 'err' : 'off')

export interface ServiceHour {
  hour: number
  state: ServiceState | null
  ms: number | null
}

/** "23 of 24 hours working", or why there is nothing yet. "Not set up" hours are not failures. */
export function serviceSummary(hours: ServiceHour[]): string {
  const checked = hours.filter((h) => h.state !== null)
  if (!checked.length) return 'No hourly checks yet'
  const ok = checked.filter((h) => h.state === 'ok' || h.state === 'off').length
  return `${ok} of ${checked.length} ${checked.length === 1 ? 'hour' : 'hours'} working`
}

/** One tracker bar's words. */
export function serviceHourLabel(h: ServiceHour, fmtHour: (t: number) => string): string {
  const at = fmtHour(h.hour)
  const word = { ok: 'working', warn: 'needs attention', err: 'failing', off: 'not set up' } as const
  return h.state === null ? `${at}: not checked` : `${at}: ${word[h.state]}${h.ms != null && h.state !== 'off' ? `, ${h.ms} ms` : ''}`
}

/** "12 ms", "1.4 s", or "" when there is no time. */
export function latency(ms: number | null): string {
  if (ms == null || !Number.isFinite(ms)) return ''
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`
}

/** A budget meter's state: over at 80% (the free plan's line), near from the server's warnAt. */
export function budgetState(share: number, warnAt: number): 'ok' | 'near' | 'over' {
  return share >= 0.8 ? 'over' : share >= warnAt ? 'near' : 'ok'
}

/** Compact counts: 12.4M, 830K, 950. */
export function compact(v: number): string {
  if (v >= 1e9) return `${(v / 1e9).toFixed(1).replace(/\.0$/, '')}B`
  if (v >= 1e6) return `${(v / 1e6).toFixed(1).replace(/\.0$/, '')}M`
  if (v >= 1e3) return `${(v / 1e3).toFixed(1).replace(/\.0$/, '')}K`
  return String(Math.round(v))
}

export type Metric = 'INP' | 'LCP' | 'CLS'
export interface Measure {
  p75: number | null
  n: number
  rating: 'good' | 'needs-improvement' | 'poor' | null
}

/** A web vital as people read it: INP and LCP in ms or s, CLS as a plain number. */
export function vitalText(metric: Metric, m: Measure): string {
  if (m.p75 == null || !m.n) return '–'
  if (metric === 'CLS') return m.p75.toFixed(2)
  return m.p75 >= 1000 ? `${(m.p75 / 1000).toFixed(1)} s` : `${Math.round(m.p75)} ms`
}

/** Google's three words for a rating; the dot tone matches. */
export function ratingWord(m: Measure): { tone: Tone; word: string } {
  if (m.rating === 'good') return { tone: 'ok', word: 'Good' }
  if (m.rating === 'needs-improvement') return { tone: 'warn', word: 'Needs work' }
  if (m.rating === 'poor') return { tone: 'err', word: 'Poor' }
  return { tone: 'off', word: 'No data' }
}

/** The phrase to type before signing everyone out (06 F15), and the server's own phrase. */
export const SIGNOUT_TYPED = 'sign out everyone'
export const SIGNOUT_SERVER = 'SIGN OUT EVERYONE'
