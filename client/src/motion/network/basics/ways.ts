/* Chapter 1, lessons 5 and 6: three ways of switching, and many users on one link. */
import { view, type Views } from '../../compiler/view.ts'
import { net, type BitsPanel, type MapPacket, type MapPanel, type PlotPanel, type TablePanel, type Tone } from '../picture.ts'
import { arrivals, backlog, circuit, cut, followVc, moreThan, run, type Packet, type VcSwitch } from '../rules/delay.ts'
import { LINKS as WORLD, world, type Name as Place } from '../world.ts'
import { and, chain, choice, formula, many, num, number, spaceTime, speed, texTime, time, whole, type Line, type Stop } from './shared.ts'
import { HOME_LINKS, REQUEST } from './timing.ts'

const T = String.raw
const LONG: Place[] = ['home', 'r1', 'r2', 'r3', 'server']
type Way = 'circuit' | 'datagram' | 'virtual'
const WAY: Record<Way, string> = { circuit: 'Circuit', datagram: 'Datagram', virtual: 'Virtual circuit' }

/** Two ways from R1 to R2, in ms for one packet: straight, and round through R3. */
const linkOf = (a: Place, b: Place) => WORLD.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))!
const legs = (way: Place[]) => way.slice(1).map((b, i) => linkOf(way[i], b)).map((l) => ({ rate: 1000 * l.mbps, prop: l.ms }))
export const STRAIGHT: Place[] = ['home', 'r1', 'r2', 'server']
export const ROUND: Place[] = ['home', 'r1', 'r3', 'r2', 'server']

/** What tells the three apart, as questions ask it. */
export const TRAITS: Record<string, { say: string; is: Record<Way, string>; why: string }> = {
  setup: { say: 'Set-up first?', is: { circuit: 'yes', datagram: 'no', virtual: 'yes' }, why: 'A circuit and a virtual circuit both need every switch on the way to know them before data comes.' },
  reserved: { say: 'Capacity kept for you?', is: { circuit: 'yes', datagram: 'no', virtual: 'not by itself' }, why: 'Only a circuit holds its share when it is silent. That is why it wastes, and why it never queues.' },
  path: { say: 'Path', is: { circuit: 'one', datagram: 'per packet', virtual: 'one' }, why: 'A datagram meets a fresh decision at every router. The other two decided once, at set-up.' },
  order: { say: 'In order?', is: { circuit: 'yes', datagram: 'not promised', virtual: 'yes' }, why: 'On one path, first in is first out. On two paths a later packet can overtake.' },
  address: { say: 'In every packet', is: { circuit: 'nothing', datagram: 'full address', virtual: 'a short number' }, why: 'A datagram must explain itself at every router. A virtual circuit points to a row that is already there.' },
  store: { say: 'Stored at each switch?', is: { circuit: 'no', datagram: 'yes', virtual: 'yes' }, why: 'Both packet ways store and forward. In a circuit bits run through.' },
  delay: { say: 'Delay', is: { circuit: 'constant', datagram: 'varies', virtual: 'varies' }, why: 'Where links are shared there are queues, and queues change.' },
  death: { say: 'In a crash', is: { circuit: 'redial', datagram: 'go round', virtual: 'redo set-up' }, why: 'State that lives in a switch dies with it. Datagram routers keep none about you.' },
}
const traits = (keys: string[], upTo: number, only?: Way): TablePanel => ({
  kind: 'table', id: 'traits', cols: only ? ['', WAY[only]] : ['', 'Circuit', 'Datagram', 'Virtual'],
  rows: keys.map((k, i) => ({ id: k, cells: [TRAITS[k].say, ...(only ? [i <= upTo ? TRAITS[k].is[only] : ''] : (['circuit', 'datagram', 'virtual'] as Way[]).map((w) => (i <= upTo ? TRAITS[k].is[w] : '')))], tone: i === upTo ? 'now' : undefined })),
})

/* ------------------------------------------------------ virtual circuits */

