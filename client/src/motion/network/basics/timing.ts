/* Chapter 1, lessons 3 and 4: one packet on one link, then many packets over many links. */
import { view, type Views } from '../../compiler/view.ts'
import { net, type PlotPanel, type Tone } from '../picture.ts'
import { arrivals, bitsOnWire, cut, parts, run, waiting, type Hop, type Link, type Packet } from '../rules/delay.ts'
import { LINKS as WORLD, world, type Name as Place } from '../world.ts'
import { and, chain, choice, formula, many, num, number, row, spaceTime, speed, texTime, time, whole, type Stop } from './shared.ts'

const T = String.raw
const PAIR: Stop[] = [{ id: 'a', name: 'A', part: 'host' }, { id: 'b', name: 'B', part: 'host' }]

/* ---------------------------------------------- one packet, one link */

export interface OneLink {
  bytes: number
  mbps: number
  km: number
  /** Speed of the signal in m/s, in units of 10^8. */
  v?: number
  names?: [string, string]
  /** The reader may change these. */
  free?: ('bytes' | 'mbps' | 'km')[]
}
const linkControls = (d: OneLink) =>
  (d.free ?? []).map((k) =>
    k === 'bytes' ? choice('bytes', 'Packet', [d.bytes / 2, d.bytes, d.bytes * 2].map((x) => [String(x), `${x} B`]), String(d.bytes)) : k === 'mbps' ? choice('mbps', 'Rate', [d.mbps / 2, d.mbps, d.mbps * 2].map((x) => [String(x), speed(x)]), String(d.mbps)) : choice('km', 'Distance', [d.km / 2, d.km, d.km * 2].map((x) => [String(x), `${x} km`]), String(d.km)),
  )
const readLink = (d: OneLink, input: Record<string, string>) => ({ bytes: Number(input.bytes ?? d.bytes), mbps: Number(input.mbps ?? d.mbps), km: Number(input.km ?? d.km), v: d.v ?? 2 })
/** Bits, and the link in bits per ms and ms. */
const physics = (x: { bytes: number; mbps: number; km: number; v: number }) => ({ bits: 8 * x.bytes, link: { rate: 1000 * x.mbps, prop: x.km / (100 * x.v) } as Link })
const pair = (d: OneLink): Stop[] => PAIR.map((s, i) => ({ ...s, name: d.names?.[i] ?? s.name }))

/* --------------------------------------------- many packets, many links */

export interface Path {
  /** Bits of each packet, or `n` equal ones of `bits`. */
  sizes?: number[]
  n?: number
  bits?: number
  /** One link after another; `hops` equal ones of `link` when left out. */
  links?: { mbps: number; ms: number }[]
  hops?: number
  link?: { mbps: number; ms: number }
  /** Thinking time in each router, ms. */
  proc?: number
  /** The reader sets the number of packets and links. */
  free?: boolean
}
function readPath(d: Path, input: Record<string, string>) {
  const n = d.free ? whole(input, 'n', 1, 6) : (d.n ?? 1)
  const h = d.free ? whole(input, 'h', 1, 4) : (d.hops ?? 1)
  const packets: Packet[] = (d.sizes ?? Array.from({ length: n }, () => d.bits!)).map((bits, i) => ({ name: `P${i + 1}`, bits }))
  const links: Link[] = (d.links ?? Array.from({ length: h }, () => d.link!)).map((l) => ({ rate: 1000 * l.mbps, prop: l.ms }))
  return { packets, links, proc: d.proc ?? 0 }
}

const tones = (packet: number) => (h: Hop): Tone | undefined => (h.packet === packet ? 'now' : 'seen')

/** Time of a message cut in pieces of x bytes, over h equal links, in byte times. */
const cost = (m: number, head: number, h: number, x: number) => {
  const p = cut(m, x, head)
  const all = run(p, Array.from({ length: h }, () => ({ rate: 8, prop: 0 })))
  return Math.max(...arrivals(p, all))
}

