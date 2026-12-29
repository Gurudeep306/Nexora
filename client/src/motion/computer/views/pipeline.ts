/* Nexora Motion, computer: the pipeline itself, its clock and its speedup. The work is done in ../pipeline/. */
import { view, type Views } from '../../compiler/view.ts'
import { clock, delayControls, numbers, speedup, split, time, type Delays } from '../pipeline/clock.ts'
import { compare, compareControls, shares, sharesControls, type Compared, type Shares } from '../pipeline/cpi.ts'
import { overlap, type Line } from '../pipeline/overlap.ts'
import { onBoard, boardControls, type OnBoard } from '../pipeline/board.ts'
import { controls, tell, type Told } from '../pipeline/run.ts'

const many = (d: Delays): [string, string][] => [...new Set([1, 4, 100, 1000, d.n ?? 100])].sort((a, b) => a - b).map((n) => [String(n), `n = ${n}`])

export const views: Views = {
  /** Work one after another, and overlapped. */
  overlap: view<Line>({
    controls: (d) => [{ kind: 'number', key: 'n', label: d.item.length > 1 ? `${d.item}s` : 'Instructions', min: 2, max: 5, value: d.n }, ...(d.k ? [{ kind: 'number' as const, key: 'k', label: 'Stages', min: 2, max: 5, value: d.stages.length }] : [])],
    make: (d, i) => overlap(d, Number(i.n), Number(i.k ?? d.stages.length)),
  }),
  /** Instructions on the five stages, a cycle a step: the board and the diagram move together. */
  board: view<OnBoard>({ controls: boardControls, make: onBoard }),
  /** Instructions that need several cycles in a stage. */
  uneven: view<Told>({ controls: (d) => controls({ ...d, table: true }), make: (d, i) => tell({ ...d, table: true }, i) }),
  clock: view<Delays>({ controls: delayControls, make: (d, i) => clock(d, numbers(i.delays), Number(i.latch)) }),
  time: view<Delays>({
    controls: (d) => [...delayControls(d), { kind: 'choice', key: 'n', label: 'Instructions', options: many(d).filter(([n]) => n !== '1'), value: String(d.n ?? 100) }],
    make: (d, i) => time(d, numbers(i.delays, 2, 6), Number(i.latch), Number(i.n)),
  }),
  speedup: view<Delays>({
    controls: (d) => [...delayControls(d), { kind: 'choice', key: 'n', label: 'Instructions', options: many(d), value: String(d.n ?? 100) }],
    make: (d, i) => speedup(d, numbers(i.delays), Number(i.latch), Number(i.n)),
  }),
  split: view<Delays>({
    controls: (d) => [...delayControls(d), { kind: 'number', key: 'at', label: 'Cut stage', min: 1, max: numbers(d.tries[0]).length, value: d.cut ?? 1 }, { kind: 'number', key: 'parts', label: 'Pieces', min: 2, max: 4, value: d.into?.length ?? 2 }],
    make: (d, i) => split(d, numbers(i.delays, 2, 6), Number(i.latch), Number(i.at) - 1, Number(i.parts)),
  }),
  /** One cycle for each instruction, and the lost ones shared among all. */
  cpi: view<Shares>({ controls: sharesControls, make: shares }),
  /** The time of one instruction on two machines, each with its own clock. */
  compare: view<Compared>({ controls: compareControls, make: compare }),
}