interface VcData {
  switches: VcSwitch[]
  start: { host: string; at: string; port: number; vc: number }
  others?: { host: string; at: string; port: number; vc: number }[]
}
function vcMap(d: VcData, at?: string, vc?: number, seen: string[] = []): MapPanel {
  const hosts = [...new Set(d.switches.flatMap((s) => Object.values(s.ports).filter((p) => p.port === undefined).map((p) => p.to)))]
  const places: Record<string, [number, number]> = {}
  d.switches.forEach((s, i) => (places[s.name] = [i + 1, 0]))
  // A host stands beside its switch: outside at the ends, below in the middle.
  hosts.forEach((h) => {
    const i = d.switches.findIndex((s) => Object.values(s.ports).some((p) => p.to === h))
    const free: [number, number][] = [...(i === 0 ? [[0, 0] as [number, number]] : []), ...(i === d.switches.length - 1 ? [[i + 2, 0] as [number, number]] : []), [i + 1, 1]]
    places[h] = free.find((f) => !Object.values(places).some((q) => q.join() === f.join())) ?? [i + 1, 2]
  })
  const links = d.switches.flatMap((s, i) =>
    Object.entries(s.ports).flatMap(([port, to]) => {
      const j = d.switches.findIndex((x) => x.name === to.to)
      return j >= 0 && j < i ? [] : [{ a: s.name, b: to.to, ports: [port, to.port] as [string, number | undefined] }]
    }),
  )
  return {
    kind: 'map', id: 'vcnet',
    nodes: [...hosts.map((h) => ({ id: h, part: 'host' as const, name: h, at: places[h], tone: seen.includes(h) ? ('seen' as Tone) : undefined })), ...d.switches.map((s) => ({ id: s.name, part: 'switch' as const, name: s.name, at: places[s.name], tone: seen.includes(s.name) ? ('seen' as Tone) : undefined }))],
    links, packets: at ? [{ id: 'p', at, name: String(vc), tone: 'now' }] : [],
  }
}
const vcTable = (s: VcSwitch, lit?: number): TablePanel => ({ kind: 'table', id: 'rows', title: `Table of ${s.name}`, cols: ['In port', 'In VC', 'Out port', 'Out VC'], rows: s.rows.map((r, i) => ({ id: `${s.name}${i}`, cells: [r.inPort, r.inVc, r.outPort, r.outVc].map(String), tone: i === lit ? 'now' : undefined })) })

/* -------------------------------------------------------- circuit or packets */

interface Compare {
  /** Bits of data; the reader may change it between the tries. */
  tries: number[]
  mbps: number
  ms: number
  hops: number
  /** Set-up time of the circuit in ms. */
  setup: number
  /** Data and header bits of one packet. */
  data: number
  header: number
}
const both = (d: Compare, bits: number) => {
  const links = Array.from({ length: d.hops }, () => ({ rate: 1000 * d.mbps, prop: d.ms }))
  const packets = cut(bits / 8, d.data / 8, d.header / 8)
  const hops = run(packets, links)
  return { links, packets, hops, packet: Math.max(...arrivals(packets, hops)), circuit: circuit(bits, 1000 * d.mbps, links.map((l) => l.prop), d.setup) }
}

