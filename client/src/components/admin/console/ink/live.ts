/*
  Admin → Live under Nexora Ink (docs/redesign/06 §F11): the pure parts.
  What new rooms use and why, the three services side by side, a service's
  status in words, the months, and the rooms open now. No React, no network:
  tests/redesign-admin-live.test.js.
*/

export type Kind = 'mesh' | 'cf' | 'sfu'
export type Provider = 'auto' | 'direct' | 'cloudflare' | 'livekit'
export type Test = { ok: boolean; at: number; ms: number; error?: string | null } | null
export interface LiveRoom {
  code: string
  title: string
  host: string
  mode: string
  call: boolean
  transport: Kind
  devices: number
  people: number
  startedAt: number
}
export interface LiveState {
  provider: Provider
  active: Kind
  overLimit: boolean
  lkOver: boolean
  cloudflare: { appId: string; last4: string; test: Test } | null
  livekit: { url: string; key: string; last4: string; test: Test; fromEnv?: boolean } | null
  maxPeople: number
  monthlyGb: number
  livekitMinutes: number
  simulcast: boolean
  recording: boolean
  calls: boolean
  tablets: boolean
  usage: { month: string; bytes: number; history: { month: string; bytes: number }[] }
  minutes: Record<Kind, number>
  minutesHistory: { month: string; kind: Kind; minutes: number }[]
  limits: {
    cloudflare: { freeGb: number; pricePerGb: number; note: string }
    livekit: { freeMinutes: number; concurrent: number; note: string }
    direct: { devices: number; note: string }
  }
  live: LiveRoom[]
}

export const KIND_NAME: Record<Kind, string> = { cf: 'Cloudflare', sfu: 'LiveKit', mesh: 'Direct' }
export const TABS = ['overview', 'connections', 'rules', 'rooms', 'test'] as const
export type LiveTab = (typeof TABS)[number]
export const TAB_NAME: Record<LiveTab, string> = { overview: 'Overview', connections: 'Connections', rules: 'Rules', rooms: 'Rooms', test: 'Test' }
export function tabFrom(v: string | null): LiveTab {
  return (TABS as readonly string[]).includes(v ?? '') ? (v as LiveTab) : 'overview'
}

const nf = new Intl.NumberFormat('en-IN')
export const num = (n: number) => nf.format(Math.round(n))
/** GB with two decimals under 10 (small months), whole above. */
export function gb(bytes: number): string {
  const g = bytes / 1e9
  return g < 10 ? g.toFixed(2) : num(g)
}

/** The order new rooms try the services in, as the Rules choice sets it. */
export function serviceOrder(p: Provider): Kind[] {
  if (p === 'cloudflare') return ['cf', 'mesh']
  if (p === 'livekit') return ['sfu', 'mesh']
  if (p === 'direct') return ['mesh']
  return ['cf', 'sfu', 'mesh']
}
const ORDINAL = ['1st', '2nd', '3rd']
/** "1st", "2nd" … for a service in the order, or "Not used". */
export function placeOf(p: Provider, k: Kind): string {
  const i = serviceOrder(p).indexOf(k)
  return i < 0 ? 'Not used' : ORDINAL[i]
}

/** A service's state in words, with a tone for its dot. */
export function statusOf(conn: { test: Test; fromEnv?: boolean } | null): { tone: 'ok' | 'err' | 'off'; label: string } {
  if (!conn) return { tone: 'off', label: 'Not set up' }
  if (conn.fromEnv) return { tone: 'ok', label: 'Set on the server' }
  if (!conn.test) return { tone: 'off', label: 'Not checked yet' }
  return conn.test.ok ? { tone: 'ok', label: 'Working' } : { tone: 'err', label: 'Not working' }
}

/**
  The line at the top of Overview: which service new rooms use now, and why
  when it is a fallback (06 F11: "New rooms use Direct (Cloudflare and LiveKit
  aren't set up). Direct holds 5 devices a room.").
*/
export function nowLine(d: Pick<LiveState, 'active' | 'provider' | 'cloudflare' | 'livekit' | 'overLimit' | 'lkOver' | 'limits' | 'maxPeople'>): { text: string; setUp: boolean } {
  const why: string[] = []
  if (d.active === 'mesh' && d.provider !== 'direct') {
    const unset = [!d.cloudflare && 'Cloudflare', !d.livekit && 'LiveKit'].filter(Boolean) as string[]
    if (unset.length) why.push(`${unset.join(' and ')} ${unset.length > 1 ? "aren't" : "isn't"} set up`)
    if (d.overLimit) why.push("Cloudflare's monthly limit is reached")
    if (d.lkOver) why.push("LiveKit's monthly limit is reached")
  } else if (d.active === 'sfu' && d.provider === 'auto' && d.overLimit) why.push("Cloudflare's monthly limit is reached")
  const size = d.active === 'mesh' ? `Direct holds ${d.limits.direct.devices} devices a room.` : `A room holds ${d.maxPeople} devices.`
  return {
    text: `New rooms use ${KIND_NAME[d.active]}${why.length ? ` (${why.join('; ')})` : ''}. ${size}`,
    // Offer setting up Cloudflare when it is missing and the order would use it.
    setUp: !d.cloudflare && serviceOrder(d.provider).includes('cf'),
  }
}

/** One row a month, newest first, at most twelve. */
export function monthRows(d: Pick<LiveState, 'usage' | 'minutesHistory'>): { month: string; gb: number; cf: number; sfu: number; mesh: number }[] {
  const months = [...new Set([...d.usage.history.map((h) => h.month), ...d.minutesHistory.map((h) => h.month)])].sort().reverse().slice(0, 12)
  const min = (m: string, k: Kind) => d.minutesHistory.find((h) => h.month === m && h.kind === k)?.minutes ?? 0
  return months.map((m) => ({ month: m, gb: (d.usage.history.find((h) => h.month === m)?.bytes ?? 0) / 1e9, cf: min(m, 'cf'), sfu: min(m, 'sfu'), mesh: min(m, 'mesh') }))
}

/** "December 2026" from "2026-12". */
export function monthName(m: string): string {
  const [y, mo] = m.split('-').map(Number)
  if (!y || !mo) return m
  return new Date(Date.UTC(y, mo - 1, 1)).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}

/** A share 0–100 for a meter (0 when there is no limit). */
export function share(value: number, max: number): number {
  return max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0
}

/** "3 people on 4 devices". */
export function roomPeople(r: Pick<LiveRoom, 'people' | 'devices'>): string {
  return `${r.people} ${r.people === 1 ? 'person' : 'people'} on ${r.devices} ${r.devices === 1 ? 'device' : 'devices'}`
}

/** A limit field's value: a whole number in range, or null with the reason. */
export function parseLimit(raw: string, min: number, max: number): { value: number } | { error: string } {
  const t = raw.trim()
  if (!/^\d+$/.test(t)) return { error: 'Use a whole number.' }
  const v = Number(t)
  if (v < min || v > max) return { error: `Use ${num(min)} to ${num(max)}.` }
  return { value: v }
}