const HOME: Place[] = ['home', 'r1', 'r2', 'server']
const homeStops: Stop[] = [{ id: 'home', name: 'Home', part: 'router' }, { id: 'r1', name: 'R1', part: 'router' }, { id: 'r2', name: 'R2', part: 'router' }, { id: 'server', name: 'Server', part: 'server' }]
/** The three long links of the course's network. */
export const HOME_LINKS: Link[] = HOME.slice(1).map((b, i) => {
  const l = WORLD.find((x) => x.a === HOME[i] && x.b === b)!
  return { rate: 1000 * l.mbps, prop: l.ms }
})
const label = (l: Link) => `${speed(l.rate / 1000)} · ${time(l.prop)}`
const LABELS = Object.fromEntries(HOME.slice(1).map((b, i) => [`${HOME[i]}>${b}`, { label: label(HOME_LINKS[i]) }]))
/** Three packets of 1250 bytes, headers included. */
export const REQUEST: Packet[] = [1, 2, 3].map((i) => ({ name: `P${i}`, bits: 10_000 }))

/** The packets on the map at time t: the one picture that belongs to one moment of the space-time picture. */
function onMap(packets: Packet[], hops: Hop[], t: number, now?: number) {
  return packets.flatMap((p, k) => {
    const own = hops.filter((h) => h.packet === k)
    const last = own.at(-1)!
    const h = own.find((x) => t < x.landed)
    const at = !h ? HOME[last.link + 1] : t <= h.start ? HOME[h.link] : ([HOME[h.link], HOME[h.link + 1], +Math.min(0.95, (t - h.start) / (h.landed - h.start)).toFixed(3)] as [string, string, number])
    return [{ id: p.name, at, name: p.name, tone: (k === now ? 'now' : 'seen') as Tone }]
  })
}

