/*
  Rows of bars over one clock that runs to the right. The clock is a window, as
  in the space-time panel: what has not happened is not seen, so a bar grows
  while the clock line passes it.
*/
import { textWidth } from '../../layout.ts'
import type { LanesPanel } from '../picture.ts'
import { line, type Item, type Layout } from './item.ts'

const H = 26
const STEP = H + 8
const OVER = 25
const small = (t: string) => textWidth(t, 11.5, false, 600)
const inBar = (t: string) => textWidth(t, 12.5, true, 600) + 6
const say = (v: number) => String(Math.round(v * 100) / 100)

const round = (span: number): number[] => {
  const raw = span / 5
  const p = 10 ** Math.floor(Math.log10(raw))
  const by = [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw - 1e-9)!
  return Array.from({ length: Math.floor(span / by + 1e-9) + 1 }, (_, i) => i * by)
}

export const layout: Layout<LanesPanel> = (steps, width) => {
  const s0 = steps[0]
  const rows = [...new Map(steps.flatMap((s) => s.rows).map((r) => [r.id, r])).values()]
  const over = new Set(steps.flatMap((s) => (s.braces ?? []).map((b) => b.row)))
  const names = Math.max(...rows.map((r) => small(r.name))) + 12
  // Names stand beside the rows, or above them when that would take too much of the time.
  const beside = names <= width * 0.24
  const left = beside ? names : 2
  const w = width - left - 8
  const X = (t: number) => left + (t / s0.span) * w
  const clock = steps.some((s) => s.now !== undefined)
  const tops: Record<string, number> = {}
  let y = clock ? 18 : 0
  for (const r of rows) {
    if (!beside) y += 17
    if (over.has(r.id)) y += OVER
    tops[r.id] = y
    y += STEP
  }
  const bottom = y
  const ticks = s0.ticks ?? round(s0.span)

  return {
    need: 200,
    h: bottom + 20,
    steps: steps.map((s) => {
      const end = s.now === undefined ? width : X(s.now)
      const out: Item[] = [{ k: 'window', id: 'clock', x: 0, y: 0, w: end, h: bottom + 20 }]
      const seen = (x: number) => x <= end + 0.5
      for (const r of s.rows) {
        const top = tops[r.id]
        out.push({ k: 'text', id: `row.${r.id}`, cls: 'nt-row-n', t: r.name, tone: r.tone, ...(beside ? { x: left - 12, y: top + H / 2, anchor: 'end' as const } : { x: left, y: top - (over.has(r.id) ? OVER : 0) - 9 }) })
        out.push({ k: 'path', id: `line.${r.id}`, cls: 'nt-grid', d: line([left, top + H + 4], [left + w, top + H + 4]) })
      }
      for (const b of s.bars) {
        const [a, z] = [X(b.from), X(b.to)]
        const top = tops[b.row]
        const box = { x: a + 0.75, y: top, w: Math.max(1.5, z - a - 1.5), h: H, r: 3 }
        out.push({ k: 'rect', id: b.id, cls: b.hatch ? 'nt-hatch' : 'nt-cell', ...box, tone: b.tone, clip: 'clock' })
        const text = [b.name, b.short].find((t) => t && inBar(t) <= z - a)
        if (text && seen((a + z) / 2 + inBar(text) / 2)) out.push({ k: 'text', id: `${b.id}.v`, cls: b.hatch ? 'nt-time-name' : 'nt-cell-v', x: (a + z) / 2, y: top + H / 2, t: text, anchor: 'middle', tone: b.tone })
      }
      for (const g of s.braces ?? []) {
        const [a, z, top] = [X(g.from) + 1, X(g.to) - 1, tops[g.row] - 6]
        out.push({ k: 'path', id: g.id, cls: 'nt-brace', tone: g.tone, d: line([a, top + 5], [a, top], [z, top], [z, top + 5]), clip: 'clock' })
        const half = small(g.label) / 2
        if (seen(z)) out.push({ k: 'text', id: `${g.id}.label`, cls: 'nt-brace-t', tone: g.tone, x: Math.max(half, Math.min(width - half, (a + z) / 2)), y: top - 8, t: g.label, anchor: 'middle' })
      }
      let last = -Infinity
      ticks.forEach((t, i) => {
        const text = `${say(t)}${s.unit && i === ticks.length - 1 ? ` ${s.unit}` : ''}`
        const half = textWidth(text, 11, true, 500) / 2
        const x = Math.min(X(t), width - half)
        if (x - half < last + 6) return
        last = x + half
        out.push({ k: 'text', id: `tick.${t}`, cls: 'nt-tick', x, y: bottom + 8, t: text, anchor: 'middle' })
      })
      if (s.now !== undefined) {
        const text = `${say(s.now)}${s.unit ? ` ${s.unit}` : ''}`
        const half = small(text) / 2 + 1
        out.push({ k: 'path', id: 'now', cls: 'nt-now', d: line([end, 15], [end, bottom]) })
        out.push({ k: 'text', id: 'now.time', cls: 'nt-now-time', x: Math.max(half, Math.min(width - half, end)), y: 6, t: text, anchor: 'middle' })
      }
      return out
    }),
  }
}
