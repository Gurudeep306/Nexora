/*
  Your own request's timings (P29; FEATURES.md B13, ENGINES.md §4).

  The browser's Resource Timing API records, for each request, when the DNS
  lookup, the connection, the TLS handshake, the wait for the first byte and
  the download began and ended (W3C Resource Timing Level 2, "Processing
  Model"). Our lab sends Timing-Allow-Origin, so the browser lets the page
  read them even across origins. This file turns one entry into the phases
  the live panel shows, as a net.timing event's data. Pure: no DOM.
*/

/** The parts of a PerformanceResourceTiming entry this needs (so tests can pass plain objects). */
export interface TimingEntry {
  name: string
  startTime: number
  domainLookupStart: number
  domainLookupEnd: number
  connectStart: number
  secureConnectionStart: number
  connectEnd: number
  requestStart: number
  responseStart: number
  responseEnd: number
  nextHopProtocol: string
  transferSize: number
  encodedBodySize: number
}

/** Where a measurement was made: the learner's browser, the NexoraGuru desktop app's window (RISKS.md R34), or the Model (worked out, not measured: visit.ts). */
export type MeasuredFrom = 'browser' | 'app' | 'model'

/** A net.timing event's data (engines/kinds.ts). Milliseconds, to a tenth. */
export interface NetTiming {
  url: string
  from: MeasuredFrom
  /** "h2", "http/1.1", "h3"; "" when the browser does not say */
  protocol: string
  /** true when an open connection was used again (no DNS, connecting or TLS for this request) */
  reused: boolean
  dns: number
  connect: number
  tls: number
  wait: number
  download: number
  total: number
  /** bytes that crossed the network for it (0 when it came from a cache or the browser hides it) */
  bytes: number
}

const tenth = (ms: number): number => Math.round(Math.max(0, ms) * 10) / 10

/**
  The phases of one request. TCP connecting ends where TLS begins
  (secureConnectionStart), so "connect" is TCP alone and "tls" the handshake.
  Returns null when the entry hides its timings (a server without
  Timing-Allow-Origin gives zeros for everything between start and end).
*/
export function phasesOf(e: TimingEntry, from: MeasuredFrom): NetTiming | null {
  if (e.requestStart === 0 && e.responseStart === 0) return null
  const dns = e.domainLookupEnd - e.domainLookupStart
  const tlsStart = e.secureConnectionStart > 0 ? e.secureConnectionStart : e.connectEnd
  const connect = tlsStart - e.connectStart
  const tls = e.secureConnectionStart > 0 ? e.connectEnd - e.secureConnectionStart : 0
  const reused = dns === 0 && e.connectEnd - e.connectStart === 0
  return {
    url: e.name,
    from,
    protocol: e.nextHopProtocol || '',
    reused,
    dns: tenth(dns),
    connect: tenth(connect),
    tls: tenth(tls),
    wait: tenth(e.responseStart - e.requestStart),
    download: tenth(e.responseEnd - e.responseStart),
    total: tenth(e.responseEnd - e.startTime),
    bytes: Math.max(0, Math.round(e.transferSize || 0)),
  }
}

/**
  A never-used name under probe.nexoraguru.in, so the browser has no cached
  DNS answer and no open connection for it: a fresh lookup, TCP connection
  and TLS handshake every time (FEATURES.md B13). `random` gives 32-bit
  unsigned integers (the caller's crypto source).
*/
export function freshProbeUrl(random: () => number): string {
  let label = ''
  for (let i = 0; i < 2; i++) label += (random() >>> 0).toString(16).padStart(8, '0')
  return `https://${label}.probe.nexoraguru.in/lab/net/ping`
}
