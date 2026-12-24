/* Medium access, chapter 4: ALOHA, from one slot to the curve. The chances come from ../rules/access.ts. */
import { motion } from '../../record.ts'
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import { net, type Panel, type PlotPanel } from '../picture.ts'
import { aloha, bestP, exactlyOne, patterns, pureAloha, slottedAloha } from '../rules/access.ts'
import { and, count, given, num, tex } from './say.ts'

const LETTERS = 'ABCDEFGH'

/* -------------------------------------------- every pattern of one slot */

interface Slot {
  /** One chance for each host. */
  p: number[]
  tries?: string[]
}
function slot(d: Slot, input: Input) {
  const p = input.p ? input.p.trim().split(/\s+/).map(Number) : d.p
  if (p.some((x) => !(x >= 0 && x <= 1)) || p.length < 2 || p.length > 4) throw new Error('Write 2 to 4 chances between 0 and 1, such as 0.1 0.2 0.3')
  const all = patterns(p).sort((a, b) => a.sends.filter(Boolean).length - b.sends.filter(Boolean).length)
  const names = p.map((_, i) => LETTERS[i])
  const good = all.filter((x) => x.ok)
  const m = motion({ id: 'slot', eyebrow: 'ALOHA', title: 'Exactly one sender' })
  // One row for each pattern; a pattern is the hosts that send.
  const T = m.table('t', [...names, 'chance'], all.map((x) => [...x.sends.map((s) => (s ? 'sends' : '–')), num(x.chance, 4)]))
  const rows = T.ids()
  const mark = (pick: (x: (typeof all)[number]) => boolean, tone: 'done' | 'muted') => all.forEach((x, i) => pick(x) && T.mark(rows[i], tone))
  m.step('Everything that can happen in one slot', `Each of the ${p.length} hosts sends or stays silent: ${2 ** p.length} patterns. A row's chance multiplies one number for each host.`)
  mark((x) => !x.sends.some(Boolean), 'muted')
  m.step('Nobody sends', 'The slot passes empty. It is lost.')
  m.calm()
  mark((x) => x.sends.filter(Boolean).length > 1, 'muted')
  m.step('Two or more send', 'Their frames collide, and all of them are lost.')
  m.calm()
  mark((x) => x.ok, 'done')
  const same = p.every((x) => x === p[0])
  m.step('Exactly one sends', `One host sends and all the others stay silent. There are ${p.length} such rows, one for each host.`)
  const total = exactlyOne(p)
  m.calm()
  mark((x) => !x.ok, 'muted')
  m.step('Add the good rows', same ? `All ${p.length} rows are equal, so this is ${p.length} · p · (1 − p)${p.length === 2 ? '' : ` to the power ${p.length - 1}`}.` : 'The hosts have different chances, so there is no short formula. Add the products one by one.', { result: `${good.map((x) => num(x.chance, 4)).join(' + ')} = ${num(total, 4)}` })
  return m.done()
}

/* ------------------------------------------------------------ the best p */

