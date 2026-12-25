/*
  The lesson around the finale: one packet with its fields before and after every hop, and what is missing when one protocol fails.
*/
import type { Lesson } from '../../model.ts'
import type { Control } from '../../compiler/view.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type Panel, type Tone } from '../picture.ts'
import { firstFailure, PARTS, TESTS, works, type PartName } from '../rules/faults.ts'
import { changed, type Field, type Sent } from '../rules/journey.ts'
import { world, type Name } from '../world.ts'
import { route, table, trip, TRIP } from './common.ts'

/* ---------------------------------------------------------- hop by hop */

const PACKETS = { get: { n: TRIP.get, name: 'GET' }, query: { n: TRIP.query, name: 'query' }, synAck: { n: TRIP.synAck, name: 'SYN+ACK' } }
const SAY: Record<string, string> = { laptop: 'the laptop', home: 'the home router', R1: 'R1', R2: 'R2', resolver: 'the DNS resolver', server: 'the web server' }
const FIELDS: [Field | 'seq', string][] = [['smac', 'MAC from'], ['dmac', 'MAC to'], ['src', 'IP from'], ['dst', 'IP to'], ['ttl', 'TTL'], ['sport', 'Port from'], ['dport', 'Port to'], ['seq', 'Seq. no.']]

function hops(d: { packet: keyof typeof PACKETS }): Lesson {
  const { n: id, name } = PACKETS[d.packet]
  const n = net('One packet, hop by hop')
  const frames = trip(id)
  const way = route(id)
  const value = (s: Sent, k: Field | 'seq') => {
    const v = { ...s.open, ...s.open.ip! }[k]
    return typeof v === 'string' && v.includes(':') ? `…${v.slice(-5)}` : v === undefined ? '' : String(v)
  }
  const used = FIELDS.filter(([k]) => k !== 'seq' || frames[0].open.ip!.proto === 'TCP')
  const times = (i: number, k: Field | 'seq') => frames.slice(1, i + 1).filter((s, j) => k !== 'seq' && changed(frames[j], s).includes(k)).length
  // Machines between two frames; the switch stands on the way of the frame at home.
  const stops: Name[] = way.filter((x) => x !== 'switch')
  const show = (i: number): Panel[] => {
    const now = i ? changed(frames[i - 1], frames[i]) : []
    const from = way.indexOf(stops[i])
    return [
      world({ only: way, packets: [{ id: 'p', at: stops[i + 1], via: way.slice(from, way.indexOf(stops[i + 1])), name, tone: 'now' }], tones: { [stops[i + 1]]: 'now' } }),
      table('t', ['Field', 'Frame before', 'This frame', 'Changes'], used.map(([k, label]) => ({ cells: [label, i ? value(frames[i - 1], k) : '–', value(frames[i], k), String(times(i, k))], tones: [undefined, undefined, now.includes(k as Field) ? 'now' : undefined, undefined] }))),
    ]
  }
  frames.forEach((s, i) => {
    const now = i ? changed(frames[i - 1], s) : []
    const nat = now.some((k) => ['src', 'dst'].includes(k))
    const text = !i
      ? `${SAY[s.from][0].toUpperCase()}${SAY[s.from].slice(1)} writes all fields. The MAC addresses name the two ends of this link, the IP addresses the two ends of the trip.`
      : nat
        ? `The home router does NAT. So besides the MAC addresses and the TTL, one IP address and its port are new.`
        : 'New MAC addresses, and one less in the TTL. The rest is as it was.'
    n.step(i ? `${SAY[s.from]} sends it on`.replace(/^t/, 'T') : `Frame 1, to ${SAY[String(s.to)]}`, text, show(i), i === frames.length - 1 ? { result: `${frames.length} frames, ${frames.length} pairs of MAC addresses` } : {})
  })
  return n.done()
}

/* ------------------------------------------------------ what is missing? */

const FAULT: Record<PartName, { at: Name; why: string; seen: string }> = {
  DHCP: { at: 'laptop', why: 'No answer to Discover. The laptop has no address, so nothing else can begin.', seen: 'no address at all' },
  ARP: { at: 'laptop', why: 'The laptop has an address, but no answer to “who has 192.168.1.1?”. No frame can be written to the router.', seen: 'not even the gateway' },
  NAT: { at: 'r1', why: 'The packets leave with the private address 192.168.1.10. No answer can come back to it, and no error comes either.', seen: 'silence behind the gateway' },
  Route: { at: 'r1', why: 'R1 finds no row for the server. It drops the packet and sends an ICMP message: unreachable.', seen: 'ICMP: unreachable' },
  Program: { at: 'server', why: 'The machine answers a ping, but nobody listens at port 80. TCP answers SYN with RST.', seen: 'machine there, service not' },
  DNS: { at: 'resolver', why: 'All packets flow. Only the name is not turned into an address.', seen: 'numbers work, names do not' },
}
const WAY: Name[] = ['laptop', 'switch', 'home', 'r1', 'r2', 'server']
function missing(d: { fixed?: PartName }, i: Record<string, string>): Lesson {
  const broken = (d.fixed ?? i.part) as PartName
  const n = net('Which one is missing?')
  const f = FAULT[broken]
  const first = firstFailure(broken)
  const show = (k: number, end = false): Panel[] => {
    const t = TESTS[k]
    const ok = !t || works(t, broken)
    const goal: Name = k === 0 ? 'laptop' : k === 1 ? 'home' : 'server'
    const stop: Name = ok ? goal : f.at
    const path = stop === 'resolver' ? [...WAY.slice(0, 4), 'resolver' as const] : WAY.slice(0, WAY.indexOf(stop) + 1)
    return [
      world({ only: [...WAY, 'resolver'], packets: t && !end ? [{ id: `p${k}`, at: stop, via: path.slice(0, -1), name: ok ? 'works' : 'fails', tone: ok ? 'now' : 'bad' }] : [], tones: end ? { [f.at]: 'bad' } : t ? { [stop]: ok ? 'now' : 'bad' } : {} }),
      table('t', ['Test', 'Needs also', 'Result'], TESTS.map((x, j): { cells: string[]; tone?: Tone } => ({
        cells: [x.name, x.needs.filter((p) => !(TESTS[j - 1]?.needs ?? []).includes(p)).join(', ').replace('Route', 'routes').replace('Program', 'the program'), j <= k || end ? (works(x, broken) ? 'works' : 'fails') : ''],
        tone: j > k && !end ? undefined : !works(x, broken) ? 'bad' : j === k ? 'now' : undefined,
      }))),
    ]
  }
  n.step('The page does not come', 'Ask in this order. Each test needs all that the one before it needs, and something more.', show(-1))
  for (let k = 0; k <= first; k++) n.step(TESTS[k].name[0].toUpperCase() + TESTS[k].name.slice(1), k < first ? 'It works, so everything it needs is there.' : f.why, show(k))
  n.step('Found', first < TESTS.length - 1 ? 'All later tests need the same thing, so they fail too. They tell nothing new.' : 'Everything before it works, so only the last new need is left.', show(first, true), { result: f.seen })
  return n.done()
}
const pick = (d: { fixed?: PartName }): Control[] => (d.fixed ? [] : [{ kind: 'choice', key: 'part', label: 'Broken', options: PARTS.map((p) => [p, p === 'Route' ? 'a route' : p === 'Program' ? 'the program' : p]) }])

export const views: Views = { hops: view({ make: hops }), missing: view({ make: missing, controls: pick }) }
