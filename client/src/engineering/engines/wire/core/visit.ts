/*
  A visit, hop by hop, as a story the stage can play (lane A's ask 4, lesson
  00-01; docs/engineering/RISKS.md R52, modules/00.md "Explore (your own
  visit)"). Pure: no DOM, no network.

  - visitEvents(): one `net.hop` event per hop of one measured request (from
    timing.ts): finding the address (DNS), opening the connection (TCP),
    agreeing on encryption (TLS), waiting for the first byte (the request and
    the server's work), the rest of the answer, and, for a page, the first
    paint. A reused connection keeps its hops with 0 ms and says so.
  - modelTiming(): the same request worked out from a few numbers (round-trip
    time, the server's own time, the answer's size, a reused connection, a
    cached DNS answer), by the protocols' rules (whatif.ts's rule ids): the
    lesson's Model replay when a number was not measured, and its knobs.
    Labelled Model wherever it is shown.
  - dnsSteps(): the lab's live lookup (lab-net.js's dns.* events) cut into
    story steps, one per question and its answer.
*/
import type { EngineEvent, StoryStep } from '../../../contracts.ts'
import type { NetTiming } from './timing.ts'
import { extraDownloadRounds } from './whatif.ts'

export type HopName = 'dns' | 'connect' | 'tls' | 'wait' | 'download' | 'paint'
export const HOPS: readonly HopName[] = ['dns', 'connect', 'tls', 'wait', 'download', 'paint']

/** A net.hop event's data (engines/kinds.ts). */
export interface HopData {
  hop: HopName
  ms: number
  host: string
  /** this hop took no time because something was kept: a cached DNS answer or an open connection */
  kept: boolean
}

const tenth = (ms: number): number => Math.round(Math.max(0, ms) * 10) / 10

/** The hops of one measured request; `firstPaint` (ms after the answer ended) adds the paint hop. */
export function visitEvents(t: NetTiming, host: string, firstPaint: number | null = null): EngineEvent[] {
  const hops: HopData[] = [
    { hop: 'dns', ms: t.dns, host, kept: t.dns === 0 },
    { hop: 'connect', ms: t.connect, host, kept: t.reused },
    { hop: 'tls', ms: t.tls, host, kept: t.reused },
    { hop: 'wait', ms: t.wait, host, kept: false },
    { hop: 'download', ms: t.download, host, kept: false },
  ]
  if (firstPaint !== null) hops.push({ hop: 'paint', ms: tenth(firstPaint), host, kept: false })
  let clock = 0
  return hops.map((d, seq) => {
    clock += d.ms
    return { seq, action: 0, t: Math.round(clock * 1000), kind: 'net.hop', data: { ...d } }
  })
}

/** One story step per event. */
export const oneStepEach = (events: readonly EngineEvent[]): StoryStep[] => events.map((e) => ({ from: e.seq, to: e.seq }))

/** The numbers a Model visit is worked out from; every one is a knob. */
export interface VisitModel {
  /** one round trip between the browser and the server, ms */
  rttMs: number
  /** the server's own time to make the answer, ms */
  serverMs: number
  /** the answer's size, bytes (more than TCP's first window needs more round trips) */
  bytes: number
  /** the connection is already open: no TCP or TLS handshake */
  reused: boolean
  /** the address is already known: no DNS lookup */
  cachedDns: boolean
  /** TLS 1.3 needs one round trip, TLS 1.2 two */
  tls: '1.3' | '1.2'
  /** the resolver's answer time, ms (a cache miss at the resolver is slower) */
  dnsMs: number
}

/** A first visit to a nearby server: illustrative numbers, labelled Model wherever they are shown. */
export const MODEL_DEFAULTS: VisitModel = { rttMs: 40, serverMs: 30, bytes: 30000, reused: false, cachedDns: false, tls: '1.3', dnsMs: 20 }

