/* When only a part gets faster: Amdahl's law as bars, its limit as a curve, designs with different parts, and work shared by cores. */
import { view } from '../../compiler/view.ts'
import type { LaneBar, Panel } from '../../network/picture.ts'
import { computer } from '../picture.ts'
import { num } from './time.ts'

const now = 'now' as const
/** How many times as fast the whole gets when `share` percent of the time gets `by` times as fast. */
export const amdahl = (share: number, by: number) => 100 / (100 - share + share / by)

export const part = view<{ share: number; by: number; most?: number; names?: [string, string] }>({
  controls: (d) => [
    { kind: 'number', key: 'share', label: 'share in %', min: 0, max: 100, step: 5, value: d.share },
    { kind: 'number', key: 'by', label: 'times as fast', min: 1, max: d.most ?? 20, value: d.by },
  ],
  make: (d, input) => {
    const [share, by] = [Number(input.share ?? d.share), Number(input.by ?? d.by)]
    const [fast, rest] = d.names ?? ['this part', 'the rest']
    const [b, a] = [100 - share, share / by]
    const c = computer("Amdahl's law")
    const show = (k: number): Panel[] => [
      {
        id: 'l', kind: 'lanes', span: 100, unit: '% of the old time', rows: [{ id: 'old', name: 'before' }, { id: 'new', name: 'after' }],
        bars: ([
          { id: 'ob', row: 'old', from: 0, to: b, name: rest, short: num(b), tone: 'seen' },
          { id: 'oa', row: 'old', from: b, to: 100, name: fast, short: num(share), tone: k === 0 ? now : 'done' },
          ...(k > 0 ? [{ id: 'nb', row: 'new', from: 0, to: b, name: rest, short: num(b), tone: k === 1 ? now : 'seen' } as LaneBar] : []),
          ...(k > 1 ? [{ id: 'na', row: 'new', from: b, to: b + a, name: num(a, 1), short: '', tone: k === 2 ? now : 'done' } as LaneBar] : []),
        ] as LaneBar[]).filter((x) => x.to > x.from),
      },
      { id: 'f', kind: 'formula', lines: [{ id: 'n', tex: `\\text{new} = ${k > 0 ? `${k === 1 ? `\\now{${num(b)}}` : num(b)}` : '?'} + ${k > 1 ? `${k === 2 ? `\\now{${share} \\div ${by}}` : `${share} \\div ${by}`} = ${num(b + a, 2)}` : '?'}` }, ...(k > 2 ? [{ id: 's', tex: `\\text{speedup} = \\now{100 \\div ${num(b + a, 2)} = ${num(amdahl(share, by), 2)}}` }] : [])] },
    ]
    c.step(`${share} of 100 get faster`, `Call the old time 100. In ${share} of it the part is at work that will be improved. The share always means the old time.`, show(0))
    c.step(`${num(b)} stay as they are`, 'Nothing has been done here, so this piece keeps its length.', show(1))
    c.step(`${share} become ${num(a, 2)}`, `${by} times as fast means: the same work in ${share} ÷ ${by} = ${num(a, 2)}.`, show(2))
    c.step(`100 have become ${num(b + a, 2)}`, `Old time divided by new time. ${b === 0 ? 'Everything was improved, so nothing holds it back.' : `Even with an endless speedup ${num(b)} would be left: never more than ${num(100 / b, 2)} times as fast.`}`, show(3), { result: `${num(amdahl(share, by), 2)} times as fast` })
    return c.done()
  },
})

export const limit = view<{ share: number; most: number; by: number }>({
  controls: (d) => [
    { kind: 'number', key: 'share', label: 'share in %', min: 50, max: 95, step: 5, value: d.share },
    { kind: 'number', key: 'by', label: 'times as fast', min: 1, max: d.most, value: d.by },
  ],
  make: (d, input) => {
    const [share, by] = [Number(input.share ?? d.share), Number(input.by ?? d.by)]
    const wall = 100 / (100 - share)
    const c = computer('The wall')
    const curve = Array.from({ length: d.most * 2 - 1 }, (_, i): [number, number] => [1 + i / 2, amdahl(share, 1 + i / 2)])
    const show = (k: number): Panel[] => [{
      id: 'p', kind: 'plot', x: { label: 'this part: times as fast', min: 0, max: d.most }, y: { label: 'the whole: times as fast', min: 0, max: 20, ticks: [0, 5, 10, 15, 20] },
      lines: [{ id: 'c', points: k ? curve : curve.filter(([x]) => x <= by), tone: now }],
      points: [{ id: 'at', x: by, y: amdahl(share, by), label: num(amdahl(share, by), 2), tone: now, drag: 'by' }],
      marks: k > 1 ? [{ id: 'w', axis: 'y', at: wall, label: `1 ÷ ${num(1 - share / 100, 2)} = ${num(wall, 2)}`, tone: 'bad' }] : [],
    }]
    c.step(`${by} times here, ${num(amdahl(share, by), 2)} in all`, `${share} % of the old time gets ${by} times as fast. Pull the point along.`, show(0))
    c.step('The curve becomes flat', 'At first every step helps a lot. Later the improved part is so short that nothing is left to gain there.', show(1))
    c.step(`It never passes ${num(wall, 2)}`, `The other ${num(100 - share)} % stay. 100 ÷ ${num(100 - share)} = ${num(wall, 2)}.`, show(2), { result: `The wall stands at ${num(wall, 2)}` })
    return c.done()
  },
})

/* ------------------------------------------------------ designs */

