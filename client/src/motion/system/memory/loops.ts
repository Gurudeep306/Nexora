/* The same table, the same additions, another order of the loops: how often does the disk run? */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel } from '../../network/picture.ts'
import { system, type FramesPanel, type NetLesson, type SharedPanel } from '../picture.ts'
import { faults, run } from '../rules/pages.ts'

export interface Looped { size: number; frames: number }
export const loopControls = (d: Looped): Control[] => [
  { kind: 'choice', key: 'by', label: 'Walk', options: [['row', 'row by row'], ['col', 'column by column']], value: 'col' },
  { kind: 'choice', key: 'per', label: 'A page holds', options: [[String(d.size), 'one row'], [String(d.size / 2), 'half a row']] },
  { kind: 'number', key: 'n', label: 'Frames', min: 1, max: 6, value: d.frames },
]
export function loops(d: Looped, input: Input): NetLesson {
  const s = d.size
  const per = Number(input.per)
  const n = Number(input.n)
  const page = (r: number, c: number) => Math.floor((r * s + c) / per)
  const walk = (by: string) => Array.from({ length: s * s }, (_, k) => (by === 'row' ? [Math.floor(k / s), k % s] : [k % s, Math.floor(k / s)]))
  const count = (by: string) => run(walk(by).map(([r, c]) => ({ page: page(r, c), write: false })), n, 'lru').seen
  const cells = walk(input.by)
  const seen = count(input.by)
  const other = faults(count(input.by === 'row' ? 'col' : 'row'))
  const total = faults(seen)
  const c = system('A table in memory, walked in two ways')
  let so = 0
  seen.forEach((x, k) => {
    const [r, col] = cells[k]
    so += Number(!x.hit)
    const was = new Map(cells.slice(0, k).map(([a, b], j) => [`${a}.${b}`, seen[j].hit]))
    const grid: BitsPanel = { id: 'grid', kind: 'bits', title: 'The table. Each number is the page it lies in', group: per < s ? per : undefined, rows: Array.from({ length: s }, (_, a) => ({ id: `r${a}`, name: `row ${a}`, cells: Array.from({ length: s }, (_, b) => ({ v: String(page(a, b)), tone: a === r && b === col ? (x.hit ? ('now' as const) : ('bad' as const)) : was.has(`${a}.${b}`) ? ('seen' as const) : undefined })) })) }
    const mem: FramesPanel = { id: 'mem', kind: 'frames', frames: Array.from({ length: n }, (_, f) => ({ id: String(f), name: String(f) })), pages: [...x.frames.map((f, j) => ({ id: String(f.page), name: String(f.page), at: j, tone: j === x.slot ? (x.hit ? ('seen' as const) : ('now' as const)) : undefined })), ...(x.victim !== undefined ? [{ id: String(x.victim), name: String(x.victim), at: x.slot, out: true, tone: 'gone' as const }] : [])] }
    const sum: SharedPanel = { id: 'sum', kind: 'shared', cells: [{ id: 'f', name: 'faults so far', v: String(so), tone: x.hit ? undefined : 'bad' }, { id: 't', name: 'touches', v: `${k + 1} of ${s * s}`, own: true }, { id: 'o', name: `${input.by === 'row' ? 'column by column' : 'row by row'} it would be`, v: String(other), own: true }] }
    const next = cells[k + 1]
    const last = k === s * s - 1
    c.step(x.hit ? `A[${r}][${col}] is there` : `A[${r}][${col}]: page ${x.page} must come`, last ? (total === other ? 'With this memory both ways cost the same. Take a frame away and compare again.' : total > other ? `The same ${s * s} additions, ${total} faults instead of ${other}. The rows lie one after the other in memory, and this loop jumps from row to row.` : `Each page is used to the end before the next one comes. The other loop needs ${other} faults for the same sum.`) : x.hit ? `It lies in page ${x.page}, which is in memory.` : `${x.victim === undefined ? `Page ${x.page} is not in memory, and a frame is free.` : `Memory is full: page ${x.victim} leaves, although ${seen.slice(k + 1).some((y) => y.page === x.victim) ? 'it is needed again' : 'nobody needs it any more'}.`}${next && page(next[0], next[1]) === x.page ? ' The next one lies in the same page.' : ' The next one lies in another page.'}`, [grid, mem, sum], { result: last ? `${total} faults, the other way ${other}` : undefined })
  })
  return c.done()
}
