/* Blocks in a grid: a disk as it is numbered, the drives of an array side by side, or a table whose fields can be tapped. */
import { textWidth } from '../../layout.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import type { BlocksPanel } from '../picture.ts'

const GAP = 6
const PAD = 8
const big = (t: string) => textWidth(t, 13, true, 600)
const small = (t: string) => textWidth(t, 11, true, 500)
const words = (t: string) => textWidth(t, 12, false, 600)

export const layout: Layout<BlocksPanel> = (steps, width) => {
  const s0 = steps[0]
  const cases = !!s0.heads && s0.look !== 'plain'
  const numbered = steps.some((s) => s.cells.some((c) => c.no))
  const cols = s0.heads?.length ?? s0.per![width >= 520 ? 0 : 1]
  const count = Math.ceil(s0.cells.length / cols)
  const left = s0.rows ? Math.max(...s0.rows.map(words)) + 12 : 0
  const heads = steps.flatMap((s) => s.heads ?? [])
  const least = Math.max(26, ...steps.flatMap((s) => s.cells.map((c) => Math.max(c.name ? big(c.name) + 10 : 0, c.no ? small(c.no) + 8 : 0))), ...heads.map((h) => Math.max(words(h.name) + (cases ? 16 : 4), h.sub ? textWidth(h.sub, 11, false, 500) + 4 : 0)))
  const tight = width < 420
  const edge = cases ? (tight ? 5 : PAD) : 0
  const gap = cases ? edge * 2 + (tight ? 5 : 10) : GAP
  const cw = Math.max(least, Math.min(s0.heads ? 150 : 84, (width - left - edge * 2 - gap * (cols - 1)) / cols))
  const ch = numbered ? 40 : 32
  const sub = heads.some((h) => h.sub)
  const top = s0.heads ? (sub ? 40 : 26) + (cases ? 4 : 0) : 0
  const x0 = left + edge + Math.max(0, (width - left - edge * 2 - cols * (cw + gap) + gap) / 2)
  const at = (i: number): Pt => [x0 + (i % cols) * (cw + gap), top + Math.floor(i / cols) * (ch + GAP)]
  const h = top + count * (ch + GAP) - GAP + (cases ? 9 : 0)
  return {
    need: left + edge * 2 + cols * (least + gap) - gap, h,
    steps: steps.map((s) => {
      const out: Item[] = []
      const taps: Item[] = []
      const where = new Map(s.cells.map((c, i) => [c.id, at(i)]))
      s.heads?.forEach((d, i) => {
        const x = x0 + i * (cw + gap)
        if (cases) {
          out.push({ k: 'rect', id: `h.${d.id}`, cls: 'sy-case', x: x - edge, y: 0.5, w: cw + edge * 2, h: h - 1, r: 8, tone: d.tone })
          out.push({ k: 'rect', id: `h.${d.id}.l`, cls: 'sy-led', x: x + cw - 7, y: 11, w: 7, h: 7, r: 3.5, tone: d.tone })
        }
        out.push({ k: 'text', id: `h.${d.id}.n`, cls: 'sy-place-n', x: cases ? x + 1 : x + cw / 2, y: 14.5, t: d.name, anchor: cases ? undefined : 'middle', tone: d.tone === 'now' ? 'now' : undefined })
        if (d.sub) out.push({ k: 'text', id: `h.${d.id}.s`, cls: 'sy-node-s', x: cases ? x + 1 : x + cw / 2, y: 30, t: d.sub, anchor: cases ? undefined : 'middle' })
        if (d.tap) taps.push({ k: 'tap', id: `x.h.${d.id}`, x: x - edge, y: 0, w: cw + edge * 2, h: top - 2, label: d.tap.label, set: d.tap.set })
      })
      s.rows?.forEach((t, r) => out.push({ k: 'text', id: `r.${r}`, cls: 'sy-place-n', x: x0 - edge - left + 2, y: top + r * (ch + GAP) + ch / 2 + 0.5, t }))
      s.cells.forEach((c, i) => {
        const [x, y] = at(i)
        out.push({ k: 'rect', id: `c.${c.id}`, cls: c.name ? 'sy-block' : 'sy-empty', x, y, w: cw, h: ch, r: 5, tone: c.tone })
      })
      // An arrow leaves at the edge of a cell and bends a little, so that it can be told from its neighbours.
      s.ways?.forEach((w, i) => {
        const [a, b] = [w.a, w.b].map((id): Pt => { const [x, y] = where.get(id)!; return [x + cw / 2, y + ch / 2] })
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
        const [ux, uy] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]
        const bend = Math.min(16, len / 7) * (ux < -0.05 ? -1 : 1)
        const c: Pt = [(a[0] + b[0]) / 2 + uy * bend * 2, (a[1] + b[1]) / 2 - ux * bend * 2]
        const on = (t: number): Pt => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * c[k] + t * t * b[k]) as Pt
        const inside = (p: Pt, q: Pt) => Math.abs(p[0] - q[0]) < cw / 2 + 1 && Math.abs(p[1] - q[1]) < ch / 2 + 1
        let [t0, t1] = [0, 1]
        while (t0 < 0.45 && inside(on(t0), a)) t0 += 0.01
        while (t1 > 0.55 && inside(on(t1), b)) t1 -= 0.01
        const pts = Array.from({ length: 11 }, (_, k) => on(t0 + ((t1 - t0) * k) / 10))
        const [z, y] = [pts[10], pts[8]]
        const l = Math.hypot(z[0] - y[0], z[1] - y[1]) || 1
        const [vx, vy] = [(z[0] - y[0]) / l, (z[1] - y[1]) / l]
        const tip = (k: number): Pt => [z[0] - vx * 8 - vy * k, z[1] - vy * 8 + vx * k]
        out.push({ k: 'path', id: `w.${i}`, cls: 'sy-edge', d: line(...pts), tone: w.tone }, { k: 'path', id: `w.${i}.h`, cls: 'sy-edge-head', d: `${line(tip(4), z, tip(-4))}Z`, tone: w.tone })
      })
      s.cells.forEach((c, i) => {
        const [x, y] = at(i)
        if (c.no) out.push({ k: 'text', id: `c.${c.id}.o`, cls: 'sy-frame-n', x: x + 5, y: y + 10, t: c.no, tone: c.tone })
        if (c.name) out.push({ k: 'text', id: `c.${c.id}.n`, cls: 'sy-block-n', x: x + cw / 2, y: y + ch / 2 + (c.no ? 7 : 0.5), t: c.name, anchor: 'middle', tone: c.tone })
        if (c.tap) taps.push({ k: 'tap', id: `x.${c.id}`, x: x - 1, y: y - 1, w: cw + 2, h: ch + 2, label: c.tap.label, set: c.tap.set })
      })
      return [...out, ...taps]
    }),
  }
}

export const problems = (s: BlocksPanel): string[] => [
  ...(s.heads || s.per ? [] : ['a grid of blocks needs `per` or `heads`']),
  ...(s.ways ?? []).filter((w) => ![w.a, w.b].every((id) => s.cells.some((c) => c.id === id))).map((w) => `the arrow from ${w.a} to ${w.b} ends at nothing`),
]
