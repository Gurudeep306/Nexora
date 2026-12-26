/*
  A field of columns and rows, and rectangles painted on it: all pairs of values and the share that a condition keeps, the blocks of one
  table against the blocks of another, bars over values. Areas may lie on each other: they are drawn in their order.
*/
import type { GridAxis, GridPanel } from '../picture.ts'
import { line, type Item, type Layout } from '../../network/panels/item.ts'
import { mono, sans } from './shape.ts'

/** Lines between the cells are drawn up to this many of them. */
const FINE = 40
const ticksOf = (a: GridAxis) => a.ticks ?? []

export const layout: Layout<GridPanel> = (steps, width) => {
  const [cs, rs] = [steps.map((s) => s.cols), steps.map((s) => s.rows)]
  const nc = Math.max(...cs.map((a) => a.n))
  const nr = Math.max(...rs.map((a) => a.n))
  const side = Math.max(0, ...rs.flatMap((a) => ticksOf(a).map((t) => mono(t.label, 11)))) + 8
  const left = side + 18
  const top = (steps.some((s) => ticksOf(s.cols).length) ? 18 : 0) + 20
  const w = Math.min(width - left - 2, Math.max(nc * 34, 260), 460)
  const cw = w / nc
  const h = Math.min(nr * 30, 220)
  const rh = h / nr
  // The rows' name stands at the side, so it needs its length there.
  const name = Math.max(0, ...rs.map((a) => sans(a.name, 12, 500)))
  const high = Math.max(h, name + 4)
  const x0 = Math.max(left, (width - w + left) / 2)
  const cut = new Set<string>()
  return {
    need: left + Math.min(w, 200), h: top + high + 4,
    steps: steps.map((s) => {
      const out: Item[] = []
      const X = (c: number) => x0 + c * cw
      const Y = (r: number) => top + r * rh
      const half = sans(s.cols.name, 12, 500) / 2 + 1
      if (half * 2 > width) cut.add(s.cols.name)
      out.push({ k: 'text', id: 'cols', cls: 'db-col', x: Math.min(x0 + w / 2, width - half), y: 7, t: s.cols.name, anchor: 'middle' })
      out.push({ k: 'text', id: 'rows', cls: 'db-col', x: x0 - side - 10, y: top + h / 2, t: s.rows.name, anchor: 'middle', turn: -90 })
      let end = -Infinity
      for (const t of ticksOf(s.cols)) {
        const half = mono(t.label, 11) / 2
        if (X(t.at) - half < end + 4) continue
        end = X(t.at) + half
        out.push({ k: 'text', id: `c.${t.at}`, cls: 'nt-tick', x: X(t.at), y: top - 10, t: t.label, anchor: 'middle' })
      }
      end = -Infinity
      for (const t of ticksOf(s.rows)) {
        if (Y(t.at) < end + 13) continue
        end = Y(t.at)
        out.push({ k: 'text', id: `r.${t.at}`, cls: 'nt-tick', x: x0 - 7, y: Y(t.at), t: t.label, anchor: 'end' })
      }
      out.push({ k: 'rect', id: 'field', cls: 'db-field', x: X(0), y: Y(0), w: s.cols.n * cw, h: s.rows.n * rh, r: 3 })
      for (const a of s.areas) out.push({ k: 'rect', id: `a.${a.id}`, cls: 'db-area', x: X(a.c[0]), y: Y(a.r[0]), w: (a.c[1] - a.c[0]) * cw, h: (a.r[1] - a.r[0]) * rh, r: 2, tone: a.tone, from: a.from && `${s.id}.a.${a.from}` })
      if (s.cols.n <= FINE && cw >= 5) for (let c = 1; c < s.cols.n; c++) out.push({ k: 'path', id: `lc.${c}`, cls: 'db-slot', d: line([X(c), Y(0)], [X(c), Y(s.rows.n)]) })
      if (s.rows.n <= FINE && rh >= 5) for (let r = 1; r < s.rows.n; r++) out.push({ k: 'path', id: `lr.${r}`, cls: 'db-slot', d: line([X(0), Y(r)], [X(s.cols.n), Y(r)]) })
      for (const a of s.areas) {
        const room = (a.c[1] - a.c[0]) * cw - 4
        const fits = (t: string) => sans(t, 11.5) <= room && (a.r[1] - a.r[0]) * rh >= 14
        const t = a.label && fits(a.label) ? a.label : a.tag
        if (a.label && !t && a.tag === undefined) cut.add(a.label)
        if (t && fits(t)) out.push({ k: 'text', id: `a.${a.id}.t`, cls: 'nt-label db-area-t', x: (X(a.c[0]) + X(a.c[1])) / 2, y: (Y(a.r[0]) + Y(a.r[1])) / 2, t, anchor: 'middle', tone: a.tone })
      }
      return out
    }),
    // Read after the steps above have been placed.
    cut: [...cut],
  }
}

export function gridProblems(p: GridPanel): string[] {
  const out: string[] = []
  if (new Set(p.areas.map((a) => a.id)).size < p.areas.length) out.push(`${p.id}: two areas have one id`)
  for (const a of p.areas) if (a.c[0] < 0 || a.r[0] < 0 || a.c[1] > p.cols.n + 1e-9 || a.r[1] > p.rows.n + 1e-9 || a.c[1] <= a.c[0] || a.r[1] <= a.r[0]) out.push(`${p.id}: the area ${a.id} does not lie in the field`)
  return out
}
