/*
  Rules for Admin → Voice recognition under Nexora Ink (docs/redesign/06
  §F14). No imports, so the server tests can load this file directly.
*/
export type Limits = Partial<Record<'perMinute' | 'perDay' | 'perHourSeconds' | 'perDaySeconds' | 'perMonthSeconds' | 'creditSeconds', number>>
export type Use = { requests: number; seconds: number }
export type ExtraKey = { id: string; owner: string; hasKey?: boolean; cooling?: string | null; usage?: { day: Use; month: Use; ever: Use } | null; newKey?: string; consent?: boolean }
export type SttProvider = {
  id: string
  kind: string
  label: string
  enabled: boolean
  model: string
  region: string
  url: string
  limits: Limits
  hasKey: boolean
  keyFromAi?: boolean
  cooling: string | null
  usage: { minute: Use; hour: Use; day: Use; month: Use; ever: Use } | null
  stats?: { answers: number; failures: number; avgMs: number | null; confidence: number | null } | null
  score?: number
  newKey?: string
  removeKey?: boolean
  extraKeys?: ExtraKey[]
}
export type SttKind = { label: string; why: string; models: string[]; defaultModel: string; limits: Limits; needsRegion: boolean; needsUrl: boolean; signup: string | null }

export const LIMIT_FIELDS: { k: keyof Limits; label: string; minutes: boolean }[] = [
  { k: 'perMinute', label: 'Requests a minute', minutes: false },
  { k: 'perDay', label: 'Requests a day', minutes: false },
  { k: 'perHourSeconds', label: 'Minutes of audio an hour', minutes: true },
  { k: 'perDaySeconds', label: 'Minutes of audio a day', minutes: true },
  { k: 'perMonthSeconds', label: 'Minutes of audio a month', minutes: true },
  { k: 'creditSeconds', label: 'One-time free credit, in minutes', minutes: true },
]

/** Seconds as minutes: one decimal under ten, whole minutes above. */
export function mins(s: number): string {
  return s / 60 < 10 ? (s / 60).toFixed(1) : Math.round(s / 60).toLocaleString('en-US')
}

/** The tightest free allowance and how much of it is used, for the meter. */
export function tightest(p: Pick<SttProvider, 'usage' | 'limits'>): { used: number; max: number; what: string } | null {
  const u = p.usage
  if (!u) return null
  const opts: { used: number; max: number; what: string }[] = []
  if (p.limits.perDaySeconds) opts.push({ used: u.day.seconds, max: p.limits.perDaySeconds, what: 'today' })
  if (p.limits.perMonthSeconds) opts.push({ used: u.month.seconds, max: p.limits.perMonthSeconds, what: 'this month' })
  if (p.limits.creditSeconds) opts.push({ used: u.ever.seconds, max: p.limits.creditSeconds, what: 'of the free credit' })
  return opts.sort((a, b) => b.used / b.max - a.used / a.max)[0] ?? null
}

/** A service's state in words, with a tone for its dot. */
export function sttStatus(p: SttProvider): { tone: 'ok' | 'warn' | 'off'; label: string } {
  if (!p.enabled) return { tone: 'off', label: 'Off' }
  if (!p.hasKey && !(p.extraKeys ?? []).some((k) => k.hasKey) && p.kind !== 'openai_compatible') return { tone: 'warn', label: 'No key' }
  if (p.cooling) return { tone: 'warn', label: `Resting: ${p.cooling}` }
  const t = tightest(p)
  if (t && t.used >= t.max * 0.85) return { tone: 'warn', label: `Free limit reached ${t.what}` }
  return { tone: 'ok', label: 'Ready' }
}

/** One line of results: answers, failures, confidence and speed. Empty when none yet. */
export function resultsLine(p: SttProvider, auto: boolean): string {
  const s = p.stats
  if (!s || (s.answers === 0 && s.failures === 0)) return ''
  const parts = [`${s.answers} ${s.answers === 1 ? 'answer' : 'answers'}`, `${s.failures} ${s.failures === 1 ? 'failure' : 'failures'}`]
  if (s.confidence !== null) parts.push(`${Math.round(s.confidence * 100)}% sure`)
  if (s.avgMs !== null) parts.push(`${(s.avgMs / 1000).toFixed(2)} s`)
  if (auto && p.score !== undefined) parts.push(`score ${p.score}`)
  return parts.join(' · ')
}

/** The rows in the order the site will use: the real order when automatic, else the saved one. */
export function inOrder<T extends { id: string }>(list: T[], effective: string[], auto: boolean): T[] {
  if (!auto) return list
  const rank = (p: T) => {
    const r = effective.indexOf(p.id)
    return r < 0 ? 999 + list.indexOf(p) : r
  }
  return [...list].sort((a, b) => rank(a) - rank(b))
}

/** A new, unsaved service of a kind, with an id no other row has. */
export function newService(kind: string, k: SttKind, list: { id: string }[]): SttProvider {
  let id = kind
  for (let n = 2; list.some((p) => p.id === id); n++) id = `${kind}-${n}`
  return { id, kind, label: k.label, enabled: true, model: k.defaultModel, region: k.needsRegion ? 'centralindia' : '', url: '', limits: { ...k.limits }, hasKey: false, cooling: null, usage: null }
}

/** The kinds that can still be added: one entry per service, except Whisper-compatible servers. */
export function addableKinds(kinds: Record<string, { label: string }>, list: { kind: string }[]): { id: string; label: string }[] {
  return Object.entries(kinds)
    .filter(([id]) => id === 'openai_compatible' || !list.some((p) => p.kind === id))
    .map(([id, k]) => ({ id, label: k.label }))
}

/** Why another person's key can't be added yet, or null when it can. */
export function extraKeyProblem(owner: string, key: string, consent: boolean, keys: { owner: string }[]): string | null {
  const o = owner.trim()
  if (!o) return 'Write whose account it is.'
  if (keys.some((k) => k.owner.trim().toLowerCase() === o.toLowerCase())) return `${o} already has a key here. Each key must be from a different person.`
  if (!key.trim()) return 'Paste their key.'
  if (!consent) return 'Confirm it is their own account and they agreed.'
  return null
}

/** Move one row up or down; out of range leaves the list as it was. */
export function moved<T>(list: T[], i: number, d: -1 | 1): T[] {
  const j = i + d
  if (i < 0 || j < 0 || j >= list.length) return list
  const next = [...list]
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}

/** A limit field's value as typed (minutes for audio), and back to what the server stores. */
export function limitShown(limits: Limits, f: { k: keyof Limits; minutes: boolean }): string {
  const v = limits[f.k]
  return v === undefined ? '' : String(f.minutes ? Math.round(v / 60) : v)
}
export function limitsFrom(values: Partial<Record<keyof Limits, string>>): Limits {
  const out: Limits = {}
  for (const f of LIMIT_FIELDS) {
    const v = (values[f.k] ?? '').trim()
    const n = Number(v)
    if (v && Number.isFinite(n) && n >= 0) out[f.k] = f.minutes ? n * 60 : n
  }
  return out
}