interface Designs { parts: { name: string; count: number }[]; designs: { name: string; cycles: number[] }[]; unit?: string }
export const designs = view<Designs>({
  make: (d) => {
    const total = d.designs.map((x) => x.cycles.reduce((s, c, i) => s + c * d.parts[i].count, 0))
    const c = computer('Several designs, one program')
    const show = (k: number): Panel[] => [
      { id: 't', kind: 'table', cols: ['', ...d.parts.map((p) => p.name), 'together'], rows: d.designs.map((x, i) => ({ id: `d${i}`, cells: [x.name, ...x.cycles.map((v, j) => (i < k ? num(v * d.parts[j].count) : '')), i < k ? num(total[i]) : ''], tone: i === k - 1 ? now : undefined })) },
      { id: 'l', kind: 'lanes', span: Math.ceil(Math.max(...total)), unit: d.unit ?? 'cycles', rows: d.designs.map((x, i) => ({ id: `d${i}`, name: x.name })), bars: d.designs.slice(0, k).flatMap((x, i) => { let at = 0; return x.cycles.map((v, j): LaneBar => { const from = at; at += v * d.parts[j].count; return { id: `b${i}${j}`, row: `d${i}`, from, to: at, name: num(v * d.parts[j].count), short: '', tone: j ? 'seen' : i === k - 1 ? now : 'done' } }) }) },
    ]
    d.designs.forEach((x, i) => c.step(`${x.name}: ${num(total[i])}`, `${x.cycles.map((v, j) => `${num(d.parts[j].count)} · ${num(v)}`).join(' + ')} = ${num(total[i])}.`, show(i + 1)))
    const order = d.designs.map((x, i) => ({ n: x.name, t: total[i] })).sort((p, q) => p.t - q.t)
    c.step(`${order[0].n} is the fastest`, 'The shortest bar wins. How much one part has improved says nothing before it is weighted.', show(d.designs.length + 1), { result: order.map((o) => o.n).join(' before ') })
    return c.done()
  },
})

/* ------------------------------------------------------ many cores */

export interface Shared { alone: number; shared: number; extra: number }
export const onCores = (d: Shared, n: number) => d.alone + d.shared / n + d.extra * (n - 1)
export const cores = view<Shared & { n: number; most: number }>({
  controls: (d) => [{ kind: 'number', key: 'n', label: 'cores', min: 1, max: d.most, value: d.n }],
  make: (d, input) => {
    const n = Number(input.n ?? d.n)
    const T = (k: number) => onCores(d, k)
    const best = Array.from({ length: d.most }, (_, i) => i + 1).reduce((a, b) => (T(b) < T(a) ? b : a))
    const span = Math.ceil(Math.max(...Array.from({ length: d.most }, (_, i) => T(i + 1))))
    const c = computer('Sharing the work')
    const show = (k: number): Panel[] => {
      const piece = d.shared / n
      const bars: LaneBar[] = [
        { id: 'a', row: 'k1', from: 0, to: d.alone, name: num(d.alone), short: '', tone: k === 0 ? now : 'seen' },
        ...(k > 0 ? Array.from({ length: n }, (_, i): LaneBar => ({ id: `p${i}`, row: `k${i + 1}`, from: d.alone, to: d.alone + piece, name: num(piece, 1), short: '', tone: k === 1 ? now : 'done' })) : []),
        ...(k > 1 && n > 1 && d.extra ? [{ id: 'x', row: 'k1', from: d.alone + piece, to: T(n), name: num(d.extra * (n - 1)), short: '', tone: 'bad' } as LaneBar] : []),
      ]
      return [
        { id: 'l', kind: 'lanes', span, unit: 'ns', rows: Array.from({ length: d.most }, (_, i) => ({ id: `k${i + 1}`, name: `core ${i + 1}` })), bars },
        ...(k > 2 ? [{ id: 'p', kind: 'plot' as const, x: { label: 'cores', min: 1, max: d.most, ticks: Array.from({ length: d.most }, (_, i) => i + 1) }, y: { label: 'ns', min: 0, max: span }, lines: [{ id: 'c', points: Array.from({ length: d.most }, (_, i): [number, number] => [i + 1, T(i + 1)]) }], points: [{ id: 'at', x: n, y: T(n), label: num(T(n), 1), tone: now, drag: 'n' }] }] : []),
      ]
    }
    c.step(`${num(d.alone)} ns for one core alone`, 'This part cannot be shared: each step needs the one before. All other cores wait.', show(0))
    c.step(n === 1 ? `${num(d.shared)} ns for the rest` : `${num(d.shared)} ÷ ${n} = ${num(d.shared / n, 1)} ns`, n === 1 ? 'With one core there is nobody to share with.' : 'This part is cut into equal pieces, and all cores work at the same time.', show(1))
    c.step(d.extra ? `${n - 1} · ${num(d.extra)} = ${num(d.extra * (n - 1))} ns to organise it` : 'Nothing is lost in between', d.extra ? 'Each additional core has to be told what to do, and its result has to be collected.' : 'In this example cutting and joining costs no time.', show(2))
    c.step(`${num(T(n), 1)} ns with ${n} ${n === 1 ? 'core' : 'cores'}`, d.extra ? `The pieces get shorter with each core, the organising longer. The lowest point is at ${best}.` : 'The curve falls, but never below the part that cannot be shared.', show(3), { result: `${num(d.alone)} + ${num(d.shared / n, 1)}${d.extra ? ` + ${num(d.extra * (n - 1))}` : ''} = ${num(T(n), 1)} ns` })
    return c.done()
  },
})
