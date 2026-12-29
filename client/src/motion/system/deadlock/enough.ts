/* How many pieces are always enough: the worst that can happen is that everybody has one less than it needs. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, FormulaPanel, Tone } from '../../network/picture.ts'
import { system, type NetLesson, type SharedPanel } from '../picture.ts'

export interface Shared { processes: number; each: number; pieces: number }
export const controls = (d: Shared): Control[] => [
  { kind: 'number', key: 'n', label: 'Processes', min: 2, max: 6, value: d.processes },
  { kind: 'number', key: 'k', label: 'Each needs', min: 1, max: 5, value: d.each },
  { kind: 'number', key: 'm', label: 'Pieces there are', min: 1, max: 20, value: d.pieces },
]
/** The worst case: one piece for each in turn, but nobody gets its last one while others can still take. */
export function deal(n: number, k: number, m: number): { has: number[]; free: number } {
  const has = Array.from({ length: n }, () => 0)
  let free = m
  for (let round = 1; round < k; round++) for (let i = 0; i < n && free; i++) { has[i]++; free-- }
  return { has, free }
}
export function enough(_: Shared, input: Input): NetLesson {
  const [n, k, m] = [Number(input.n), Number(input.k), Number(input.m)]
  const { has, free } = deal(n, k, m)
  const least = n * (k - 1) + 1
  const c = system('How many are always enough')
  const show = (h: number[], left: number, o: { lit?: number; ended?: number[]; stage: number; stuck?: boolean }): [BitsPanel, SharedPanel, FormulaPanel] => [
    {
      id: 'rows', kind: 'bits', title: `Each needs ${k}`,
      rows: h.map((x, i) => ({ id: `p${i}`, name: `P${i + 1}`, cells: Array.from({ length: k }, (_c, j) => ({ v: o.ended?.includes(i) ? '✓' : j < x ? '●' : '', tone: (o.ended?.includes(i) ? 'done' : j < x ? (i === o.lit ? 'now' : 'seen') : o.stuck ? 'bad' : 'gone') as Tone })) })),
    },
    { id: 'free', kind: 'shared', beside: true, cells: [{ id: 'free', name: 'still free', v: String(left), tone: o.stuck ? 'bad' : left ? 'now' : undefined }, { id: 'all', name: 'in all', v: String(m), own: true }] },
    { id: 'sum', kind: 'formula', beside: false, lines: [{ id: 'a', tex: o.stage < 1 ? String.raw`${n} \cdot (${k} - 1) = ${n * (k - 1)}` : String.raw`${n} \cdot (${k} - 1) + 1 = \now{${least}}` }] },
  ]
  const none = has.map(() => 0)
  c.step(`${m} pieces, ${n} processes, each needs ${k}`, 'A process ends only when it has all it needs, and only then it gives them back. Is there a way to get stuck?', show(none, m, { stage: 0 }))
  c.step(k === 1 ? 'Nobody can hold a piece and wait' : free || has.every((x) => x === k - 1) ? `The worst case: everybody has ${k - 1}` : 'The worst case: all are gone too early', k === 1 ? 'Whoever gets one piece has all it needs.' : `One less than needed is the worst a process can hold: it still waits, and it gives nothing back. ${free ? `${n} times ${k - 1} are ${n * (k - 1)}, and ${free} ${free === 1 ? 'is' : 'are'} left.` : 'Nothing is left.'}`, show(has, free, { stage: 0 }))
  if (!free) {
    c.step('Everybody waits for the next piece', `No piece is free, and nobody can end. With ${m} pieces a deadlock is possible. It takes ${least}: one more than the worst case can swallow.`, show(has, 0, { stage: 1, stuck: true }), { result: `${m} can fail; ${least} are always enough` })
    return c.done()
  }
  const full = has.map((x, i) => (i ? x : k))
  c.step(`${free === 1 ? 'The one' : 'One'} that is left goes to P1`, `Whoever asks first gets it. P1 has all ${k} now.`, show(full, free - 1, { lit: 0, stage: 1 }))
  const back = free - 1 + k
  c.step('P1 ends and gives everything back', `${back} ${back === 1 ? 'is' : 'are'} free now, enough for the next one, and so on. Nobody waits for ever.`, show(full.map((x, i) => (i ? x : 0)), back, { ended: [0], stage: 1 }), { result: m > least ? `${m} are always enough; ${least} would do` : m > 1 ? `${m} are always enough, and ${m - 1} would not be` : 'One is always enough' })
  return c.done()
}
