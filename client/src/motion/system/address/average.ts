/* The average time of one access: pull the hit ratio, and see how little a miss may happen. */
import type { Control, Input } from '../../compiler/view.ts'
import type { FormulaPanel, PlotPanel } from '../../network/picture.ts'
import { system, type NetLesson, type SharedPanel } from '../picture.ts'

export interface Times { tlb: number; memory: number; hit: number; levels: number }
export const controls = (d: Times): Control[] => [
  { kind: 'number', key: 'h', label: 'Hits, in %', min: 0, max: 100, value: d.hit },
  { kind: 'number', key: 'k', label: 'Levels of the page table', min: 1, max: 4, value: d.levels },
]
export const emat = (d: Times, h: number, k: number) => d.tlb + d.memory + ((100 - h) / 100) * k * d.memory
const nice = (v: number) => String(Math.round(v * 10) / 10)
export function average(d: Times, input: Input): NetLesson {
  const [h, k] = [Number(input.h), Number(input.k)]
  const t = emat(d, h, k)
  const [hit, miss] = [d.tlb + d.memory, d.tlb + (k + 1) * d.memory]
  const most = d.tlb + 5 * d.memory
  const plot = (lit: boolean): PlotPanel => ({
    id: 'curve', kind: 'plot', x: { label: 'Hits in %', min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] }, y: { label: 'ns', min: 0, max: most, ticks: [0, 1, 2, 3, 4, 5].map((n) => n * d.memory) },
    lines: [1, 2, 3, 4].map((n) => ({ id: `k${n}`, name: n === 1 ? '1 level' : `${n} levels`, points: [[0, emat(d, 0, n)], [100, emat(d, 100, n)]] as [number, number][], tone: n === k ? ('seen' as const) : ('gone' as const), dash: n !== k })),
    points: [{ id: 'p', x: h, y: t, label: `${nice(t)} ns`, tone: lit ? 'now' : 'seen', drag: 'h' }],
  })
  const f = (n: number): FormulaPanel => ({
    id: 'sum', kind: 'formula',
    lines: [
      { id: 'a', tex: String.raw`\text{hit: } ${d.tlb} + ${d.memory} = ${n === 0 ? `\\now{${hit}}` : hit}` },
      ...(n > 0 ? [{ id: 'b', tex: String.raw`\text{miss: } ${d.tlb} + ${k} \cdot ${d.memory} + ${d.memory} = ${n === 1 ? `\\now{${miss}}` : miss}` }] : []),
      ...(n > 1 ? [{ id: 'c', tex: String.raw`${h / 100} \cdot ${hit} + ${Math.round(100 - h) / 100} \cdot ${miss} = \now{${nice(t)}}` }] : []),
    ],
  })
  const cells = (n: number): SharedPanel => ({ id: 'cells', kind: 'shared', cells: [{ id: 'n', name: 'without a TLB', v: `${(k + 1) * d.memory} ns`, own: true }, { id: 't', name: 'on average', v: n > 1 ? `${nice(t)} ns` : '?', tone: n > 1 ? 'done' : undefined }, { id: 'x', name: 'against bare memory', v: n > 1 ? `${Math.round((t / d.memory) * 100) / 100}×` : '?', own: true }] })
  const c = system('How long does one access take?')
  c.step(`A hit takes ${hit} ns`, `${d.tlb} ns to look into the TLB, then one trip to memory for the word itself.`, [plot(false), f(0), cells(0)])
  c.step(`A miss takes ${miss} ns`, `${d.tlb} ns were spent for nothing. Then the page table is read, ${k === 1 ? 'one trip' : `one trip for each of its ${k} levels`}, and at last the word.`, [plot(false), f(1), cells(1)])
  c.step(`On average ${nice(t)} ns`, h === 100 ? 'Every access hits. The number of levels has no effect at all, because the table is never read.' : t > (k + 1) * d.memory ? 'With so few hits the TLB makes everything slower: looking into it costs time, and it hardly ever helps.' : `${h} of 100 accesses take the short way, ${100 - h} the long one. ${h >= 95 ? 'The long way is so rare that even four levels cost little. This is why deep tables are possible.' : 'Pull the point to the right, and see how the lines of all levels come together.'}`, [plot(true), f(2), cells(2)], { result: `${nice(t)} ns` })
  return c.done()
}
