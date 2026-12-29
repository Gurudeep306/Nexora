/* A schedule: a column for each transaction, a row for each moment. An operation keeps its id, so a swap is seen as a swap. */
import type { SchedulePanel } from '../picture.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import { curve, head, missing, mono, sans, union } from './shape.ts'

const ROW = 29
const HEAD = 28

export const layout: Layout<SchedulePanel> = (steps, width) => {
  const ts = union(steps.map((s) => s.ts), (t) => t.id)
  const op = Math.max(...steps.flatMap((s) => s.ops.map((o) => mono(o.text, 12))), 26) + 14
  const name = Math.max(...steps.flatMap((s) => s.ts.map((t) => sans(t.name ?? t.id, 12.5))))
  const rows = Math.max(...steps.map((s) => s.ops.length))
  const least = Math.max(op, name) + 8
  const col = Math.min(150, Math.max(least, (width - 22) / ts.length))
  const left = Math.max(0, (width - 22 - col * ts.length) / 2) + 22
  const x = (t: string) => left + (ts.indexOf(t) + 0.5) * col
  const y = (i: number) => HEAD + (i + 0.5) * ROW
  const h = HEAD + rows * ROW + 6
  return {
    need: 22 + least * ts.length, h,
    steps: steps.map((s) => {
      const out: Item[] = []
      for (const t of s.ts) {
        out.push({ k: 'path', id: `t.${t.id}.life`, cls: 'nt-life', d: line([x(t.id), HEAD - 4], [x(t.id), h - 2]) })
        out.push({ k: 'text', id: `t.${t.id}`, cls: 'db-tx', x: x(t.id), y: 10, t: t.name ?? t.id, anchor: 'middle', tone: t.tone })
      }
      s.ops.forEach((_, i) => out.push({ k: 'text', id: `time.${i}`, cls: 'nt-tick', x: left - 8, y: y(i), t: String(i + 1), anchor: 'end' }))
      const row = new Map(s.ops.map((o, i) => [o.id, i]))
      const tx = new Map(s.ops.map((o) => [o.id, o.t]))
      const texts: Item[] = []
      for (const o of s.ops) {
        const [cx, cy] = [x(o.t), y(row.get(o.id)!)]
        texts.push({ k: 'rect', id: `o.${o.id}`, cls: 'db-opn', x: cx - op / 2, y: cy - 11, w: op, h: 22, r: 5, tone: o.tone }, { k: 'text', id: `o.${o.id}.t`, cls: 'db-opn-t', x: cx, y: cy, t: o.text, anchor: 'middle', tone: o.tone })
      }
      out.push(...texts)
      for (const a of s.arrows ?? []) {
        const [i, j] = [row.get(a.a), row.get(a.b)]
        if (i === undefined || j === undefined) continue
        const [ax, bx] = [x(tx.get(a.a)!), x(tx.get(a.b)!)]
        const id = `a.${a.a}>${a.b}`
        const dir = bx > ax ? 1 : -1
        // Between two columns: from the inner side of one to the inner side of the other.
        const p: Pt = [ax + (dir * op) / 2, y(i)]
        const q: Pt = [bx - dir * (op / 2 + 1), y(j)]
        const m = Math.max(8, Math.abs(q[0] - p[0]) / 2)
        out.push({ k: 'path', id, cls: 'db-arrow db-strong', tone: a.tone, d: curve(p, [p[0] + dir * m, p[1]], [q[0] - dir * m, q[1]], q) }, { k: 'path', id: `${id}.head`, cls: 'db-head', tone: a.tone, d: head([q[0] - dir * 9, q[1] - Math.sign(j - i) * 3], q) })
      }
      return out
    }),
  }
}

export function scheduleProblems(p: SchedulePanel): string[] {
  const out = missing(p.ops.map((o) => o.t), p.ts.map((t) => t.id)).map((m) => `${p.id}: an operation of ${m}, which has no column`)
  out.push(...missing((p.arrows ?? []).flatMap((a) => [a.a, a.b]), p.ops.map((o) => o.id)).map((m) => `${p.id}: an arrow names ${m}, which is not an operation`))
  if (p.ops.length > 14) out.push(`${p.id}: ${p.ops.length} operations; at most 14`)
  return out
}
