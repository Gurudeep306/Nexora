/* One frame more: does it always help? The curve of faults, and the two memories beside each other. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, PlotPanel } from '../../network/picture.ts'
import { system, type NetLesson } from '../picture.ts'
import { curve, readRefs, run, type Rule } from '../rules/pages.ts'
import { RULES } from './replace.ts'

export interface Compared { strings: string[]; frames: number; rules: Rule[] }
const MOST = 6
export const compareControls = (d: Compared): Control[] => [
  { kind: 'text', key: 'refs', label: 'Pages in order', tries: d.strings, max: 60 },
  { kind: 'choice', key: 'rule', label: 'Rule', options: d.rules.map((r): [string, string] => [r, RULES[r].name]) },
  { kind: 'number', key: 'n', label: 'Frames', min: 1, max: MOST - 1, value: d.frames },
]

export function compared(d: Compared, input: Input): NetLesson {
  const refs = readRefs(input.refs)
  const n = Number(input.n)
  const rule = input.rule as Rule
  const ys = curve(refs, rule, MOST)
  const [a, b] = [run(refs, n, rule).seen, run(refs, n + 1, rule).seen]
  const c = system('One frame more')
  const top = refs.length
  const plot: PlotPanel = {
    id: 'curve', kind: 'plot', beside: true, x: { label: 'Frames', min: 1, max: MOST, ticks: Array.from({ length: MOST }, (_, k) => k + 1) }, y: { label: 'Page faults', min: 0, max: top },
    lines: [...d.rules.filter((r) => r !== rule).map((r) => ({ id: r, name: RULES[r].name, points: curve(refs, r, MOST).map((y, k): [number, number] => [k + 1, y]), tone: 'gone' as const, dash: true })), { id: rule, name: RULES[rule].name, points: ys.map((y, k): [number, number] => [k + 1, y]), tone: 'seen' as const }],
    points: [{ id: 'n', x: n, y: ys[n - 1], label: `${ys[n - 1]}`, tone: 'now', drag: 'n' }, { id: 'n1', x: n + 1, y: ys[n], label: `${ys[n]}`, tone: ys[n] > ys[n - 1] ? 'bad' : 'done' }],
  }
  const plural = (k: number) => `${k} frame${k > 1 ? 's' : ''}`
  let [fa, fb] = [0, 0]
  refs.forEach((r, i) => {
    const [x, y] = [a[i], b[i]]
    fa += Number(!x.hit)
    fb += Number(!y.hit)
    const [few, more] = [x, y].map((s) => s.frames.map((f) => f.page).sort((p, q) => p - q))
    const lost = few.filter((p) => !more.includes(p))
    const row = (id: string, name: string, slots: number, s: typeof x, pages: number[], bad: number[]) => ({ id, name, cells: Array.from({ length: n + 1 }, (_, k) => ({ v: k < slots && pages[k] !== undefined ? String(pages[k]) : '', tone: k >= slots ? ('gone' as const) : bad.includes(pages[k]) ? ('bad' as const) : pages[k] === r.page ? (s.hit ? ('done' as const) : ('now' as const)) : undefined })) })
    const mem: BitsPanel = { id: 'two', kind: 'bits', title: 'In memory after this touch', rows: [row('few', plural(n), n, x, few, lost), row('more', plural(n + 1), n + 1, y, more, [])] }
    const line: BitsPanel = { id: 'refs', kind: 'bits', wrap: 10, rows: [
      { id: 'ref', name: 'Page', cells: refs.map((q, k) => ({ v: String(q.page), tone: k === i ? 'now' : k > i ? 'gone' : undefined })) },
      ...([['few', n, a], ['more', n + 1, b]] as const).map(([id, k, run]) => ({ id: `${id}.f`, name: plural(k), cells: refs.map((_, j) => ({ v: j <= i ? (run[j].hit ? '·' : 'F') : '', tone: j === i ? (run[j].hit ? ('done' as const) : ('bad' as const)) : undefined })) })),
    ] }
    const say = x.hit && !y.hit ? `The small memory still has ${r.page}, the larger one has sent it away.` : !x.hit && y.hit ? `The extra frame pays off: it still holds ${r.page}.` : x.hit ? 'Both have it.' : 'Both must fetch it.'
    const inside = lost.length ? ` The small memory now holds ${lost.join(' and ')}, which the larger one does not have. So it can win later.` : rule === 'fifo' ? ' So far, whatever is in the small memory is also in the larger one.' : ` Whatever is in the small memory is also in the larger one. Under ${RULES[rule].name} it always is, so more frames never hurt.`
    const last = i === refs.length - 1
    c.step(`Page ${r.page}: ${fa} faults against ${fb}`, `${say}${inside}`, [mem, plot, line], { result: last ? (fb > fa ? `${plural(n + 1)} give ${fb} faults, ${plural(n)} only ${fa}: Belady’s anomaly` : `${plural(n)}: ${fa} faults. ${plural(n + 1)}: ${fb}`) : undefined })
  })
  return c.done()
}