interface Hill {
  hosts: number
  p?: number
}
const hill = (n: number): [number, number][] => Array.from({ length: 101 }, (_, i) => [i / 100, exactlyOne(Array.from({ length: n }, () => i / 100))])
function best(d: Hill, input: Input) {
  const hosts = given(input, 'hosts', d.hosts)
  const p = given(input, 'p', (d.p ?? 0.5) * 100) / 100
  const at = (x: number) => exactlyOne(Array.from({ length: hosts }, () => x))
  const n = net('The best p')
  const x = { label: 'p', min: 0, max: 1, ticks: [0, 0.5, 1] }
  const y = { label: 'chance of success', min: 0, max: 0.6, ticks: [0, 0.2, 0.4, 0.6] }
  const show = (points: PlotPanel['points'], marks: PlotPanel['marks'], lines: { id: string; tex: string }[]): Panel[] => [
    { id: 'hill', kind: 'plot', x, y, lines: [{ id: 'n', name: `${hosts} hosts`, points: hill(hosts) }], points, marks },
    { id: 'sum', kind: 'formula', beside: true, lines },
  ]
  const f = { id: 'f', tex: String.raw`P = n\,p\,(1-p)^{n-1}` }
  const mine = { id: 'mine', x: p, y: at(p), label: num(at(p)), drag: 'p', tone: 'now' as const }
  n.step(`Every host sends with p = ${num(p)}`, p > bestP(hosts) ? 'Most lost slots are collisions: too many send at once. Pull the point to the left.' : p < bestP(hosts) ? 'Most lost slots are empty: too few send. Pull the point to the right.' : 'This is the top: one sender on average.', show([mine], [], [f]), { result: `P = ${num(at(p))}` })
  n.step('The top is where one host sends on average', `${hosts} hosts, each with p, make np senders on average. The slope is zero at np = 1.`, show([{ ...mine, tone: 'seen' }, { id: 'top', x: bestP(hosts), y: at(bestP(hosts)), label: num(at(bestP(hosts))), tone: 'now' }], [{ id: 'best', axis: 'x', at: bestP(hosts), label: '1/n' }], [f, { id: 'd', tex: String.raw`\frac{dP}{dp} = 0 \;\Rightarrow\; \now{p = \frac{1}{n}} = ${tex(bestP(hosts))}` }]))
  n.step('How high is the top?', 'With more and more hosts it sinks towards 1/e, and never below it.', show([{ id: 'top', x: bestP(hosts), y: at(bestP(hosts)), label: num(at(bestP(hosts))), tone: 'now' }], [{ id: 'e', axis: 'y', at: 1 / Math.E, label: '1/e = 0.368' }], [f, { id: 'd', tex: String.raw`p = \frac{1}{n} = ${tex(bestP(hosts))}` }, { id: 'v', tex: String.raw`P = \left(1 - \frac{1}{n}\right)^{n-1} = \now{${tex(at(bestP(hosts)))}}` }]), { result: `best chance ${num(at(bestP(hosts)))}` })
  return n.done()
}

/* -------------------------------------------------------- the danger zone */

interface Zone {
  /** When each host starts, in frame times. */
  starts: number[]
  /** The frame that is looked at. */
  mine: number
  slotted?: boolean
  /** Offer both. */
  both?: boolean
  move?: boolean
}
function zone(d: Zone, input: Input) {
  const slotted = input.slotted ? input.slotted === 'yes' : !!d.slotted
  const starts = d.starts.map((s, i) => (i === d.mine && input.at ? Number(input.at) / 10 : s))
  const run = aloha(starts, 1, slotted)
  const me = run[d.mine]
  const names = starts.map((_, i) => LETTERS[i])
  const m = motion({ id: 'zone', eyebrow: 'ALOHA', title: slotted ? 'Slotted ALOHA' : 'Pure ALOHA' })
  const L = m.timeline('lanes', { title: 'One lane for each host; time in frame times T', lanes: ['danger', ...names] })
  const id = (i: number) => `f${i}`
  const asked = aloha(starts, 1, false)
  asked.forEach((f, i) => L.bar(names[i], f.start, f.start + 1, { id: id(i), lane: i + 1 }))
  m.mark(id(d.mine), 'active')
  m.step(`Look at the frame of ${names[d.mine]}`, 'Every host sends when it likes. All frames have the same length, one frame time T.')
  if (slotted) {
    run.forEach((f, i) => (L.s.spans![id(i)] = { lane: i + 1, start: f.start, end: f.start + 1 }))
    m.step('Every start waits for the next tick', 'A frame that is ready between two ticks waits. So two frames now overlap completely, or not at all.')
    L.bar('T', me.start - 1, me.start, { id: 'before', lane: 0, tone: 'warn' })
    m.step('Who can hit it?', `Only a frame that became ready in the same waiting time, one T before the tick. Such a frame starts on the same tick as ${names[d.mine]}.`)
  } else {
    L.bar('T before', me.from, me.start, { id: 'before', lane: 0, tone: 'warn' })
    m.step('An earlier start can hit it', 'A frame that started less than T before is still on the channel when this one begins.')
    L.bar('T after', me.start, me.to, { id: 'after', lane: 0, tone: 'warn' })
    m.step('A later start can hit it too', 'A frame that starts before this one has ended runs into its tail. So the danger lasts 2T.')
  }
  m.calm()
  m.mark(id(d.mine), me.ok ? 'done' : 'error')
  me.hits.forEach((j) => m.mark(id(j), 'error'))
  m.step(me.ok ? 'Nobody starts in the danger zone' : `${and(me.hits.map((j) => names[j]))} ${me.hits.length > 1 ? 'start' : 'starts'} in it`, me.ok ? `${names[d.mine]} survives.` : 'The frames overlap, and none of them can be read.')
  m.calm()
  run.forEach((f, i) => m.mark(id(i), f.ok ? 'done' : 'error'))
  const ok = run.filter((f) => f.ok).length
  m.step('The same test for every frame', slotted ? 'The danger zone is one T long. With Poisson traffic, the chance that nobody else starts in it is e to the power −G.' : 'The danger zone is two T long. With Poisson traffic, the chance that nobody else starts in it is e to the power −2G.', { result: `${ok} of ${count(run.length, 'frame')} ${ok === 1 ? 'survives' : 'survive'}; S = G · ${slotted ? 'e^(−G)' : 'e^(−2G)'}` })
  return m.done()
}