export const timing: Views = {
  /** Tt and Tp, measured on one packet and one link. */
  link: view<OneLink>({
    controls: linkControls,
    make: (d, input) => {
      const x = readLink(d, input)
      const { bits, link } = physics(x)
      const p: Packet[] = [{ name: 'P', bits }]
      const [h] = run(p, [link])
      const stops = pair(d)
      const pic = (now: number, braces: 0 | 1 | 2) => spaceTime(stops, [link], p, [h], { now, tone: () => 'now', braces: [...(braces > 0 ? [{ id: 'tt', lane: 'a', from: 0, to: h.sent, label: 'Tt', side: 'left' as const }] : []), ...(braces > 1 ? [{ id: 'tp', lane: 'b', from: h.sent, to: h.landed, label: 'Tp', side: 'right' as const }] : [])] })
      const tt = (now = false) => T`T_t = ${now ? T`\now{\frac{L}{R}}` : T`\frac{L}{R}`} = \frac{${bits}}{${num(x.mbps)} \times 10^6} = ${texTime(h.sent)}`
      const tp = (now = false) => T`T_p = ${now ? T`\now{\frac{d}{v}}` : T`\frac{d}{v}`} = \frac{${num(x.km)} \times 10^3}{${x.v} \times 10^8} = ${texTime(link.prop)}`
      const n = net('One packet, one link')
      n.step('The first bit leaves', `${stops[0].name} has ${x.bytes} bytes, that is ${bits} bits, and the link takes ${speed(x.mbps)}. Bits enter it one after another.`, [pic(0, 0), formula([['tt', 'T_t = \\,?']])])
      n.step('The last bit leaves', `R bits go in each second, so L bits need L / R. Until now ${stops[0].name} was busy. This is the transmission delay.`, [pic(h.sent, 1), formula([['tt', tt(true), 'time.brace.tt']])])
      n.step('The last bit lands', `It still had to travel d metres at v metres per second. This is the propagation delay. It does not depend on the size or the rate.`, [pic(h.landed, 2), formula([['tt', tt()], ['tp', tp(true), 'time.brace.tp']])])
      n.step('Add the two', `A packet has arrived when its last bit has. That bit first waited for all the others to leave, then it travelled.`, [pic(h.landed, 2), formula([['tt', tt()], ['tp', tp()], ['sum', T`T = \now{T_t + T_p} = ${texTime(h.landed)}`]])], { result: time(h.landed) })
      return n.done()
    },
  }),
  /** How many bits a wire holds. */
  wire: view<OneLink>({
    controls: linkControls,
    make: (d, input) => {
      const x = readLink(d, input)
      const { link } = physics(x)
      const stops = pair(d)
      const forever: Packet[] = [{ name: 'P', bits: 3 * link.rate * link.prop }]
      const hops = run(forever, [link])
      const plot = (t: number, more = false): PlotPanel => ({
        kind: 'plot', id: 'held', title: 'Bits on the wire',
        x: { label: 'time, ms', min: 0, max: +(2 * link.prop).toPrecision(6) }, y: { label: 'bits', min: 0, max: Math.round(1.25 * link.rate * link.prop) },
        lines: [{ id: 'l', points: [0, 0.25, 0.5, 0.75, 1, 1.5, 2].map((k) => k * link.prop).filter((u) => u <= t + 1e-9).map((u) => [u, Math.round(bitsOnWire(hops, 0, [link], u))] as [number, number]) }],
        points: [{ id: 'p', x: t, y: Math.round(bitsOnWire(hops, 0, [link], t)), label: num(bitsOnWire(hops, 0, [link], t), 0), tone: 'now' }],
        marks: more ? [{ id: 'm', axis: 'y', at: link.rate * link.prop, label: 'R × Tp' }] : [],
      })
      const map = row(stops, { links: [`${speed(x.mbps)} · ${time(link.prop)}`], lit: 0 })
      const n = net('The wire as a pipe')
      n.step('The wire is empty', `${stops[0].name} begins to send and does not stop. How many bits are on their way before the first one lands?`, [map, plot(0)])
      n.step('Half way', `After ${time(link.prop / 2)} the first bit is in the middle of the wire. All bits sent so far are behind it.`, [map, plot(link.prop / 2)])
      n.step('The first bit lands', `It took Tp = ${time(link.prop)}. In that time R × Tp bits have left. All of them are on the wire.`, [map, plot(link.prop), formula([['b', T`\text{bits} = \now{R \times T_p}`]])])
      n.step('Now it stays full', 'For each bit that enters, one lands. The wire never holds more. This number is the bandwidth-delay product.', [map, plot(2 * link.prop, true), formula([['b', T`\text{bits} = R \times T_p`], ['v', T`= ${num(x.mbps)} \cdot 10^6 \times ${num(link.prop)} \cdot 10^{-3} = \now{${num(link.rate * link.prop)}}`]])])
      n.step('How long is one bit?', `${num(link.rate * link.prop)} bits share ${num(x.km)} km. So one bit covers v / R metres. A faster link has shorter bits.`, [map, plot(2 * link.prop, true), formula([['b', T`\text{bits} = R \times T_p`], ['v', T`= ${num(link.rate * link.prop)}`], ['w', T`\text{one bit} = \now{\frac{v}{R}} = ${num((x.v * 100) / x.mbps)}\ \text{m}`]])], { result: `${num((x.v * 100) / x.mbps)} m for each bit` })
      return n.done()
    },
  }),
  /** Average waiting against the load of a link (random arrivals). */
  load: view<{ load: number }>({
    controls: (d) => [number('load', 'Load, % of the link', 10, 95, d.load)],
    make: (_, input) => {
      const load = whole(input, 'load', 10, 95) / 100
      const wait = (i: number) => i / (1 - i)
      const curve = (to: number) => [...Array.from({ length: 16 }, (_, k) => k * 0.05), ...Array.from({ length: 19 }, (_, k) => 0.77 + k * 0.01)].filter((i) => i <= to + 1e-9).map((i): [number, number] => [Math.round(i * 100), +wait(i).toFixed(3)])
      const plot = (to: number, at?: number): PlotPanel => ({
        kind: 'plot', id: 'wait', title: 'Average wait, in packet times', x: { label: 'load, %', min: 0, max: 100, ticks: [0, 50, 100] }, y: { label: 'Tt', min: 0, max: 20 },
        lines: [{ id: 'w', points: curve(to) }],
        points: at === undefined ? [] : [{ id: to > 0.9 && at === load ? 'you' : 'p', x: Math.round(at * 100), y: +wait(at).toFixed(3), label: `${num(wait(at), 1)} Tt`, tone: 'now', drag: 'load' }],
        marks: [{ id: 'full', axis: 'x', at: 100, label: 'full' }],
      })
      const n = net('Load and waiting')
      n.step('What is the load?', 'Packets come at a per second and each has L bits. The link is asked to carry L × a bits per second, and it can carry R.', [plot(0), formula([['i', T`I = \now{\frac{L\,a}{R}}`]])])
      n.step('Waiting feeds itself', 'Arrivals are random. A packet stays W + Tt, and a × (W + Tt) others come in that time. So that many are there on average, and a new one waits Tt for each of them.', [plot(0), formula([['i', T`W = \now{a\,(W + T_t)}\,T_t`], ['k', T`= I\,(W + T_t)`]])])
      n.step('Solve for W', 'a × Tt is the load I. W stands on both sides: take I × W to the left and divide. At 50% an average packet waits for one other.', [plot(0.5, 0.5), formula([['i', T`W\,(1 - I) = I\,T_t`], ['w', T`W = \now{\frac{I}{1 - I}}\,T_t`]])])
      n.step('Near 100%: a wall', 'From 80% to 90% the wait grows from 4 to 9 packet times. The queue has hardly any free moment left to empty itself.', [plot(0.95, 0.9), formula([['w', T`W = \frac{I}{\now{1 - I}}\,T_t`]])])
      n.step(`Your load: ${num(load * 100)}%`, `The wait is ${num(wait(load), 2)} transmission times. At 100% and above, no average exists: more comes in than goes out, and the queue only grows.`, [plot(0.95, load), formula([['i', `I = ${num(load)}`], ['w', T`W = \frac{${num(load)}}{1 - ${num(load)}}\,T_t = \now{${num(wait(load), 2)}\,T_t}`]])], { result: `${num(wait(load), 2)} Tt` })
      return n.done()
    },
  }),
  /** Packets that arrive together: the k-th waits for the k − 1 before it. */
  burst: view<{ n: number; bits: number; mbps: number }>({
    make: (d) => {
      const packets: Packet[] = Array.from({ length: d.n }, (_, i) => ({ name: `P${i + 1}`, bits: d.bits }))
      const links = [{ rate: 1000 * d.mbps, prop: 0 }]
      const hops = run(packets, links)
      const n = net('All at once')
      const rows = (upTo: number) => ({ kind: 'table' as const, id: 'waits', cols: ['Packet', 'Waits', 'Leaves'], rows: hops.map((h, i) => ({ id: `p${i}`, cells: [packets[i].name, i <= upTo ? time(h.start) : '', i <= upTo ? time(h.sent) : ''], tone: i === upTo ? ('now' as const) : i < upTo ? ('done' as const) : undefined })) })
      n.step(`${d.n} packets, one link`, `They reach the router at the same moment. Each needs ${time(hops[0].sent)} on the link.`, [rows(-1)])
      hops.forEach((h, i) => n.step(`${packets[i].name} waits ${time(h.start)}`, i === 0 ? 'Nobody is in front of it.' : `${many(i, 'packet')} in front of it, each for one Tt.`, [rows(i)]))
      const avg = hops.reduce((s, h) => s + h.start, 0) / d.n
      n.step('The average', `0, 1, … up to ${d.n - 1} times Tt: the middle of that is half of ${d.n - 1}.`, [rows(d.n), formula([['a', T`\text{wait} = \frac{0 + 1 + \dots + (N-1)}{N}\,T_t`], ['b', T`= \now{\frac{N-1}{2}\,T_t} = ${texTime(avg)}`]])], { result: time(avg) })
      return n.done()
    },
  }),
  /** The staircase: any packets over any links, with the formula read off it. */
  stairs: view<Path>({
    controls: (d) => (d.free ? [number('n', 'Packets N', 1, 6, d.n ?? 1), number('h', 'Links h', 1, 4, d.hops ?? 1)] : []),
    make: (d, input) => {
      const { packets, links, proc } = readPath(d, input)
      const hops = run(packets, links, proc)
      const [n, h] = [packets.length, links.length]
      const stops = chain(h - 1)
      const land = arrivals(packets, hops)
      const equalSize = packets.every((p) => p.bits === packets[0].bits)
      const equalLinks = links.every((l) => l.rate === links[0].rate)
      const wires = links.reduce((s, l) => s + l.prop, 0)
      const slow = Math.min(...links.map((l) => l.rate))
      const big = Math.max(...packets.map((p) => p.bits))
      const pic = (upTo: number, o: { now?: number; braces?: { from: number; to: number; label: string; id: string }[]; pick?: number } = {}) => spaceTime(stops, links, packets, hops.filter((x) => x.packet <= upTo), { span: Math.max(...land), now: o.now, tone: o.pick === undefined ? () => 'seen' : tones(o.pick), braces: o.braces?.map((b) => ({ ...b, lane: 'b', side: 'right' as const })) })
      const say = net('Store and forward')
      const first = hops.filter((x) => x.packet === 0)
      say.step('P1 on the first link', `It takes ${time(first[0].sent)} to push out${links[0].prop ? ` and ${time(links[0].prop)} to cross` : ''}. ${h > 1 ? 'R1 may not send a bit of it before it has the last one: it must check the packet first.' : 'There is no router on the way.'}`, [pic(0, { now: first[0].landed, pick: 0 })])
      if (h > 1) say.step('P1 pays on every link', `Each router sends the packet out again, so it is transmitted ${h} times${proc ? `, and each router thinks for ${time(proc)}` : ''}. P1 is there at ${time(land[0])}.`, [pic(0, { now: land[0], pick: 0, braces: [{ id: 'first', from: 0, to: land[0], label: 'first packet' }] })])
      if (n > 1) {
        const second = hops.filter((x) => x.packet === 1)
        const gap = land[1] - land[0]
        say.step('P2 is right behind', h > 1 && second[0].start < first.at(-1)!.sent ? `It did not wait until P1 arrived. While P1 is on link 2, P2 is on link 1. It lands ${time(gap)} after P1.` : `It leaves as soon as the link is free, and lands ${time(gap)} after P1.`, [pic(1, { now: land[1], pick: 1, braces: [{ id: 'first', from: 0, to: land[0], label: 'first packet' }, { id: 'gap', from: land[0], to: land[1], label: time(gap) }] })])
      }
      const rest = land[n - 1] - land[0]
      if (n > 2) say.step('One lands after another', equalSize ? `All arrivals are ${time(land[1] - land[0])} apart${equalLinks ? ', one transmission' : `: one transmission on the slowest link, ${speed(slow / 1000)}. Faster links after it cannot close the gaps`}.` : `The packets differ in size. A short one catches up with the long one in front and waits for it.`, [pic(n - 1, { pick: n - 1, braces: [{ id: 'first', from: 0, to: land[0], label: 'first packet' }, { id: 'rest', from: land[0], to: land[n - 1], label: equalSize ? `N − 1 = ${n - 1} more` : 'the others' }] })])
      const total = land[n - 1]
      const lines: [string, string][] = equalSize && equalLinks
        ? [['f', T`T = \now{(N + h - 1)\,T_t}${wires ? ' + h\\,T_p' : ''}`], ...(proc ? [['g', T`+\;(h-1)\,T_{proc}`] as [string, string]] : []), ['v', T`= ${proc ? n + h - 1 : `(${n} + ${h} - 1)`} \times ${texTime(packets[0].bits / links[0].rate)}${wires ? ` + ${texTime(wires)}` : ''}${proc ? ` + ${texTime((h - 1) * proc)}` : ''} = ${texTime(total)}`]]
        : equalSize
          ? [['f', T`T = \sum \frac{L}{R_i}${wires ? T` + \sum T_{p}` : ''} + (N-1)\,\now{\frac{L}{R_{min}}}`], ['v', T`= ${texTime(land[0])} + ${n - 1} \times ${texTime(packets[0].bits / slow)} = ${texTime(total)}`]]
          : [['f', T`T = \frac{\text{all bits}}{R} + (h-1)\,\now{\frac{L_{max}}{R}}${wires ? ' + h\\,T_p' : ''}`], ['v', T`= ${texTime(packets.reduce((s, p) => s + p.bits, 0) / slow)} + ${h - 1} \times ${texTime(big / slow)}${wires ? ` + ${texTime(wires)}` : ''} = ${texTime(total)}`]]
      say.step('Read the time off the picture', equalSize ? `The first packet pays all ${many(h, 'link')}. ${n > 1 ? `The other ${n - 1} add one ${equalLinks ? '' : 'slowest '}transmission each, ${time(rest)} together.` : 'There is no other.'}${wires ? ' The wires are paid once: they shift the whole stream.' : ''}` : 'All bits must leave the last router, and the largest packet delays the stream once more on each earlier link.', [pic(n - 1, { braces: [{ id: 'first', from: 0, to: land[0], label: 'first packet' }, ...(n > 1 ? [{ id: 'rest', from: land[0], to: total, label: equalSize ? `N − 1 = ${n - 1} more` : 'the others' }] : [])] }), formula(lines)], { result: time(total) })
      return say.done()
    },
  }),
  /** The same file in few or many pieces. Sizes in bytes; the rate moves one byte per µs. */
  race: view<{ data: number; header: number; pieces: number[]; hops: number }>({
    problems: (d) => d.pieces.filter((k) => d.data % k).map((k) => `${d.data} bytes do not divide into ${k} pieces`),
    make: (d) => {
      const stops = chain(d.hops - 1)
      const links = Array.from({ length: d.hops }, () => ({ rate: 8000, prop: 0 }))
      const runs = d.pieces.map((k) => {
        const p = cut(d.data, d.data / k, d.header)
        const hops = run(p, links)
        return { k, p, hops, end: Math.max(...arrivals(p, hops)), size: d.data / k + d.header }
      })
      const span = Math.max(...runs.map((r) => r.end))
      const n = net('How many pieces?')
      const table = (upTo: number) => ({ kind: 'table' as const, id: 't', cols: ['Pieces', 'Packet', 'Time'], rows: runs.map((r, i) => ({ id: `k${r.k}`, cells: [String(r.k), `${num(r.size)} B`, i <= upTo ? time(r.end) : '?'], tone: i === upTo ? ('now' as const) : i < upTo ? ('seen' as const) : undefined })) })
      const cutTime = (k: number, size: number) => formula([['f', T`(N + h - 1)\left(\tfrac{M}{N} + H\right)`], ['v', T`= ${k + d.hops - 1} \times ${num(size)} = \now{${num((k + d.hops - 1) * size)}}\ \text{B}`]])
      runs.forEach((r, i) =>
        n.step(r.k === 1 ? 'One big packet' : `${r.k} packets`, r.k === 1 ? d.hops === 1 ? 'One link, one transmission, one header.' : `It is sent ${d.hops} times, one link after another. While a link carries it, the other ${d.hops === 2 ? 'link stands' : `${d.hops - 1} links stand`} idle.` : d.hops === 1 ? `The same data and ${r.k} headers. No second link could work at the same time, so cutting gains nothing.` : `${r.k} packets, and one more packet time for each link after the first. ${r.end < runs[Math.max(0, i - 1)].end ? 'The links now work at the same time.' : `The pipeline is even fuller, but ${r.k} headers cross every link.`}`, [spaceTime(stops, links, r.p, r.hops, { id: 'time', span, tone: () => (r.k > 4 ? 'seen' : undefined) }), table(i), cutTime(r.k, r.size)]),
      )
      const best = runs.reduce((a, b) => (b.end < a.end ? b : a))
      const last = runs[runs.length - 1]
      n.step(d.hops === 1 ? 'Only one force' : 'Two forces', d.hops === 1 ? 'Cutting costs headers. It pays back only when there is a pipeline to fill, and one link is no pipeline.' : best === last ? `Of these, ${best.k} pieces win. With still more, headers would take over.` : 'Cutting fills the pipeline and costs headers. So neither the largest nor the smallest packet wins.', [spaceTime(stops, links, best.p, best.hops, { id: 'time', span, tone: () => 'done' }), { ...table(runs.length - 1), rows: table(runs.length - 1).rows.map((x) => ({ ...x, tone: x.id === `k${best.k}` ? ('done' as const) : undefined })) }, cutTime(best.k, best.size)], { result: `${many(best.k, 'piece')}, ${time(best.end)}` })
      return n.done()
    },
  }),
  /** The best payload, where header cost and pipeline cost are equal. */
  best: view<{ m: number; head: number; hops: number; at: number }>({
    controls: (d) => [choice('x', 'Data in a packet', Array.from({ length: d.m }, (_, i) => i + 1).filter((x) => d.m % x === 0 && x > 1 && x < d.m).slice(-8).map((x) => [String(x), `${x} B`]), String(d.at))],
    make: (d, input) => {
      const x = Number(input.x ?? d.at)
      const [heads, pipe] = [(v: number) => (d.m * d.head) / v, (v: number) => (d.hops - 1) * v]
      const star = Math.sqrt((d.m * d.head) / (d.hops - 1))
      const [lo, hi] = [star / 3, star * 3]
      const curve = (f: (v: number) => number): [number, number][] => Array.from({ length: 41 }, (_, i) => lo * (hi / lo) ** (i / 40)).map((v) => [+v.toFixed(3), +f(v).toFixed(3)])
      const top = 1.05 * (heads(lo) + pipe(lo))
      const plot = (k: number): PlotPanel => ({
        kind: 'plot', id: 'cost', x: { label: 'data in a packet, bytes', min: 0, max: Math.ceil(hi) }, y: { label: 'extra bytes', min: 0, max: Math.ceil(top) },
        lines: [{ id: 'h', name: 'headers', points: curve(heads), dash: true }, ...(k > 0 ? [{ id: 'p', name: 'pipeline', points: curve(pipe), dash: true }] : []), ...(k > 1 ? [{ id: 's', name: 'sum', points: curve((v) => heads(v) + pipe(v)), tone: 'now' as const }] : [])],
        marks: k > 2 ? [{ id: 'star', axis: 'x', at: +star.toFixed(3), label: `best ${num(star, 1)}` }] : [],
        points: k > 3 && x >= lo && x <= hi ? [{ id: 'you', x, y: +(heads(x) + pipe(x)).toFixed(3), label: `${num(cost(d.m, d.head, d.hops, x))} B`, tone: 'now' }] : [],
      })
      const f = T`T R = \left(\frac{M}{x} + h - 1\right)(x + H)`
      const n = net('The best size')
      n.step('Small packets: many headers', `${d.m} bytes in pieces of x bytes make M / x packets, each with ${d.head} bytes of header. The smaller x, the more headers.`, [plot(0), formula([['f', f], ['e', T`= M + (h-1)H`], ['g', T`{} + \now{\frac{MH}{x}} + \dots`]])])
      n.step('Large packets: a poor pipeline', `On each of the h − 1 = ${d.hops - 1} further links the stream is delayed by one whole packet. The larger x, the longer.`, [plot(1), formula([['f', f], ['e', T`= M + (h-1)H`], ['g', T`{} + \frac{MH}{x} + \now{(h-1)x}`]])])
      n.step('The sum has a lowest point', 'One term falls and one rises. Their product is the same for every x, and two numbers with a fixed product have the smallest sum when they are equal.', [plot(2), formula([['e', T`\frac{MH}{x} = (h-1)x`]])])
      n.step('Solve for x', `The best is ${num(star, 2)} bytes of data. If it does not divide the message, try the divisors on both sides.`, [plot(3), formula([['e', T`\now{x = \sqrt{\frac{MH}{h-1}}}`], ['g', T`= \sqrt{\frac{${d.m} \times ${d.head}}{${d.hops - 1}}} = ${num(star, 2)}`]])])
      n.step(`With ${x} bytes of data`, `(${d.m / x} + ${d.hops - 1}) packets of ${x + d.head} bytes: ${num(cost(d.m, d.head, d.hops, x))} byte times. ${Math.abs(x - star) < 1e-9 ? 'No other size is faster.' : `Compare it with the sizes nearer to ${num(star, 1)}.`}`, [plot(4), formula([['e', T`x = ${num(star, 2)}`], ['s', T`x + H = ${x} + ${d.head} = \now{${x + d.head}}`]])], { result: `packet of ${x + d.head} bytes` })
      return n.done()
    },
  }),
  /** Act 3 of the big scene. */
  one: view({
    make: () => {
      const p = REQUEST.slice(0, 1)
      const hops = run(p, HOME_LINKS)
      const all = parts(hops, 0, HOME_LINKS)
      const n = net('One packet, in slow motion')
      const show = (t: number) => [world({ only: HOME, links: LABELS, packets: onMap(p, hops, t, 0) }), spaceTime(homeStops, HOME_LINKS, p, hops, { now: t, span: hops[2].landed, tone: () => 'now' })]
      n.step('Ready at the home router', `The two short links at home are behind us. One packet of ${p[0].bits} bits, headers included, starts its long way. The clock is at 0.`, show(0))
      n.step('Pushed out', `At ${speed(HOME_LINKS[0].rate / 1000)} the last bit leaves after ${time(hops[0].sent)}: transmission, L / R. The first bit is only now reaching R1.`, show(hops[0].sent))
      n.step('R1 has all of it', `The last bit needed ${time(HOME_LINKS[0].prop)} for the wire: propagation, d / v. Only now may R1 begin to send.`, show(hops[0].landed))
      n.step('A slow link', `At ${speed(HOME_LINKS[1].rate / 1000)} the same bits need ${time(hops[1].sent - hops[1].start)}, five times as long. The packet did not change, the rate did.`, show(hops[1].sent))
      const mid = (hops[1].sent + hops[1].landed) / 2
      n.step('Nobody holds it', `All ${bitsOnWire(hops, 1, HOME_LINKS, mid)} bits lie on the wire between R1 and R2. There is room for ${HOME_LINKS[1].rate * HOME_LINKS[1].prop}: rate times propagation delay.`, show(mid))
      n.step('Landed', `${time(all.transmission)} of transmission and ${time(all.propagation)} of propagation. Faster links would shorten only the first part.`, show(hops[2].landed), { result: time(hops[2].landed) })
      return n.done()
    },
  }),
  /** Act 4: all three packets, and the formula. */
  three: view({
    make: () => {
      const hops = run(REQUEST, HOME_LINKS)
      const land = arrivals(REQUEST, hops)
      const first = parts(hops, 0, HOME_LINKS)
      const mid = hops.filter((h) => h.link === 1)
      const show = (t: number, now?: number) => [world({ only: HOME, links: LABELS, packets: onMap(REQUEST, hops, t, now), notes: { r1: waiting(hops, 1, t).length ? `${waiting(hops, 1, t).length} waiting` : '' } }), spaceTime(homeStops, HOME_LINKS, REQUEST, hops, { now: t, span: land[2], tone: (h) => (h.packet === now ? 'now' : 'seen') })]
      const n = net('Three packets, one behind another')
      n.step('They leave in a row', `Each takes ${time(hops[0].sent)} on the first link, so all have left after ${time(hops[2].sent)}. P1 is already going out of R1 again.`, show(hops[2].sent, 0))
      n.step('A queue at R1', `Packets come every ${time(mid[1].ready - mid[0].ready)}, but the next link needs ${time(mid[0].sent - mid[0].start)} for each. At ${time(mid[2].ready)} P2 and P3 both wait.`, show(mid[2].ready, 2))
      n.step('The waits', `P1, P2 and P3 wait ${and(mid.map((h) => num(h.start - h.ready)))} ms. Nothing is broken. This is queuing delay.`, show(mid[2].start, 2))
      n.step('P1 lands', `${time(land[0])}, the same as when it was alone. Nobody was in front of it.`, show(land[0], 0))
      n.step('The gaps stay', `P2 lands ${time(land[1] - land[0])} later: one transmission on the slowest link. The fast link after it cannot bring them closer.`, show(land[1], 1))
      n.step('Read the formula off', `The first packet pays every link and every wire, ${time(land[0])}. Each later one adds one slowest transmission.`, [...show(land[2], 2).slice(1), formula([['f', T`T = \sum \frac{L}{R_i} + \sum T_p + (N-1)\now{\frac{L}{R_{min}}}`], ['v', T`= ${num(first.transmission)} + ${num(first.propagation)} + 2 \times ${num(land[1] - land[0])} = ${texTime(land[2])}`]])], { result: `${and(land.map((x) => num(x)))} ms` })
      return n.done()
    },
  }),
}
