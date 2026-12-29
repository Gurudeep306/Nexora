/* The space-time diagram: a row for each instruction, a column for each clock cycle. Many cycles make narrow columns; the names then stand above the rows. */
import { textWidth } from '../../layout.ts'
import { line, type Item, type Layout } from '../../network/panels/item.ts'
import type { PipePanel } from '../picture.ts'

const H = 25
const name = (t: string) => textWidth(t, 11.5, true, 600)

export const layout: Layout<PipePanel> = (steps, width) => {
  const n = steps[0].cycles
  const rows = [...new Map(steps.flatMap((s) => s.rows).map((r) => [r.id, r])).values()]
  const letters = Math.max(...steps.flatMap((s) => s.rows.flatMap((r) => r.cells.map((c) => textWidth(c.v, 11, true, 600)))), 8)
  const least = letters + 5
  const names = Math.max(...rows.map((r) => name(r.name))) + 12
  const beside = names + least * n <= width
  const left = beside ? names : 0
  const w = Math.min(46, Math.max(least, (width - left) / n))
  const x0 = left + (beside ? Math.max(0, (width - left - w * n) / 2) : Math.max(0, (width - w * n) / 2))
  const X = (c: number) => x0 + (c - 1) * w
  const row = H + (beside ? 7 : 22)
  const Y = (id: string) => 20 + rows.findIndex((r) => r.id === id) * row + (beside ? 0 : 15)
  const h = 20 + rows.length * row
  // Every number where they fit, else every second one, else every fifth.
  const every = [1, 2, 5].find((e) => textWidth(String(n), 11, true, 500) + 4 <= w * e) ?? 10
  return {
    need: left + least * n, h,
    steps: steps.map((s) => {
      const out: Item[] = []
      if (s.now !== undefined) out.push({ k: 'rect', id: 'now', cls: 'cu-now', x: X(s.now), y: 0, w, h, r: 5 })
      for (let c = 1; c <= n; c++) if (c === 1 || c % every === 0) out.push({ k: 'text', id: `t.${c}`, cls: 'nt-tick', x: X(c) + w / 2, y: 9, t: String(c), anchor: 'middle', tone: c === s.now ? 'now' : undefined })
      for (const r of s.rows) {
        const y = Y(r.id)
        out.push({ k: 'text', id: `r.${r.id}`, cls: 'cu-row-n', t: r.name, tone: r.tone, ...(beside ? { x: x0 - 10, y: y + H / 2, anchor: 'end' as const } : { x: x0, y: y - 8 }) })
        for (const c of r.cells) {
          out.push({ k: 'rect', id: `c.${r.id}.${c.at}`, cls: 'cu-stage', x: X(c.at) + 1, y, w: w - 2, h: H, r: 4, tone: c.tone, layer: c.hue as never })
          out.push({ k: 'text', id: `c.${r.id}.${c.at}.v`, cls: 'cu-stage-t', x: X(c.at) + w / 2, y: y + H / 2, t: c.v, anchor: 'middle', tone: c.tone })
        }
      }
      for (const a of s.arrows ?? []) {
        // Within one cycle (written in the first half, read in the second) it goes straight down.
        const [p, q]: [number, number][] = a.from[1] === a.to[1]
          ? [[X(a.from[1]) + w / 2, Y(a.from[0]) + H + 1], [X(a.to[1]) + w / 2, Y(a.to[0]) - 1]]
          : [[X(a.from[1]) + w - 3, Y(a.from[0]) + H / 2 + 6], [X(a.to[1]) + 3, Y(a.to[0]) + H / 2 - 6]]
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
        const [ux, uy] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]
        out.push({ k: 'path', id: `f.${a.id}`, cls: 'cu-forward', d: line(p, [q[0] - ux * 6, q[1] - uy * 6]), tone: a.tone ?? 'now' })
        out.push({ k: 'path', id: `f.${a.id}.head`, cls: 'cu-head', d: `${line([q[0] - ux * 8 - uy * 4, q[1] - uy * 8 + ux * 4], q, [q[0] - ux * 8 + uy * 4, q[1] - uy * 8 - ux * 4])}Z`, tone: a.tone ?? 'now' })
      }
      return out
    }),
  }
}

export function problems(s: PipePanel): string[] {
  const out: string[] = []
  for (const r of s.rows) {
    if (r.cells.some((c) => c.at < 1 || c.at > s.cycles)) out.push(`${r.name} has a cell outside the ${s.cycles} cycles`)
    if (new Set(r.cells.map((c) => c.at)).size < r.cells.length) out.push(`${r.name} does two things in one cycle`)
  }
  for (const a of s.arrows ?? []) for (const [id, c] of [a.from, a.to]) if (!s.rows.find((r) => r.id === id)?.cells.some((x) => x.at === c)) out.push(`the arrow ${a.id} touches ${id} in cycle ${c}, where nothing stands`)
  return out
}