/* -------------------------------------------------------------- the curve */

interface Curve {
  G?: number
  /** Numbers for frames a second: Mbps and bits. */
  rate?: number
  bits?: number
}
function curve(d: Curve, input: Input) {
  const G = given(input, 'G', (d.G ?? 1) * 10) / 10
  const line = (f: (g: number) => number): [number, number][] => Array.from({ length: 61 }, (_, i) => [i / 20, f(i / 20)])
  const n = net('Throughput of ALOHA')
  const show = (o: { slotted?: boolean; points?: PlotPanel['points']; marks?: PlotPanel['marks']; lines: { id: string; tex: string }[] }): Panel[] => [
    { id: 'curve', kind: 'plot', x: { label: 'G, frames started in one T', min: 0, max: 3, ticks: [0, 0.5, 1, 2, 3] }, y: { label: 'S, frames that arrive in one T', min: 0, max: 0.4, ticks: [0, 0.1, 0.2, 0.3, 0.4] }, lines: [{ id: 'pure', name: 'pure', points: line(pureAloha) }, ...(o.slotted ? [{ id: 'slotted', name: 'slotted', points: line(slottedAloha), dash: true }] : [])], points: o.points, marks: o.marks },
    { id: 'sum', kind: 'formula', beside: true, lines: o.lines },
  ]
  const P = { id: 'p', tex: String.raw`S = G\,e^{-2G}` }
  const Q = { id: 'q', tex: String.raw`S = G\,e^{-G}` }
  n.step('G frames start, some survive', 'In one frame time, G frames start on average. Each survives when nobody else starts in its danger zone of 2T.', show({ lines: [{ id: 'p', tex: String.raw`S = \now{G} \cdot \now{e^{-2G}}` }] }))
  n.step('Little traffic, or far too much', 'With little traffic almost everything arrives, but there is little to arrive. With too much, almost everything collides.', show({ points: [{ id: 'mine', x: G, y: pureAloha(G), label: num(pureAloha(G)), drag: 'G', tone: 'now' }], lines: [P, { id: 'g', tex: String.raw`G = ${tex(G)}:\quad S = \now{${tex(pureAloha(G))}}` }] }), { result: `pure: S = ${num(pureAloha(G))}` })
  n.step('The top of pure ALOHA', 'The slope is zero at 2G = 1. At best 18.4% of the time carries a frame that arrives.', show({ points: [{ id: 'topp', x: 0.5, y: pureAloha(0.5), label: '1/(2e) = 0.184', tone: 'now' }], marks: [{ id: 'half', axis: 'x', at: 0.5, label: 'G = ½' }], lines: [P, { id: 'tp', tex: String.raw`G = \tfrac12:\quad S = \frac{1}{2e} = \now{0.184}` }] }))
  n.step('Ticks halve the danger zone', 'Slotted ALOHA has a danger zone of one T, so the exponent is −G, and the top is twice as high.', show({ slotted: true, points: [{ id: 'topp', x: 0.5, y: pureAloha(0.5), label: '0.184', tone: 'seen' }, { id: 'tops', x: 1, y: slottedAloha(1), label: '1/e = 0.368', tone: 'now' }], lines: [P, Q, { id: 'ts', tex: String.raw`G = 1:\quad S = \frac{1}{e} = \now{0.368}` }] }), { result: 'best: 18.4% pure, 36.8% slotted' })
  if (d.rate && d.bits) {
    const T = d.bits / d.rate
    n.step('From S to frames in a second', `One frame time is ${num(d.bits)} / ${num(d.rate)} = ${num(T)} µs. S counts frames in one frame time, so divide by it.`, show({ slotted: true, points: [{ id: 'mine', x: G, y: pureAloha(G), label: num(pureAloha(G)), drag: 'G', tone: 'now' }], lines: [P, { id: 'g', tex: String.raw`G = ${tex(G)}:\quad S = ${tex(pureAloha(G), 4)}` }, { id: 'sec', tex: String.raw`\frac{S}{T} = \now{${tex((pureAloha(G) / T) * 1e6, 0)}}\ \text{frames a second}` }] }), { result: `${num((pureAloha(G) / T) * 1e6, 0)} frames a second in pure ALOHA` })
  }
  return n.done()
}

