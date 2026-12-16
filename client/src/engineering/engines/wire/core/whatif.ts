/*
  "What if…" on your own request (P29; FEATURES.md B13 and B2, two worlds).

  World A is the learner's real request, measured by their browser
  (timing.ts). World B is the same request with one thing changed, worked out
  by a model from the protocols' rules, each named by its rule id in
  content/engineering/rules.json (with its source):

  - cold-dns    the resolver's cache is empty, so the name is looked up from
                the root down (our live probe's own lookup time, when the
                learner ran one) [dns-iterative-resolution]
  - far-server  the server is further away: every round trip takes
                `extraRttMs` longer. TCP's handshake costs one round trip,
                TLS 1.3 one more (TLS 1.2 two), the request one, and a large
                answer one per doubling of TCP's window beyond the first 10
                segments [tcp-three-way-handshake, tls13-handshake-one-rtt,
                tls12-handshake-two-rtt, tcp-initial-window]
  - http1       the page needs `resources` files: HTTP/2 asks for all of them
                at once on one connection; HTTP/1.1 sends one request at a
                time per connection, over at most 6 connections, so the
                waits come in rounds [http2-multiplexing, http1-connection-limit]
  - loss        `lossRate` of packets are lost: each round trip that loses
                its packet waits for TCP's retransmission timer, at least one
                second [tcp-initial-rto]

  B is always a model, labelled so; A is real. Pure: no DOM, no network, only
  exact arithmetic (CONTRACTS.md C1).
*/
import type { NetTiming } from './timing.ts'

export type Scenario = 'cold-dns' | 'far-server' | 'http1' | 'loss'
export const SCENARIOS: readonly Scenario[] = ['cold-dns', 'far-server', 'http1', 'loss']

export interface Phases {
  dns: number
  connect: number
  tls: number
  wait: number
  download: number
  total: number
}

export interface WhatIfInput {
  a: NetTiming
  /** the TLS version negotiated ("TLSv1.3", "TLSv1.2"), from the panel; TLS 1.3 when unknown */
  tlsVersion?: string | null
  /** cold-dns: how long our live probe's own lookup of this name took, in ms */
  lookupMs?: number
  /** far-server: added to every round trip, in ms (default 150) */
  extraRttMs?: number
  /** http1: how many files the page needs (default 20) */
  resources?: number
  /** loss: the share of packets lost, 0–0.5 (default 0.02) */
  lossRate?: number
}

export interface WhatIf {
  scenario: Scenario
  /** false when the scenario needs something the learner has not measured yet (cold-dns without a lookup) */
  available: boolean
  a: Phases
  b: Phases
  /** b.total − a.total */
  deltaMs: number
  /** the rules the model applies (content/engineering/rules.json) */
  rules: string[]
  /** every number the model assumed, so the panel can show it */
  assumptions: Record<string, number | string>
}

/** TCP's first window: 10 segments (RFC 6928), about 14,600 bytes of a 1,460-byte segment. */
export const INITIAL_WINDOW_BYTES = 14600
/** TCP's retransmission timer starts at one second and never goes below it (RFC 6298 §2.1, §2.4). */
export const MIN_RTO_MS = 1000
/** Browsers open at most this many HTTP/1.1 connections to one host (Chromium, Firefox and WebKit all use 6). */
export const HTTP1_CONNECTIONS = 6

const tenth = (ms: number): number => Math.round(ms * 10) / 10

const phasesOf = (t: NetTiming): Phases => ({ dns: t.dns, connect: t.connect, tls: t.tls, wait: t.wait, download: t.download, total: t.total })

/** The time not in any phase (queueing in the browser, redirects): kept the same in world B. */
const restOf = (p: Phases): number => Math.max(0, p.total - p.dns - p.connect - p.tls - p.wait - p.download)

const withTotal = (p: Omit<Phases, 'total'>, rest: number): Phases => {
  const b = { dns: tenth(p.dns), connect: tenth(p.connect), tls: tenth(p.tls), wait: tenth(p.wait), download: tenth(p.download), total: 0 }
  b.total = tenth(b.dns + b.connect + b.tls + b.wait + b.download + rest)
  return b
}

