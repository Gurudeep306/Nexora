/* The first idea: work that overlaps, and the time it saves. */
import { computer, type Hue, type NetLesson, type PipePanel } from '../picture.ts'
import { plural, say } from './draw.ts'

export interface Line {
  /** "Basket", "I": the rows are Basket 1, Basket 2, … */
  item: string
  stages: { v: string; name: string; hue?: Hue }[]
  n: number
  /** Give the reader the number of stages too; the stages are then S1, S2, … */
  k?: boolean
}
const TURN: Hue[] = ['io', 'control', 'alu', 'memory', 'register']

export function overlap(d: Line, n: number, k: number): NetLesson {
  const st = d.k ? Array.from({ length: k }, (_, i) => ({ v: String(i + 1), name: `stage ${i + 1}`, hue: TURN[i % 5] })) : d.stages
  const c = computer('Work that overlaps')
  const name = (i: number) => (d.item.length > 1 ? `${d.item} ${i + 1}` : `${d.item}${i + 1}`)
  const cycles = n * k
  const old: PipePanel = { id: 'old', kind: 'pipe', title: 'One after another', cycles, rows: Array.from({ length: n }, (_, i) => ({ id: `r${i}`, name: name(i), cells: st.map((s, j) => ({ at: i * k + j + 1, v: s.v, hue: s.hue })) })) }
  const over = (m: number, now?: number): PipePanel => ({ id: 'new', kind: 'pipe', title: 'Overlapped', cycles, now, rows: Array.from({ length: n }, (_, i) => ({ id: `r${i}`, name: name(i), tone: i === m - 1 && now ? 'now' : undefined, cells: i < m ? st.map((s, j) => ({ at: i + j + 1, v: s.v, hue: s.hue, tone: i + j + 1 === now ? ('now' as const) : undefined })) : [] })) })
  c.step('One after another', `${name(0)} goes through all ${k} stages before ${name(1)} begins. At every moment one stage works and the other ${k - 1} stand idle.`, [old, over(0)], { result: `${n} × ${k} = ${n * k} cycles` })
  c.step(`${name(0)} needs ${k} cycles`, `Nothing is faster for it: it still visits every stage. But look at cycle 2: ${st[0].name} is free again.`, [old, over(1, 2)], { result: `${k} cycles` })
  for (let i = 1; i < n; i++) c.step(i === 1 ? `${name(1)} starts in cycle 2` : `${name(i)} follows`, i === 1 ? `It does not wait until ${name(0)} is finished, only until ${st[0].name} is free. From now on the two are always one stage apart.` : `It comes out one cycle after ${name(i - 1)}. In cycle ${i + 1}, ${plural(Math.min(i + 1, k), 'stage')} work at the same time.`, [old, over(i + 1, i + 1)], { result: `${k} + ${i} = ${k + i} cycles` })
  const t = k + n - 1
  c.step(`${t} cycles instead of ${n * k}`, `The first needs all ${k} cycles. After it one comes out in every cycle, and there are ${n - 1} more. The longer the line, the closer the gain comes to ${k}, the number of stages.`, [old, over(n), { id: 'f', kind: 'formula', lines: [{ id: 't', tex: String.raw`\text{cycles} = k + (n - 1) = ${k} + ${n - 1} = \now{${t}}` }] }], { result: `${n * k} / ${t} = ${say((n * k) / t)} times as fast` })
  return c.done()
}