/* -------------------------------------------------------------- the tries */

interface Tries {
  /** Chance of success in one try. */
  q: number
  rows?: number
}
function tries(d: Tries, input: Input) {
  const q = given(input, 'q', d.q * 100) / 100
  // A fixed sequence of dice, so that the picture is the same each time.
  let s = 11
  const dice = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648
  const rows = Array.from({ length: 200 }, () => {
    let k = 1
    while (dice() >= q) k++
    return k
  })
  const mean = (n: number) => rows.slice(0, n).reduce((a, b) => a + b, 0) / n
  const top = Math.max(4, Math.ceil((2 / q) * 1.1))
  const n = net('How many tries?')
  const lines = [{ id: 'e', tex: String.raw`E = 1 + (1-q)\,E` }]
  const show = (upto: number, f: { id: string; tex: string }[]): Panel[] => [
    { id: 'mean', kind: 'plot', x: { label: 'frames sent so far', min: 0, max: 200, ticks: [0, 50, 100, 150, 200] }, y: { label: 'tries for each frame, on average', min: 0, max: top }, lines: [{ id: 'm', name: 'mean', points: Array.from({ length: upto }, (_, i) => [i + 1, Math.min(top, mean(i + 1))]) }], marks: [{ id: 'one', axis: 'y', at: 1 / q, label: `1/q = ${num(1 / q)}` }] },
    { id: 'sum', kind: 'formula', beside: true, lines: f },
  ]
  n.step('The first ten frames', `Each try succeeds with q = ${num(q)}. Luck decides: these ten needed ${rows.slice(0, 10).join(', ')} tries.`, show(10, [{ id: 'e', tex: String.raw`E = \now{1} + \dots` }]))
  n.step('One try is always needed', `If it fails, with chance ${num(1 - q)}, everything starts again as if nothing had happened.`, show(60, [{ id: 'e', tex: String.raw`E = 1 + \now{(1-q)\,E}` }]))
  n.step('Solve for the average', 'The mean of many frames settles on this value.', show(200, [...lines, { id: 'r', tex: String.raw`q\,E = 1 \;\Rightarrow\; E = \now{\frac{1}{q}} = ${tex(1 / q)}` }]), { result: `${num(1 / q)} tries on average` })
  return n.done()
}

export const alohaViews: Views = {
  slot: view<Slot>({ controls: (d) => (d.tries ? [{ kind: 'text', key: 'p', label: 'Chances of the hosts', tries: d.tries, max: 24 }] : []), make: slot }),
  best: view<Hill>({ controls: (d) => [{ kind: 'number', key: 'hosts', label: 'Hosts', min: 2, max: 20, value: d.hosts }, { kind: 'number', key: 'p', label: 'p, in percent', min: 1, max: 99, value: Math.round((d.p ?? 0.5) * 100) }], make: best }),
  zone: view<Zone>({
    controls: (d) => [
      ...(d.both ? [{ kind: 'choice', key: 'slotted', label: 'Starts', options: [['no', 'At any time'], ['yes', 'On ticks']], value: d.slotted ? 'yes' : 'no' } as Control] : []),
      ...(d.move ? [{ kind: 'number', key: 'at', label: `${LETTERS[d.mine]} starts at, tenths of T`, min: 10, max: 40, value: Math.round(d.starts[d.mine] * 10) } as Control] : []),
    ],
    make: zone,
  }),
  curve: view<Curve>({ controls: (d) => [{ kind: 'number', key: 'G', label: 'G, in tenths', min: 1, max: 30, value: Math.round((d.G ?? 1) * 10) }], make: curve }),
  tries: view<Tries>({ controls: (d) => [{ kind: 'number', key: 'q', label: 'Chance of success, percent', min: 10, max: 90, value: Math.round(d.q * 100), step: 5 } as Control], make: tries }),
}
