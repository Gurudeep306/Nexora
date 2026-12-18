/*
  The words and numbers behind Admin → Live under Nexora Ink (06 §F11).
  Pure helpers with no app imports, so node tests read them directly
  (tests/redesign-admin-live.test.js).
*/

export type Kind = 'mesh' | 'cf' | 'sfu'
export type Provider = 'auto' | 'direct' | 'cloudflare' | 'livekit'
export type Test = { ok: boolean; at: number; ms: number; error?: string | null } | null
export type Tone = 'ok' | 'warn' | 'err' | 'off'
export type Room = { code: string; title: string; host: string; mode: string; call: boolean; transport: Kind; devices: number; people: number; startedAt: number }

export const LIVE_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'connections', label: 'Connections' },
  { id: 'rules', label: 'Rules' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'test', label: 'Test' },
] as const
export type LiveTab = (typeof LIVE_TABS)[number]['id']

export function tabFrom(v: string | null): LiveTab {
  return LIVE_TABS.some((t) => t.id === v) ? (v as LiveTab) : 'overview'
}

export const KIND_NAME: Record<Kind, string> = { cf: 'Cloudflare', sfu: 'LiveKit', mesh: 'Direct' }
const PROVIDER_KIND: Record<Exclude<Provider, 'auto'>, Kind> = { cloudflare: 'cf', livekit: 'sfu', direct: 'mesh' }

/** The services new rooms try, in order. Direct is always the last resort. */
export function order(provider: Provider): Kind[] {
  if (provider === 'auto') return ['cf', 'sfu', 'mesh']
  const k = PROVIDER_KIND[provider]
  return k === 'mesh' ? ['mesh'] : [k, 'mesh']
}

/** "1st", "2nd", "3rd", or "Not used" for a service outside the order. */
export function place(provider: Provider, k: Kind): string {
  const i = order(provider).indexOf(k)
  return i < 0 ? 'Not used' : ['1st', '2nd', '3rd'][i]
}

export function orderLine(provider: Provider): string {
  return order(provider)
    .map((k) => KIND_NAME[k])
    .join(', then ')
}

/** A connection's state in a dot and a few words. */
export function connStatus(c: { test: Test; fromEnv?: boolean } | null): { tone: Tone; text: string } {
  if (!c) return { tone: 'off', text: 'Not set up' }
  if (c.fromEnv && !c.test) return { tone: 'ok', text: 'Set on the server' }
  if (!c.test) return { tone: 'warn', text: 'Not tested' }
  return c.test.ok ? { tone: 'ok', text: 'Working' } : { tone: 'err', text: 'Not working' }
}

/** The one note at the top of Overview, or null when nothing needs saying. */
export function overviewNote(d: { cloudflare: unknown; livekit: unknown; overLimit: boolean; lkOver: boolean; active: Kind; limits: { direct: { devices: number } } }): { text: string; setup: boolean } | null {
  const n = d.limits.direct.devices
  if (!d.cloudflare && !d.livekit) return { text: `New rooms use Direct (Cloudflare and LiveKit aren\u2019t set up). Direct holds ${n} devices a room.`, setup: true }
  const over = [d.overLimit && 'Cloudflare', d.lkOver && 'LiveKit'].filter(Boolean) as string[]
  if (over.length) return { text: `${over.join(' and ')} ${over.length > 1 ? 'have' : 'has'} reached this month\u2019s limit, so new rooms use ${KIND_NAME[d.active]}.`, setup: false }
  return null
}

export function pct(value: number, max: number): number {
  if (!(max > 0)) return 0
  return Math.max(0, Math.min(100, Math.round((value / max) * 100)))
}

export function gbText(bytes: number): string {
  const g = bytes / 1e9
  return g < 10 ? g.toFixed(2) : Math.round(g).toLocaleString('en-IN')
}

export function minsText(m: number): string {
  return Math.round(m).toLocaleString('en-IN')
}

/** "12 people on 14 devices". */
export function peopleLine(r: Pick<Room, 'people' | 'devices'>): string {
  return `${r.people} ${r.people === 1 ? 'person' : 'people'} on ${r.devices} ${r.devices === 1 ? 'device' : 'devices'}`
}

export function roomKind(r: Pick<Room, 'call' | 'mode'>): string {
  if (r.call) return 'Call'
  return r.mode === 'voice' ? 'Voice room' : 'Video room'
}

/** Month by month, oldest first, at most the last 12 months. */
export function months(usage: { month: string; bytes: number }[], minutes: { month: string; kind: Kind; minutes: number }[]) {
  const list = [...new Set([...usage.map((h) => h.month), ...minutes.map((h) => h.month)])].sort().slice(-12)
  const min = (m: string, k: Kind) => minutes.filter((h) => h.month === m && h.kind === k).reduce((n, h) => n + h.minutes, 0)
  return list.map((m) => ({
    month: m,
    gb: Math.round(((usage.find((h) => h.month === m)?.bytes ?? 0) / 1e9) * 100) / 100,
    cf: min(m, 'cf'),
    sfu: min(m, 'sfu'),
    mesh: min(m, 'mesh'),
  }))
}

/** "Dec 26" from "2026-12". */
export function monthLabel(m: string): string {
  const [y, mo] = m.split('-').map(Number)
  if (!y || !mo) return m
  return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][mo - 1]} ${String(y).slice(-2)}`
}

/** A limit as words: 0 means none. */
export function limitText(n: number, unit: string, then: string): string {
  return n > 0 ? `${n.toLocaleString('en-IN')} ${unit}, then ${then}` : 'None'
}

/** A whole number inside [min, max], or null when the text isn't one. */
export function wholeIn(text: string, min: number, max: number): number | null {
  if (!/^\d+$/.test(text.trim())) return null
  const n = Number(text.trim())
  return n >= min && n <= max ? n : null
}

/** Keys the save button may send: an empty secret keeps the saved one. */
export function canSaveCf(f: { appId: string; secret: string }, saved: boolean): boolean {
  return !!f.appId.trim() && (!!f.secret.trim() || saved)
}
export function canSaveLk(f: { url: string; key: string; secret: string }, saved: boolean): boolean {
  return /^wss?:\/\/\S+$/.test(f.url.trim()) && !!f.key.trim() && (!!f.secret.trim() || saved)
}