export const ways: Views = {
  /** Act 5 of the big scene, or one of its three ways alone. */
  ways: view<{ way?: Way }>({
    make: (d) => {
      const n = net('Three ways to switch')
      const keys = ['setup', 'reserved', 'path', 'order']
      const only = d.way
      const map = (packets: MapPacket[], tone?: Tone, links: [Place, Place][] = []) => world({ only: LONG, packets, links: Object.fromEntries(links.map(([a, b]) => [`${a}>${b}`, { tone }])) })
      const path: [Place, Place][] = [['home', 'r1'], ['r1', 'r2'], ['r2', 'server']]
      if (!only || only === 'circuit') {
        const c = circuit(30_000, HOME_LINKS[1].rate, HOME_LINKS.map((l) => l.prop))
        n.step('Circuit: a call goes first', `A request travels to the server and an answer back: ${time(c.setup)} without one bit of data. Every link on the way sets a share aside.`, [map([{ id: 'call', at: 'r2', via: ['home', 'r1'], name: 'call', tone: 'now' }], 'seen', path), traits(keys, 1, only)])
        n.step('Circuit: bits run through', `At the reserved ${speed(HOME_LINKS[1].rate / 1000)} nothing is stored on the way. The page is there at ${time(c.landed)}. When we are silent, our share stays empty.`, [map([{ id: 'data', at: 'server', via: ['home', 'r1', 'r2'], name: 'bits', tone: 'now' }], 'done', path), traits(keys, 3, only)])
      }
      if (!only || only === 'datagram') {
        const [a, b] = [STRAIGHT, ROUND].map((w) => {
          const p: Packet[] = [{ name: 'P', bits: REQUEST[0].bits }]
          return arrivals(p, run(p, legs(w)))[0]
        })
        n.step('Datagram: just send', 'No call. Each packet carries the full address. R1 sends P1 straight to R2 and P2 round through R3, because it decides again for each packet.', [map([{ id: 'p1', at: ['r1', 'r2', 0.4], name: 'P1', tone: 'now' }, { id: 'p2', at: ['r1', 'r3', 0.6], name: 'P2', tone: 'seen' }]), traits(keys, 2, only)])
        n.step('Datagram: P2 is first', `Straight takes ${time(a)}, round only ${time(b)}. So P2 can overtake P1. IP does not put them in order again; TCP at the server does.`, [map([{ id: 'p1', at: ['r1', 'r2', 0.9], name: 'P1', tone: 'seen' }, { id: 'p2', at: 'server', via: ['r3', 'r2'], name: 'P2', tone: 'now' }]), traits(keys, 3, only)])
      }
      if (!only || only === 'virtual') {
        n.step('Virtual circuit: write the rows', 'A set-up packet goes along one path and leaves a row in each router. Nothing is reserved: the links still serve everybody.', [map([{ id: 'set', at: 'r2', via: ['home', 'r1'], name: 'set-up', tone: 'now' }], 'seen', path), traits(keys, 1, only)])
        n.step('Virtual circuit: single file', 'Now packets carry only a short number. All take the same path, so none overtakes. They are still stored and queued at each router.', [map([{ id: 'v1', at: ['r2', 'server', 0.5], name: '7', tone: 'now' }, { id: 'v2', at: ['r1', 'r2', 0.5], name: '4', tone: 'seen' }], 'done', path), traits(keys, 3, only)], { result: only ? WAY[only] : 'reserve, decide each time, or decide once' })
      }
      return n.done()
    },
  }),
  /** One sentence of a question: which way fits? */
  trait: view<{ traits: string[] }>({
    problems: (d) => d.traits.filter((t) => !Object.hasOwn(TRAITS, t)).map((t) => `${t} is not in TRAITS`),
    make: (d) => {
      const n = net('What tells them apart')
      d.traits.forEach((k, i) => n.step(TRAITS[k].say, TRAITS[k].why, [traits(d.traits, i)]))
      return n.done()
    },
  }),
  /** Follow the number. */
  vc: view<VcData>({
    controls: (d) => (d.others?.length ? [choice('from', 'Packet from', [d.start, ...d.others].map((s, i) => [String(i), `${s.host}, number ${s.vc}`]))] : []),
    make: (d, input) => {
      const s = [d.start, ...(d.others ?? [])][Number(input.from ?? 0)]
      const f = followVc(d.switches, s.at, s.port, s.vc)
      const n = net('Follow the number')
      const seen = [s.host]
      n.step(`${s.host} sends number ${s.vc}`, `The packet does not say where it wants to go. It only says: I belong to number ${s.vc} on this link.`, [vcMap(d, s.host, s.vc, []), vcTable(d.switches.find((x) => x.name === s.at)!)])
      for (const x of f.steps) {
        const sw = d.switches.find((y) => y.name === x.at)!
        n.step(`${x.at}: ${x.row.inVc} becomes ${x.row.outVc}`, `In on port ${x.row.inPort} with number ${x.row.inVc}: that is this row. So the packet leaves on port ${x.row.outPort} with number ${x.row.outVc}.`, [vcMap(d, x.at, x.row.outVc, [...seen]), vcTable(sw, sw.rows.indexOf(x.row))])
        seen.push(x.at)
      }
      n.step(`${f.host} receives number ${f.vc}`, 'The number was different on each link. It only has to be unique on its own link, so it can stay short.', [vcMap(d, f.host, f.vc, seen), vcTable(d.switches.find((x) => x.name === f.steps.at(-1)!.at)!)], { result: f.host })
      return n.done()
    },
  }),
  /** The reader fills the missing cell of a row. */
  vctask: view<VcData & { hide: { at: string; row: number; key: 'outPort' | 'outVc' }[]; to: string }>({
    task: (d) => {
      const name = (h: (typeof d.hide)[0]) => `${h.at}, row ${h.row + 1}, ${h.key === 'outPort' ? 'out port' : 'out number'}`
      const value = (h: (typeof d.hide)[0]) => String(d.switches.find((s) => s.name === h.at)!.rows[h.row][h.key])
      const gap = (at: string, row: number, key: string) => d.hide.some((h) => h.at === at && h.row === row && h.key === key)
      return {
        ask: `Fill the gaps so that number ${d.start.vc} from ${d.start.host} reaches ${d.to}.`,
        lines: d.switches.flatMap((s) => [
          `${s.name}: ${Object.entries(s.ports).map(([p, t]) => `port ${p} to ${t.to}${t.port ? ` (its port ${t.port})` : ''}`).join(', ')}`,
          ...s.rows.map((r, i) => `  row ${i + 1}: in ${r.inPort}, ${r.inVc}  →  out ${gap(s.name, i, 'outPort') ? '?' : r.outPort}, ${gap(s.name, i, 'outVc') ? '?' : r.outVc}`),
        ]),
        clue: 'The number that leaves one switch is the number that enters the next.',
        gaps: d.hide.map((h) => ({ key: name(h), label: name(h), max: 3 })),
        answer: Object.fromEntries(d.hide.map((h) => [name(h), value(h)])),
        check: (g) => {
          const mine = structuredClone(d.switches)
          for (const h of d.hide) {
            const v = Number(g[name(h)])
            if (!Number.isInteger(v) || !g[name(h)]) return { ok: false, say: `${name(h)}: write a whole number.` }
            mine.find((s) => s.name === h.at)!.rows[h.row][h.key] = v
          }
          try {
            const f = followVc(mine, d.start.at, d.start.port, d.start.vc)
            return f.host === d.to ? { ok: true, say: `The packet passes ${and(f.steps.map((x) => x.at))} and reaches ${d.to}.` } : { ok: false, say: `The packet ends at ${f.host}.` }
          } catch (e) {
            return { ok: false, say: (e as Error).message }
          }
        },
      }
    },
  }),
  /** Circuit against packets on the same links. */
  faster: view<Compare>({
    controls: (d) => (d.tries.length > 1 ? [choice('bits', 'Message', d.tries.map((b) => [String(b), `${num(b / 1000)} kbit`]))] : []),
    make: (d, input) => {
      const bits = Number(input.bits ?? d.tries[0])
      const x = both(d, bits)
      const k = x.packets.length
      const stops: Stop[] = chain(d.hops - 1)
      const span = Math.max(x.packet, x.circuit.landed)
      const wires = d.hops * d.ms
      const line = spaceTime(stops, x.links, [{ name: 'M', bits }], x.links.map((l, i) => {
        const start = x.circuit.setup + i * l.prop
        return { packet: 0, link: i, ready: start, start, sent: start + bits / l.rate, landed: start + bits / l.rate + l.prop }
      }), { id: 'time', span, braces: d.setup ? [{ id: 'setup', lane: 'a', from: 0, to: d.setup, label: 'set-up', side: 'left' }] : [], tone: () => 'now' })
      // Hundreds of packets touch each other: one block for each link.
      const few = k <= 12
      const steps = spaceTime(stops, x.links, few ? x.packets : [{ name: `all ${k}`, bits }], few ? x.hops : x.links.map((l, i) => {
        const [start, sent] = [x.hops.find((h) => h.link === i && h.packet === 0)!.start, x.hops.find((h) => h.link === i && h.packet === k - 1)!.sent]
        return { packet: 0, link: i, ready: start, start, sent, landed: sent + l.prop }
      }), { id: 'time', span, tone: () => 'now' })
      const n = net('Circuit or packets?')
      const c1: Line[] = [['c', T`T_c = T_{setup} + \frac{M}{R} + h T_p`], ['cv', T`= ${num(d.setup)} + ${num(x.circuit.sent - x.circuit.setup)} + ${num(wires)} = ${texTime(x.circuit.landed)}`]]
      const p1: Line[] = [['p', T`T_{pkt} = (N + h - 1)\frac{L}{R} + h T_p`], ['pv', T`= ${k + d.hops - 1} \times ${num((d.data + d.header) / x.links[0].rate)} + ${num(wires)} = ${texTime(x.packet)}`]]
      n.step('The circuit', `First the set-up, then one long transmission. Bits are not stored on the way, so M / R is paid once although there are ${d.hops} links.`, [line, formula(c1)])
      n.step('The packets', `No set-up. But ${many(k, 'header')} travel too, and each router after the first link delays the stream by one packet.`, [steps, formula([...c1, ...p1])])
      const win = x.packet < x.circuit.landed ? 'Packets' : x.packet > x.circuit.landed ? 'The circuit' : 'Nobody'
      // M / R and the wires are the same on both sides. What is left decides: the set-up, against headers and the pipeline.
      const shared = bits / x.links[0].rate + wires
      const extra = (b: number) => +(both(d, b).packet - b / x.links[0].rate - wires).toFixed(4)
      // Always far enough to see the two lines cross.
      const rate = x.links[0].rate
      const cross = ((d.setup - ((d.hops - 1) * (d.data + d.header)) / rate) * rate * d.data) / d.header
      const most = Math.max(...d.tries, bits, Math.ceil((1.4 * cross) / 1e6) * 1e6)
      const xs = [...new Set(Array.from({ length: 9 }, (_, i) => Math.max(1, Math.round((most * i) / 8 / d.data)) * d.data))]
      const plot: PlotPanel = {
        kind: 'plot', id: 'race', title: 'Extra time beside M / R and the wires', x: { label: 'message, kbit', min: 0, max: most / 1000 }, y: { label: 'ms', min: 0, max: Math.ceil(1.15 * Math.max(d.setup, extra(most))) },
        lines: [{ id: 'c', name: 'circuit', points: [[0, d.setup], [most / 1000, d.setup]] }, { id: 'p', name: 'packets', points: xs.map((b) => [b / 1000, extra(b)]), dash: true }],
        points: [{ id: 'you', x: bits / 1000, y: extra(bits), label: `${num(extra(bits))} ms`, tone: 'now' }],
      }
      const [heads, pipe] = [(k * d.header) / x.links[0].rate, ((d.hops - 1) * (d.data + d.header)) / x.links[0].rate]
      n.step(win === 'Nobody' ? 'A tie' : `${win} win${win === 'Packets' ? '' : 's'} here`, `Both pay ${time(shared)} for the bits and the wires. The circuit adds its set-up, once. Packets add their headers and ${d.hops - 1} packet times, and the headers grow with the message.`, [steps, formula([['c', T`\text{circuit: } ${texTime(d.setup)}`], ['p', T`\text{packets: } ${num(heads)} + ${num(pipe)} = ${texTime(heads + pipe)}`]]), plot], { result: win === 'Nobody' ? 'equal' : `${win.toLowerCase().replace('the ', '')} by ${time(Math.abs(x.packet - x.circuit.landed))}` })
      return n.done()
    },
  }),
  /** On-off sources: count by the peak, or by the average. */
  peak: view<{ link: number; peak: number; on: number; off: number }>({
    make: (d) => {
      const cycle = d.on + d.off
      const without = Math.floor(d.link / d.peak)
      const withBuffer = Math.floor((d.link * cycle) / (d.peak * d.on))
      const n = net('How many sources fit?')
      const plot = (sources: number, buffer: boolean): PlotPanel => {
        const steps: [number, number][] = [0, 1, 2].flatMap((c): [number, number][] => [[c * cycle, sources * d.peak], [c * cycle + d.on, sources * d.peak], [c * cycle + d.on, 0], [(c + 1) * cycle, 0]])
        return { kind: 'plot', id: 'rate', title: buffer ? 'With a buffer' : 'Without a buffer', x: { label: 'time', min: 0, max: 3 * cycle }, y: { label: 'Mbps', min: 0, max: Math.ceil((1.15 * withBuffer * d.peak) / 10) * 10 }, lines: [{ id: 'in', name: 'coming in', points: steps, tone: 'now' }, ...(buffer ? [{ id: 'out', name: 'going out', points: [[0, d.link], [3 * cycle, d.link]] as [number, number][] }] : [])], marks: [{ id: 'cap', axis: 'y', at: d.link, label: `link ${d.link}` }] }
      }
      n.step('One source', `${d.off ? `On for ${d.on} and off for ${d.off}: it talks ${d.on} of every ${cycle} units,` : 'It never stops talking,'} at ${d.peak} Mbps. In the worst case all sources talk at the same time.`, [plot(1, false)])
      n.step('No buffer: count peaks', `What does not fit at this moment is lost. So the sum of the peaks may not pass ${d.link}.`, [plot(without, false), formula([['a', T`\frac{\text{link}}{\now{\text{peak}}} = \frac{${d.link}}{${d.peak}} = ${num(d.link / d.peak, 2)}`]])], { result: `${many(without, 'source')} without a buffer` })
      n.step('With a buffer: the hill fills the valley', d.off ? 'What does not fit now waits, and leaves while everybody is silent. Only the long run counts.' : 'What does not fit would wait for a silent moment. There is none, so the average is the peak.', [plot(withBuffer, true), formula([['m', T`\text{average} = ${d.peak} \times \frac{${d.on}}{${d.on} + ${d.off}} = ${num((d.peak * d.on) / cycle, 2)}`]])])
      n.step('Count averages', `One more source would bring in more than the link carries away, and the queue would grow for ever.`, [plot(withBuffer, true), formula([['m', T`\text{average} = ${num((d.peak * d.on) / cycle, 2)}`], ['b', T`\frac{\text{link}}{\now{\text{average}}} = \frac{${d.link}}{${num((d.peak * d.on) / cycle, 2)}} ${withBuffer * d.peak * d.on === d.link * cycle ? '=' : T`\to`} ${withBuffer}`]])], { result: `${many(withBuffer, 'source')} with a buffer` })
      return n.done()
    },
  }),
  /** The queue, tick by tick. */
  queue: view<{ tries: string[]; out: number; free?: boolean }>({
    controls: (d) => [...(d.free || d.tries.length > 1 ? [{ kind: 'text' as const, key: 'in', label: 'Arrivals', tries: d.tries, max: 30 }] : []), ...(d.free ? [number('out', 'Packets sent in a tick', 1, 9, d.out)] : [])],
    make: (d, input) => {
      const text = input.in ?? d.tries[0]
      const arrive = text.trim().split(/[\s,]+/).map(Number)
      if (!arrive.length || arrive.length > 8 || arrive.some((a) => !Number.isInteger(a) || a < 0 || a > 12)) throw new Error('Write 1 to 8 whole numbers from 0 to 12, with spaces between them.')
      const out = input.out === undefined ? d.out : whole(input, 'out', 1, 9)
      const q = backlog(arrive, out)
      const most = Math.max(...q.map((x) => x.left + x.sent), out)
      const n = net('The queue')
      const rows = (upTo: number): TablePanel => ({ kind: 'table', id: 'ticks', cols: ['Tick', 'In', 'Out', 'Left'], rows: q.map((x, i) => ({ id: `t${i}`, cells: [String(i + 1), String(x.arrive), i <= upTo ? String(x.sent) : '', i <= upTo ? String(x.left) : ''], tone: i === upTo ? 'now' : undefined })) })
      const cells = (count: number, going: number): BitsPanel => ({ kind: 'bits', id: 'box', rows: [{ id: 'q', cells: Array.from({ length: most }, (_, i) => ({ v: i < count ? '■' : '', tone: i < going ? ('now' as const) : i < count ? ('seen' as const) : undefined })) }], ranges: going ? [{ id: 'go', row: 'q', from: 0, to: going - 1, label: 'leave', side: 'under' }] : [] })
      let before = 0
      q.forEach((x, i) => {
        const here = before + x.arrive
        n.step(`Tick ${i + 1}: ${x.left} left`, `${before} waited and ${x.arrive} came: ${here}. The link takes ${out}. ${here < out ? `It could send ${out - here} more, but that chance is gone: it is not saved for later.` : here === out ? 'Exactly enough.' : `${x.left} must wait for the next tick.`}`, [cells(here, x.sent), rows(i), formula([['a', T`q = \max(0,\; ${before} + ${x.arrive} - ${out}) = \now{${x.left}}`]])])
        before = x.left
      })
      const sum = q.reduce((s, x) => s + x.left, 0)
      n.step('The average', `Add the last column and divide by the ${many(q.length, 'tick')}.`, [cells(before, 0), { ...rows(q.length), rows: rows(q.length).rows.map((r) => ({ ...r, tones: [undefined, undefined, undefined, 'done' as Tone] })) }, formula([['a', T`\frac{${q.map((x) => x.left).join(' + ')}}{${q.length}} = \now{${num(sum / q.length, 2)}}`]])], { result: num(sum / q.length, 2) })
      return n.done()
    },
  }),
  /** Places reserved, or shared and hoped for. */
  places: view<{ link: number; each: number; users: number; talk: number; free?: boolean }>({
    controls: (d) => (d.free ? [number('users', 'Users', 5, 60, d.users)] : []),
    make: (d, input) => {
      const users = input.users === undefined ? d.users : whole(input, 'users', 5, 60)
      const room = Math.floor(d.link / d.each)
      const p = d.talk / 100
      const over = (u: number) => moreThan(room, u, p)
      const odds = over(users)
      const say = odds === 0 ? 'never' : odds >= 0.01 ? `${num(100 * odds, 1)}% of the time` : `about once in ${Number((1 / odds).toPrecision(2)).toLocaleString('en-US')} looks`
      const most = 60
      const plot: PlotPanel = { kind: 'plot', id: 'odds', title: `More than ${room} talk at once`, x: { label: 'users', min: 0, max: most }, y: { label: '% of the time', min: 0, max: Math.max(1, Math.ceil(100 * over(most))) }, lines: [{ id: 'l', points: Array.from({ length: 13 }, (_, i): [number, number] => [i * 5, +(100 * over(i * 5)).toFixed(4)]) }], points: [{ id: 'you', x: users, y: +(100 * odds).toFixed(4), label: `${users} users`, tone: 'now', drag: 'users' }], marks: [{ id: 'room', axis: 'x', at: room, label: 'reserved' }] }
      const dots = (busy: number): BitsPanel => ({ kind: 'bits', id: 'slots', rows: [{ id: 's', cells: Array.from({ length: room }, (_, i) => ({ v: i < busy ? '■' : '', tone: i < busy ? ('seen' as const) : undefined })) }] })
      const mean = Math.round(users * p)
      const n = net('Reserve or share?')
      n.step(`Reserved: ${many(room, 'place')}`, `A link of ${speed(d.link)} has ${room} places of ${speed(d.each)}. ${users > room ? `The other ${users - room} users are turned away, even when the places are silent.` : 'Every user gets one.'}`, [dots(room), formula([['r', T`\frac{${num(d.link)}}{${num(d.each)}} = ${room}`]])])
      n.step('But who is talking?', `Each user sends only ${d.talk}% of the time. Of ${users} users ${users * p < 1 ? 'fewer than one talks' : `about ${mean} ${mean === 1 ? 'talks' : 'talk'}`} at one moment. The rest of the reserved link would be empty.`, [dots(Math.min(room, mean)), formula([['m', T`${users} \times ${num(p)} = ${num(users * p)}`]])])
      const one = room + 1
      if (users > room) n.step(`Exactly ${one} talk`, `One certain group of ${one} talks and the other ${users - one} are silent: multiply their chances. Any ${one} of the ${users} may be that group, so count the groups too.`, [dots(room), formula([['m', T`\now{\tbinom{${users}}{${one}}} \times ${num(p)}^{${one}} \times ${num(1 - p)}^{${users - one}}`]])])
      n.step(users > room ? 'Shared: a small risk' : 'Shared: no risk here', users <= room ? `Even when all ${users} talk, there is room. Sharing costs nothing, and more users could join.` : `Add this for every number above ${room}. More than ${room} of ${users} talk together ${say}. Then the extra packets wait for a moment. Nobody was turned away.`, [plot, formula([['m', T`P(k) = \tbinom{${users}}{k}\,${num(p)}^k\,${num(1 - p)}^{${users} - k}`], ['s', users > one ? T`\now{P(k > ${room})} = P(${one}) + \dots + P(${users})` : users === one ? T`\now{P(k > ${room})} = P(${one})` : T`\now{P(k > ${room})} = 0`]])], { result: odds === 0 ? 'no risk' : odds < 0.01 ? `less than 1% risk` : `${num(100 * odds, 1)}% risk` })
      return n.done()
    },
  }),
  /** Act 6 of the big scene: strangers in front of us. */
  shared: view({
    make: () => {
      const strangers: Packet[] = ['X1', 'X2'].map((name) => ({ name, bits: REQUEST[0].bits, at: HOME_LINKS[0].prop + REQUEST[0].bits / HOME_LINKS[0].rate, from: 1, to: 1, stranger: true }))
      const all = [...strangers, ...REQUEST]
      const [alone, busy] = [arrivals(REQUEST, run(REQUEST, HOME_LINKS)), arrivals(all, run(all, HOME_LINKS)).slice(2)]
      const line = run(all, HOME_LINKS).filter((h) => h.link === 1)
      const rows = (upTo: number): TablePanel => ({ kind: 'table', id: 'q', title: 'The link from R1 to R2', cols: ['Packet', 'Waits, ms', 'Leaves at'], rows: line.map((h, i) => ({ id: all[h.packet].name, cells: [all[h.packet].name, i <= upTo ? num(h.start - h.ready) : '', i <= upTo ? num(h.sent) : ''], tone: i === upTo ? 'now' : all[h.packet].stranger ? 'gone' : undefined })) })
      const map = (packets: MapPacket[], note?: string) => world({ only: ['home', 'r1', 'resolver', 'r2', 'server'], packets, notes: note ? { r1: note } : {} })
      const n = net('Other people’s packets')
      n.step('Two strangers are first', 'Two packets of other people reach R1 just before ours, and they want the same slow link. A link serves whoever is in front.', [map([{ id: 'X1', at: ['r1', 'r2', 0.2], name: 'X1', tone: 'seen' }, { id: 'P1', at: 'r1', name: 'P1', tone: 'now' }], 'X2 waits too'), rows(1)])
      n.step('Ours stand behind them', `P1 waits ${num(line[2].start - line[2].ready)} ms now. Alone it did not wait at all.`, [map([{ id: 'X1', at: 'r2', name: 'X1', tone: 'seen' }, { id: 'P1', at: ['r1', 'r2', 0.2], name: 'P1', tone: 'now' }], 'P2, P3 wait'), rows(2)])
      n.step('Everyone behind them waits longer', `P2 and P3 wait ${and(line.slice(3).map((h) => num(h.start - h.ready)))} ms: ${num(busy[0] - alone[0])} more than without the strangers.`, [map([{ id: 'P1', at: ['r2', 'server', 0.5], name: 'P1', tone: 'seen' }, { id: 'P3', at: ['r1', 'r2', 0.2], name: 'P3', tone: 'now' }]), rows(4)])
      n.step('Same wires, later arrival', `Ours land at ${and(busy.map((x) => num(x)))} ms instead of ${and(alone.map((x) => num(x)))}. No wire changed. Of the four delays only queuing depends on other people.`, [map([{ id: 'P3', at: 'server', name: 'P3', tone: 'now' }]), rows(5)], { result: `${num(busy[2] - alone[2])} ms later` })
      return n.done()
    },
  }),
}