/**
  A request worked out from the model (rules in content/engineering/rules.json):
  TCP's handshake is one round trip (tcp-three-way-handshake), TLS 1.3 one
  more and TLS 1.2 two (tls13-handshake-one-rtt, tls12-handshake-two-rtt),
  the request one plus the server's time, and every doubling of TCP's
  window past the first another (tcp-initial-window).
*/
export function modelTiming(input: Partial<VisitModel> = {}, url = 'https://nexoraguru.in/'): NetTiming {
  const m = { ...MODEL_DEFAULTS, ...input }
  const rtt = Math.max(0, m.rttMs)
  const dns = m.cachedDns ? 0 : Math.max(0, m.dnsMs)
  const connect = m.reused ? 0 : rtt
  const tls = m.reused ? 0 : rtt * (m.tls === '1.2' ? 2 : 1)
  const wait = rtt + Math.max(0, m.serverMs)
  const download = extraDownloadRounds(Math.max(0, m.bytes)) * rtt
  const total = dns + connect + tls + wait + download
  return { url, from: 'model', protocol: 'h2', reused: m.reused, dns: tenth(dns), connect: tenth(connect), tls: tenth(tls), wait: tenth(wait), download: tenth(download), total: tenth(total), bytes: Math.round(m.bytes) }
}

/** The lab's lookup as story steps: each question with what came back, and the end. */
export function dnsSteps(events: readonly EngineEvent[]): StoryStep[] {
  const steps: StoryStep[] = []
  let from: number | null = null
  for (const e of events) {
    if (e.kind === 'dns.query') from ??= e.seq
    else if ((e.kind === 'dns.answer' || e.kind === 'dns.fail') && from !== null) {
      // a cut-short UDP answer is followed by the same question over TCP: one step for both
      if (e.kind === 'dns.answer' && (e.data as { outcome?: string }).outcome === 'truncated') continue
      steps.push({ from, to: e.seq })
      from = null
    } else if (e.kind === 'dns.done') steps.push({ from: from ?? e.seq, to: e.seq })
  }
  return steps
}

/**
  A lookup worked out from the standards (RFC 1034 §5.3.3), not run: a root
  server refers to the top-level domain's servers, they refer to the
  domain's own servers, and those answer. The Model when our lab cannot look
  a name up live (RISKS.md R25), and in the lesson runner, whose pictures
  must not change from run to run. Labelled Model wherever it is shown; it
  never claims an address it does not know.
*/
export function modelLookup(name: string, type = 'A', rttMs = 30): EngineEvent[] {
  const labels = name.replace(/\.$/, '').split('.')
  const tld = labels[labels.length - 1] ?? name
  const zones: { zone: string; serverName: string; next: string | null }[] = [
    { zone: '.', serverName: 'a.root-servers.net', next: tld },
    { zone: tld, serverName: `the ${tld} servers`, next: name },
    { zone: name, serverName: `the ${name} servers`, next: null },
  ]
  const events: EngineEvent[] = []
  let clock = 0
  const push = (kind: string, data: Record<string, unknown>) => events.push({ seq: events.length, action: 0, t: Math.round(clock * 1000), kind, data })
  zones.forEach((z, id) => {
    push('dns.query', { id, server: '', serverName: z.serverName, zone: z.zone, name, type, proto: 'udp', depth: 0, bytes: 0, hex: '' })
    clock += rttMs
    const base = { id, server: '', serverName: z.serverName, zone: z.zone, depth: 0, proto: 'udp', ms: rttMs, bytes: 0, hex: '', rcode: 'NOERROR', tc: false, answers: [], authority: [], additional: [] }
    push('dns.answer', z.next ? { ...base, aa: false, outcome: 'referral', next: z.next } : { ...base, aa: true, outcome: 'answer' })
  })
  push('dns.done', { name, type, ok: true, outcome: 'answer', records: [], ms: clock, queries: zones.length })
  return events
}
