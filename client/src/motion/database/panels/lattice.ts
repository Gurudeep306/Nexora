/*
  Two programs as the sides of a grid: every way through it, one step right or down at a time, is one way to mix them. A field stands
  for a pair of steps; where the two conflict it is a wall. Corners carry the number of ways that lead there.
*/
import type { LatticePanel } from '../picture.ts'
import { line, type Item, type Layout } from '../../network/panels/item.ts'
import { mono } from './shape.ts'

const R = 12
const TOP = 26

export const layout: Layout<LatticePanel> = (steps, width) => {
  const p = steps[0]
  const [m, n] = [p.across.length, p.down.length]
  const side = Math.max(...p.down.map((t) => mono(t))) + R + 8
  const least = Math.max(34, ...p.across.map((t) => mono(t) + 6))
  const cell = Math.min(62, Math.max(least, (width - side - R - 2) / m))
  const tall = Math.min(52, cell)
  const left = Math.max(0, (width - side - R - 2 - cell * m) / 2) + side
  const x = (i: number) => left + i * cell
  const y = (j: number) => TOP + R + j * tall
  return {
    need: side + least * m + R + 2,
    h: y(n) + R + 4,
    steps: steps.map((s) => {
      const out: Item[] = []
      for (const w of s.walls ?? []) out.push({ k: 'rect', id: `wall.${w.i}.${w.j}`, cls: 'db-cell db-wall', x: x(w.i) + 2, y: y(w.j) + 2, w: cell - 4, h: tall - 4, r: 4, tone: w.tone })
      for (let i = 0; i <= m; i++) out.push({ k: 'path', id: `v.${i}`, cls: 'nt-life', d: line([x(i), y(0)], [x(i), y(n)]) })
      for (let j = 0; j <= n; j++) out.push({ k: 'path', id: `h.${j}`, cls: 'nt-life', d: line([x(0), y(j)], [x(m), y(j)]) })
      s.across.forEach((t, i) => out.push({ k: 'text', id: `a.${i}`, cls: 'db-opn-t', x: x(i + 0.5), y: 10, t, anchor: 'middle' }))
      s.down.forEach((t, j) => out.push({ k: 'text', id: `d.${j}`, cls: 'db-opn-t', x: left - R - 6, y: y(j + 0.5), t, anchor: 'end' }))
      if (s.path) out.push({ k: 'path', id: 'path', cls: 'db-arrow db-strong', tone: s.pathTone ?? 'now', d: line(...s.path.map(([i, j]): [number, number] => [x(i), y(j)])) })
      for (const c of s.corners ?? []) out.push({ k: 'rect', id: `c.${c.i}.${c.j}`, cls: 'db-round', x: x(c.i) - R, y: y(c.j) - R, w: 2 * R, h: 2 * R, r: R, tone: c.tone }, { k: 'text', id: `c.${c.i}.${c.j}.t`, cls: 'db-round-t db-corner', x: x(c.i), y: y(c.j), t: c.text, anchor: 'middle', tone: c.tone })
      return out
    }),
  }
}

export function latticeProblems(p: LatticePanel): string[] {
  const out: string[] = []
  const [m, n] = [p.across.length, p.down.length]
  if (m > 5 || n > 5) out.push(`${p.id}: at most 5 steps on a side`)
  for (const c of p.corners ?? []) if (c.i > m || c.j > n) out.push(`${p.id}: there is no corner ${c.i}, ${c.j}`)
  p.path?.forEach(([i, j], k) => {
    const was = p.path![k - 1]
    if (was && i - was[0] + (j - was[1]) !== 1) out.push(`${p.id}: the path takes one step right or down at a time`)
  })
  return out
}
