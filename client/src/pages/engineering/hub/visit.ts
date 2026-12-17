/*
  "Your visit to this page, just now" (phase P30; PRESENTATION.md §3, FEATURES.md B13):
  the hub's live panel as hops, from what the learner's own browser measured.

  - In a browser tab, the page's own navigation entry (Navigation Timing,
    same origin, so every phase is readable) and its first paint.
  - In the desktop app the page comes from the app's local bridge, so its own
    timings would measure the bridge: the panel uses the app window's direct
    request to the lab instead and says so (RISKS.md R34; engines/wire/live.ts).

  The TLS and HTTP versions come from what was negotiated: the browser's
  nextHopProtocol, and the TLS version Caddy reports through /lab/net/panel.
  Pure: the page passes the entries in, so tests run it in Node.
*/
import type { NetTiming } from '@/engineering/engines/wire/core/timing'

export type HopId = 'you' | 'dns' | 'connect' | 'http' | 'drawn'

export interface Hop {
  id: HopId
  /** milliseconds this hop took, or null when it has no time of its own ("you") */
  ms: number | null
  /** "TLS 1.3", "HTTP/2": what was negotiated, when known */
  version?: string
  /** connect: TCP alone and the TLS handshake alone */
  tcp?: number
  tls?: number
  /** http: waiting for the first byte, and the download */
  wait?: number
  download?: number
}

export interface Visit {
  hops: Hop[]
  /** request start to first paint (or to the last byte when there is no paint time) */
  total: number
  /** the connection was already open: no DNS, connecting or TLS for this request */
  reused: boolean
  from: NetTiming['from']
  /** what was measured: this page's own load, or a request to the lab (the app) */
  what: 'page' | 'lab'
}

/** "h2" → "HTTP/2"; "" when the browser does not say. */
export function httpName(protocol: string | null | undefined): string {
  const p = String(protocol || '').toLowerCase()
  if (p === 'h2' || p === 'http/2.0') return 'HTTP/2'
  if (p === 'h3' || p.startsWith('h3-') || p === 'http/3.0') return 'HTTP/3'
  if (p === 'http/1.1') return 'HTTP/1.1'
  if (p === 'http/1.0') return 'HTTP/1.0'
  return ''
}

/** "tls1.3" (Caddy) or "TLSv1.3" (Node) → "TLS 1.3"; "" when unknown. */
export function tlsName(v: string | null | undefined): string {
  const m = /^tls\s*v?\s*(1\.[0-3])$/i.exec(String(v || '').trim())
  return m ? `TLS ${m[1]}` : ''
}

const tenth = (ms: number): number => Math.round(Math.max(0, ms) * 10) / 10

/**
  The hops of one measured request. `firstPaint` is the page's first
  contentful paint in the same clock as the timing (ms from navigation
  start), or null (the lab's ping draws nothing).
*/
export function visitOf(t: NetTiming, opts: { firstPaint?: number | null; tlsVersion?: string | null; responseEnd?: number; what: 'page' | 'lab' }): Visit {
  const drawn = opts.firstPaint != null && opts.responseEnd != null ? tenth(opts.firstPaint - opts.responseEnd) : null
  const hops: Hop[] = [
    { id: 'you', ms: null },
    { id: 'dns', ms: t.dns },
    { id: 'connect', ms: tenth(t.connect + t.tls), tcp: t.connect, tls: t.tls, version: tlsName(opts.tlsVersion) || undefined },
    { id: 'http', ms: tenth(t.wait + t.download), wait: t.wait, download: t.download, version: httpName(t.protocol) || undefined },
  ]
  if (drawn !== null) hops.push({ id: 'drawn', ms: drawn })
  const total = tenth(t.total + (drawn ?? 0))
  return { hops, total, reused: t.reused, from: t.from, what: opts.what }
}
