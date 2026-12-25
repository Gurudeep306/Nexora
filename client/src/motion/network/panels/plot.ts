/* Curves on two axes. A line that gets longer from one step to the next is seen being drawn. */
import { textWidth } from '../../layout.ts'
import type { Axis, PlotPanel } from '../picture.ts'
import { line, type Item, type Layout, type Pt } from './item.ts'

const small = (t: string) => textWidth(t, 11.5, false, 600) * 1.04
const say = (v: number) => (Math.abs(v) >= 10000 ? v.toLocaleString('en-IN') : String(Math.round(v * 1000) / 1000))

/** About five round numbers over the axis. */
function ticks(a: Axis): number[] {
  if (a.ticks) return a.ticks
  const raw = (a.max - a.min) / 5
  const p = 10 ** Math.floor(Math.log10(raw))
  const by = [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw - 1e-9)!
  const out: number[] = []
  for (let v = Math.ceil(a.min / by) * by; v <= a.max + 1e-9; v += by) out.push(Math.round(v * 1e6) / 1e6)
  return out
}

export const layout: Layout<PlotPanel> = (steps, width) => {
  const s0 = steps[0]
  const yT = steps.flatMap((s) => ticks(s.y)).map(say)
  const room = Math.max(0, ...yT.map((t) => textWidth(t, 11, true, 500))) + 10
  const ends = Math.max(0, ...steps.flatMap((s) => s.lines.map((l) => (l.name ? small(l.name) + 10 : 0))))
  // The name of a line stands at its end, or above it when that costs too much width.
  const beside = ends > 0 && ends < width * 0.24
  // The last number under the axis stands half outside the frame of the curves.
  const last = Math.max(0, ...steps.map((s) => textWidth(say(ticks(s.x).at(-1) ?? 0), 11, true, 500) / 2 + 1))
  const right = Math.max(beside ? ends : 10, last)
  const top = 24
  const all = width - room - right
  // A true scale: the largest frame of the shape of the two ranges, in the middle.
  const shape = (s0.y.max - s0.y.min) / (s0.x.max - s0.x.min)
  const w = s0.square ? Math.min(all, 250 / shape) : all
  const h = s0.square ? w * shape : Math.max(150, Math.min(260, all * 0.52))
  const left = room + (all - w) / 2

  /** Where the name of a level is free of every curve of the run: over or under its line, at the left or the right end. */
  const spot = (s: PlotPanel, at: number, label: string): { x: number; dy: number; anchor?: 'end' } => {
    const X = (v: number) => left + ((v - s.x.min) / (s.x.max - s.x.min)) * w
    const Y = (v: number) => top + h - ((v - s.y.min) / (s.y.max - s.y.min)) * h
    const wide = small(label)
    const hits = (x0: number, y0: number) => {
      let n = 0
      for (const l of steps.flatMap((t) => t.lines)) for (let i = 1; i < l.points.length; i++) {
        const [[ax, ay], [bx, by]] = [l.points[i - 1], l.points[i]]
        for (let k = 0; k <= 8; k++) {
          const [x, y] = [X(ax + ((bx - ax) * k) / 8), Y(ay + ((by - ay) * k) / 8)]
          if (x > x0 - 4 && x < x0 + wide + 4 && Math.abs(y - y0) < 11) n++
        }
      }
      return n
    }
    const y = Y(at)
    const free = [[left + 6, -9], [left + 6, 10], [left + w - 4 - wide, -9], [left + w - 4 - wide, 10]].filter(([, dy]) => y + dy < top + h - 6)
    const [x, dy] = free.map((c) => ({ c, n: hits(c[0], y + c[1]) })).reduce((a, b) => (b.n < a.n ? b : a)).c
    return x > left + 6 ? { x: x + wide, dy, anchor: 'end' } : { x, dy }
  }

  return {
    need: 200, h: top + h + 40,
    steps: steps.map((s) => {
      const X = (v: number) => left + ((v - s.x.min) / (s.x.max - s.x.min)) * w
      const Y = (v: number) => top + h - ((v - s.y.min) / (s.y.max - s.y.min)) * h
      const out: Item[] = []
      for (const t of ticks(s.y)) {
        out.push({ k: 'path', id: `y.${t}`, cls: 'nt-grid', d: line([left, Y(t)], [left + w, Y(t)]) })
        out.push({ k: 'text', id: `y.${t}.t`, cls: 'nt-tick', x: left - 6, y: Y(t), t: say(t), anchor: 'end' })
      }
      let last = -Infinity
      for (const t of ticks(s.x)) {
        const half = textWidth(say(t), 11, true, 500) / 2
        if (X(t) - half < last + 5) continue
        last = X(t) + half
        out.push({ k: 'text', id: `x.${t}.t`, cls: 'nt-tick', x: X(t), y: top + h + 12, t: say(t), anchor: 'middle' })
      }
      out.push({ k: 'path', id: 'axis', cls: 'nt-axis', d: line([left, top + h], [left + w, top + h]) })
      out.push({ k: 'text', id: 'x.name', cls: 'nt-axis-t', x: left + w, y: top + h + 30, t: s0.x.label, anchor: 'end' })
      out.push({ k: 'text', id: 'y.name', cls: 'nt-axis-t', x: 0, y: 6, t: s0.y.label })
      for (const m of s.marks ?? []) {
        const pts: [Pt, Pt] = m.axis === 'y' ? [[left, Y(m.at)], [left + w, Y(m.at)]] : [[X(m.at), top], [X(m.at), top + h]]
        out.push({ k: 'path', id: m.id, cls: 'nt-mark', tone: m.tone, d: line(...pts) })
        const flip = m.axis === 'x' && X(m.at) + small(m.label) + 6 > left + w
        out.push({ k: 'text', id: `${m.id}.t`, cls: 'nt-mark-t', tone: m.tone, t: m.label, ...(m.axis === 'y' ? (({ x, dy, anchor }) => ({ x, y: Y(m.at) + dy, anchor }))(spot(s, m.at, m.label)) : { x: X(m.at) + (flip ? -6 : 6), y: top + 6, anchor: flip ? ('end' as const) : undefined }) })
      }
      const used: number[] = []
      for (const l of s.lines) {
        if (!l.points.length) continue
        const pts = l.points.map(([a, b]): Pt => [X(a), Y(b)])
        out.push({ k: 'path', id: l.id, cls: l.dash ? 'nt-curve nt-dash' : 'nt-curve', tone: l.tone, d: line(...pts) })
        if (!l.name || pts.length < 2) continue
        const [ex, ey] = pts.at(-1)!
        // Beside its line, or the next free place under it, or over it when that would reach the numbers of the axis.
        const y0 = beside ? ey : Math.max(top + 6, ey - 12)
        const y = [0, 15, 30, 45, -15, -30, -45].map((d) => y0 + d).find((v) => v <= top + h + 1 && !used.some((u) => Math.abs(u - v) < 15)) ?? y0
        used.push(y)
        const half = small(l.name)
        out.push({ k: 'text', id: `${l.id}.t`, cls: 'nt-curve-t', tone: l.tone, t: l.name, ...(beside ? { x: ex + 7, y } : { x: Math.max(left + half, Math.min(left + w, ex)), y, anchor: 'end' as const }) })
      }
      for (const p of s.points ?? []) {
        const [x, y] = [X(p.x), Y(p.y)]
        out.push({ k: 'point', id: p.id, x, y, tone: p.tone, drag: p.drag ? { key: p.drag, x0: left, x1: left + w, min: s.x.min, max: s.x.max, value: p.x, label: s0.x.label } : undefined })
        if (p.label) {
          const half = small(p.label) / 2 + 2
          // Over the point, or where no name stands already.
          const spots: Pt[] = [[x, y - 15], [x, y + 17], [x + half + 9, y], [x - half - 9, y], [x + half + 6, y - 15], [x - half - 6, y - 15], [x + half + 6, y + 17], [x - half - 6, y + 17], [x, y - 30], [x, y + 32]]
          const free = spots.map(([a, b]): Pt => [Math.max(left + half, Math.min(width - half, a)), b]).filter(([, b]) => b >= top - 4 && b <= top + h - 6)
          const clear = free.find(([a, b]) => !out.some((o) => {
            if (o.k !== 'text' || !/curve-t|mark-t|point-t/.test(o.cls)) return false
            const w = small(o.t)
            const mid = o.anchor === 'end' ? o.x - w / 2 : o.anchor === 'middle' ? o.x : o.x + w / 2
            return Math.abs(mid - a) < w / 2 + half + 2 && Math.abs(o.y - b) < 14
          }))
          const [a, b] = clear ?? free[0] ?? spots[0]
          out.push({ k: 'text', id: `${p.id}.t`, cls: 'nt-point-t', tone: p.tone, x: a, y: b, t: p.label, anchor: 'middle' })
        }
      }
      return out
    }),
  }
}
