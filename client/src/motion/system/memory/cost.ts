/* What rare faults cost: the mean time of a touch, for a hard disk and for an SSD. */
import type { Control, Input } from '../../compiler/view.ts'
import type { FormulaPanel, PlotPanel } from '../../network/picture.ts'
import { system, type NetLesson, type SharedPanel } from '../picture.ts'

export interface Costs { power: number }
const DISKS: Record<string, [name: string, ns: number, say: string]> = { hdd: ['Hard disk', 8e6, '8 ms'], ssd: ['SSD', 1e5, '0.1 ms'] }
export const costControls = (d: Costs): Control[] => [
  { kind: 'choice', key: 'disk', label: 'The page comes from', options: Object.entries(DISKS).map(([k, v]): [string, string] => [k, `${v[0]}, ${v[2]}`]) },
  { kind: 'number', key: 'e', label: 'Zeros: one fault in 10…0 touches', min: 1, max: 7, value: d.power },
]
const TM = 100
export const mean = (p: number, trip: number) => (1 - p) * TM + p * trip
const n2 = (v: number) => (v >= 100 ? Math.round(v).toLocaleString('en-IN') : String(Math.round(v * 100) / 100))

export function price(_: Costs, input: Input): NetLesson {
  const e = Number(input.e)
  const [name, trip, say] = DISKS[input.disk]
  const p = 10 ** -e
  const t = mean(p, trip)
  const slow = t / TM
  const c = system('The price of rare faults')
  const log = (v: number) => Math.round(Math.log10(v) * 1000) / 1000
  const plot = (lit: boolean): PlotPanel => ({
    id: 'curve', kind: 'plot', x: { label: 'Zeros in “one fault in 10…0 touches”', min: 1, max: 7, ticks: [1, 2, 3, 4, 5, 6, 7] }, y: { label: 'Zeros in “so many times slower”', min: 0, max: 4, ticks: [0, 1, 2, 3, 4] },
    lines: Object.entries(DISKS).map(([k, v]) => ({ id: k, name: v[0], points: Array.from({ length: 25 }, (_, i): [number, number] => [1 + i / 4, log(mean(10 ** -(1 + i / 4), v[1]) / TM)]), tone: k === input.disk ? ('seen' as const) : ('gone' as const), dash: k !== input.disk })),
    points: [{ id: 'p', x: e, y: log(slow), label: `${n2(slow)}×`, tone: lit ? 'now' : 'seen', drag: 'e' }],
  })
  const rate = String.raw`\tfrac{1}{${(10 ** e).toLocaleString('en-IN').replace(/,/g, '{,}')}}`
  const tex = (v: number) => n2(v).replace(/,/g, '{,}')
  const sum = (k: number): FormulaPanel => ({
    id: 'sum', kind: 'formula',
    lines: [
      { id: 'a', tex: String.raw`T = (1 - p)\cdot t_m + p \cdot t_f` },
      ...(k > 0 ? [{ id: 'b', tex: String.raw`p\cdot t_f = ${rate} \cdot ${tex(trip)} = \now{${tex(p * trip)}\ \text{ns}}` }] : []),
      ...(k > 1 ? [{ id: 'c', tex: String.raw`T = ${tex((1 - p) * TM)} + ${tex(p * trip)} = \now{${tex(t)}\ \text{ns}}` }] : []),
    ],
  })
  const cells = (k: number): SharedPanel => ({ id: 'cells', kind: 'shared', cells: [{ id: 'm', name: 'without faults', v: `${TM} ns`, own: true }, { id: 't', name: 'on average', v: k > 1 ? `${n2(t)} ns` : '?', tone: k > 1 ? (slow > 2 ? 'bad' : 'done') : undefined }, { id: 's', name: 'so many times', v: k > 1 ? `${n2(slow)}×` : '?', own: true }] })
  c.step(`One touch in ${(10 ** e).toLocaleString('en-IN')} is a fault`, `All the others need ${TM} ns. This one needs ${say}, which is ${(trip / TM).toLocaleString('en-IN')} times as long.`, [plot(false), sum(0), cells(0)])
  c.step('Share the one long wait among all touches', `Multiply the rare thing by its huge price. Every single touch carries ${n2(p * trip)} ns of it, whether it faults or not.`, [plot(false), sum(1), cells(1)])
  c.step(`On average ${n2(t)} ns instead of ${TM}`, slow > 2 ? `With the ${input.disk === 'ssd' ? name : 'hard disk'} the program is ${n2(slow)} times slower. Pull the point to the right until the loss is small, and see how rare a fault has to be.` : `The faults are now so rare that they hardly count: ${n2((slow - 1) * 100)} % slower. That is the goal of every rule for choosing pages.`, [plot(true), sum(2), cells(2)], { result: `${n2(slow)} times as long` })
  return c.done()
}