/** Round trips a download of `bytes` needs past the first round, as the congestion window doubles (slow start, RFC 5681). */
export function extraDownloadRounds(bytes: number): number {
  let sent = INITIAL_WINDOW_BYTES
  let cwnd = INITIAL_WINDOW_BYTES
  let rounds = 0
  while (sent < bytes && rounds < 64) {
    cwnd *= 2
    sent += cwnd
    rounds++
  }
  return rounds
}

/**
  One round trip's length, from what was measured: TCP's handshake is one
  round trip, so `connect` is the best measure; on a reused connection, the
  TLS time over its round trips, else the wait (an upper bound: it includes
  the server's own work).
*/
export function roundTripOf(a: NetTiming, tlsRtts: number): { rtt: number; from: string } {
  if (!a.reused && a.connect > 0) return { rtt: a.connect, from: 'connect' }
  if (a.tls > 0) return { rtt: tenth(a.tls / tlsRtts), from: 'tls' }
  return { rtt: a.wait, from: 'wait' }
}

/** World B for one scenario. */
export function whatIf(scenario: Scenario, input: WhatIfInput): WhatIf {
  const a = phasesOf(input.a)
  const rest = restOf(a)
  const tls12 = input.tlsVersion === 'TLSv1.2'
  const tlsRtts = tls12 ? 2 : 1
  const tlsRule = tls12 ? 'tls12-handshake-two-rtt' : 'tls13-handshake-one-rtt'
  const fresh = !input.a.reused
  const done = (b: Phases, rules: string[], assumptions: Record<string, number | string>, available = true): WhatIf => ({
    scenario,
    available,
    a,
    b,
    deltaMs: tenth(b.total - a.total),
    rules,
    assumptions,
  })

  switch (scenario) {
    case 'cold-dns': {
      if (input.lookupMs === undefined) return done(a, ['dns-iterative-resolution'], {}, false)
      const dns = Math.max(a.dns, input.lookupMs)
      return done(withTotal({ ...a, dns }, rest), ['dns-iterative-resolution'], { lookupMs: tenth(input.lookupMs) })
    }
    case 'far-server': {
      const extra = Math.max(0, input.extraRttMs ?? 150)
      const rounds = extraDownloadRounds(input.a.bytes)
      const b = withTotal(
        {
          dns: a.dns,
          connect: fresh ? a.connect + extra : a.connect,
          tls: fresh ? a.tls + extra * tlsRtts : a.tls,
          wait: a.wait + extra,
          download: a.download + extra * rounds,
        },
        rest,
      )
      return done(b, ['tcp-three-way-handshake', tlsRule, 'tcp-initial-window'], { extraRttMs: extra, tlsRoundTrips: tlsRtts, downloadRounds: rounds, connectionReused: fresh ? 'no' : 'yes' })
    }
    case 'http1': {
      const n = Math.max(1, Math.floor(input.resources ?? 20))
      const rounds = Math.floor((n + HTTP1_CONNECTIONS - 1) / HTTP1_CONNECTIONS)
      // the same files over both: every file's download, one wait on HTTP/2, a wait per round on HTTP/1.1
      const h2 = withTotal({ dns: a.dns, connect: a.connect, tls: a.tls, wait: a.wait, download: a.download * n }, rest)
      const h1 = withTotal({ dns: a.dns, connect: a.connect, tls: a.tls, wait: a.wait * rounds, download: a.download * n }, rest)
      return { ...done(h1, ['http2-multiplexing', 'http1-connection-limit'], { resources: n, connections: HTTP1_CONNECTIONS, rounds }), a: h2, deltaMs: tenth(h1.total - h2.total) }
    }
    case 'loss': {
      const p = Math.min(0.5, Math.max(0, input.lossRate ?? 0.02))
      const { rtt, from } = roundTripOf(input.a, tlsRtts)
      const rounds = extraDownloadRounds(input.a.bytes)
      // the expected wait: each round trip loses its packet with probability p, and then waits one timer
      const cost = p * MIN_RTO_MS
      const b = withTotal(
        {
          dns: a.dns,
          connect: fresh ? a.connect + cost : a.connect,
          tls: fresh ? a.tls + cost * tlsRtts : a.tls,
          wait: a.wait + cost,
          download: a.download + cost * rounds,
        },
        rest,
      )
      return done(b, ['tcp-initial-rto', 'tcp-three-way-handshake', tlsRule], { lossRate: p, rtoMs: MIN_RTO_MS, roundTripMs: rtt, roundTripFrom: from })
    }
  }
}
