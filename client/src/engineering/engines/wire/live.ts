/*
  The lab's live probes, from the page (P29; FEATURES.md B13, RISKS.md R25,
  R34). Each function calls the lab (src/engineering/lab-net.js) and returns
  C2 event data the views and the hub's live panel (P30) use:

  - panel()       which probes are live and what the server saw of this
                  connection (the TLS and HTTP versions Caddy negotiated)
  - measure()     the learner's own request, timed by their browser
                  (net.timing); fresh: true uses a never-used name, so DNS,
                  connecting and TLS really happen
  - lookup()      the iterative DNS lookup, event by event as it happens
  - readHello()   their browser's TLS hello, as the hello reader read it
                  (tls.hello)

  In the desktop app the page comes from the app's local bridge, so its own
  timings measure the bridge. measure() then times a direct request from the
  app's window to the lab, and says so (from: 'app', R34).
*/
import type { EngineEvent } from '../../contracts.ts'
import { inDesktopApp } from '../../../lib/desktopApp.ts'
import { phasesOf, freshProbeUrl, type NetTiming, type TimingEntry } from './core/timing.ts'
import { sseReader } from './core/sse.ts'

/** The live site; the desktop app's window reaches the lab here directly. */
export const LIVE_ORIGIN = 'https://nexoraguru.in'

/** Where the lab is: this site, or the live site from the desktop app (whose own origin is the bridge). */
export function labOrigin(): string {
  return inDesktopApp() ? LIVE_ORIGIN : window.location.origin
}

export interface Panel {
  probes: { dns: 'live' | 'model'; hello: 'live' | 'caddy' | 'model'; fresh: 'live' | 'off' }
  helloUrl: string | null
  freshPattern: string | null
  connection: { httpVersion: string | null; tlsVersion: string | null; cipher: string | null; alpn: string | null; serverName: string | null }
  server: { region: string }
  at: string
}

export async function panel(signal?: AbortSignal): Promise<Panel> {
  const res = await fetch(`${labOrigin()}/lab/net/panel`, { cache: 'no-store', credentials: 'omit', signal })
  if (!res.ok) throw new Error(`lab panel answered ${res.status}`)
  return (await res.json()) as Panel
}

const random32 = (): number => crypto.getRandomValues(new Uint32Array(1))[0]

/** Wait for the browser to file the request's timing entry (it may come a moment after the answer). */
async function entryFor(url: string): Promise<PerformanceResourceTiming | null> {
  for (let i = 0; i < 20; i++) {
    const list = performance.getEntriesByName(url, 'resource') as PerformanceResourceTiming[]
    if (list.length) return list[list.length - 1]
    await new Promise((r) => setTimeout(r, 25))
  }
  return null
}

/**
  This page's own load as the browser measured it (Navigation Timing), with
  its first contentful paint in ms after the answer ended; null when the
  browser gives no entry, or in the desktop app, whose page comes from its
  local bridge (R34: measure() instead).
*/
export function pageTiming(): { timing: NetTiming; firstPaint: number | null; host: string } | null {
  if (inDesktopApp()) return null
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (!nav) return null
  const timing = phasesOf(nav as unknown as TimingEntry, 'browser')
  if (!timing) return null
  const fcp = performance.getEntriesByName('first-contentful-paint')[0]
  return { timing, firstPaint: fcp ? Math.max(0, fcp.startTime - nav.responseEnd) : null, host: window.location.hostname }
}

/**
  Time one real request to the lab. `fresh` asks a never-used name under
  probe.nexoraguru.in (only when the panel says fresh is live). The URL gets
  a unique query so no cache answers it.
*/
export async function measure({ fresh = false, signal }: { fresh?: boolean; signal?: AbortSignal } = {}): Promise<NetTiming> {
  const base = fresh ? freshProbeUrl(random32) : `${labOrigin()}/lab/net/ping`
  const url = `${base}?n=${random32().toString(16)}`
  const res = await fetch(url, { cache: 'no-store', credentials: 'omit', mode: 'cors', signal })
  await res.arrayBuffer()
  const entry = await entryFor(url)
  const timing = entry ? phasesOf(entry as unknown as TimingEntry, inDesktopApp() ? 'app' : 'browser') : null
  if (!timing) throw new Error('the browser did not give this request’s timings')
  return timing
}

/**
  The live lookup: calls `onEvent` with each C2 event as it arrives and
  resolves with them all. Rejects with the lab's plain message on a refusal
  (a bad name, too many lookups, DNS resting: then `model` is true).
*/
export async function lookup(name: string, type: string, onEvent: (e: EngineEvent) => void, signal?: AbortSignal): Promise<EngineEvent[]> {
  const res = await fetch(`${labOrigin()}/lab/net/dns?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`, { cache: 'no-store', credentials: 'omit', signal })
  if (!res.ok || !res.body) {
    const body = (await res.json().catch(() => ({}))) as { error?: string; model?: boolean }
    throw Object.assign(new Error(body.error || `the lab answered ${res.status}`), { status: res.status, model: !!body.model })
  }
  const read = sseReader()
  const events: EngineEvent[] = []
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    for (const data of read(value)) {
      const e = JSON.parse(data) as EngineEvent
      events.push(e)
      onEvent(e)
    }
  }
  return events
}

/** The hello reader's answer, as a tls.hello event's data. */
export interface HelloData {
  serverName?: string
  versions: string[]
  cipherSuites: string[]
  groups: string[]
  keyShares: string[]
  alpn: string[]
  ech: boolean
  bytes: number
  tlsVersion?: string
  cipher?: string
  negotiatedAlpn?: string
}

export interface HelloAnswer {
  /** every field, with its bytes (src/engineering/tls-hello.js parseClientHello) */
  hello: Record<string, unknown>
  data: HelloData
}

/** Ask the hello reader (a new connection each time: it answers Connection: close). */
export async function readHello(helloUrl: string, signal?: AbortSignal): Promise<HelloAnswer> {
  const res = await fetch(`${helloUrl}?n=${random32().toString(16)}`, { cache: 'no-store', credentials: 'omit', mode: 'cors', signal })
  if (!res.ok) throw new Error(`the hello reader answered ${res.status}`)
  const body = (await res.json()) as {
    hello: Record<string, unknown>
    summary: { serverName: string | null; versions: string[]; cipherSuites: string[]; groups: string[]; keyShares: string[]; alpn: string[]; ech: boolean; bytes: number }
    negotiated: { tlsVersion: string | null; cipher: string | null; alpn: string | null }
  }
  const s = body.summary
  const data: HelloData = { versions: s.versions, cipherSuites: s.cipherSuites, groups: s.groups, keyShares: s.keyShares, alpn: s.alpn, ech: s.ech, bytes: s.bytes }
  if (s.serverName) data.serverName = s.serverName
  if (body.negotiated.tlsVersion) data.tlsVersion = body.negotiated.tlsVersion
  if (body.negotiated.cipher) data.cipher = body.negotiated.cipher
  if (body.negotiated.alpn) data.negotiatedAlpn = body.negotiated.alpn
  return { hello: body.hello, data }
}
