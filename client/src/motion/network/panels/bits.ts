/*
  Rows of equal cells under each other: bits, frame numbers, slots. With `group`
  or `wrap`, a row too long for the stage goes on in the next line, whole groups at a time,
  and every row does so together, so what stood under each other still does.
*/
import { textWidth } from '../../layout.ts'
import type { BitsPanel, Tone } from '../picture.ts'
import { line, type Item, type Layout } from './item.ts'

const H = 26
const small = (t: string) => textWidth(t, 11.5, false, 500)

export const layout: Layout<BitsPanel> = (steps, width) => {
  const rows = new Map<string, { over: boolean; under: boolean }>()
  let cols = 1
  let chars = 1
  let names = 0
  let heads = false
  for (const s of steps) {
    heads ||= !!s.heads
    for (const r of s.rows) {
      const m = rows.get(r.id) ?? { over: false, under: false }
      for (const g of s.ranges ?? []) if (g.row === r.id) m[g.side ?? 'over'] = true
      rows.set(r.id, m)
      cols = Math.max(cols, (r.shift ?? 0) + r.cells.length)
      for (const c of r.cells) chars = Math.max(chars, c.v.length)
      names = Math.max(names, r.name ? textWidth(r.name, 12, false) * 1.04 + 14 : 0)
    }
  }
  const group = steps.find((s) => s.group)?.group
  const min = Math.max(14, chars * 7.4 + 5)
  const gapAfter = group ? 6 : 0
  // Names stand beside the rows where the cells leave them room, else above.
  const span = (n: number, c: number) => n * c + (group ? Math.floor((n - 1) / group) * gapAfter : 0)
  const beside = names > 0 && span(cols, min + 4) + names <= width
  const room = width - (beside ? names : 0)
  const wrap = steps.find((s) => s.wrap)?.wrap
  let per = cols
  if (wrap && cols > wrap && span(cols, min) > room && span(wrap, min) <= room) per = wrap
  else if (group && span(cols, min) > room) while (per > group && span(per, min) > room) per = Math.ceil(per / group) * group - group
  const lines = Math.ceil(cols / per)
  const cell = Math.max(min, Math.min(32, (room - (span(per, 1) - per)) / per))
  const left = (beside ? names : 0) + Math.max(0, (room - span(per, cell)) / 2 - (beside ? names / 2 : 0))
  const x = (c: number) => left + (c % per) * cell + (group ? Math.floor((c % per) / group) * gapAfter : 0)

  // Rows stand in the order of their step, so that one can move up when another leaves.
  const place = (s: BitsPanel) => {
    const tops: Record<string, number>[] = []
    let y = heads ? 16 : 0
    for (let l = 0; l < lines; l++) {
      const at: Record<string, number> = {}
      for (const { id } of s.rows) {
        const r = rows.get(id)!
        if (names && !beside) y += 17
        if (r.over) y += 24
        at[id] = y
        y += H + 5 + (r.under ? 24 : 0)
      }
      tops.push(at)
      y += 8
    }
    return { tops, h: y - 8 }
  }
  const places = steps.map(place)

  return {
    need: span(per, min) + (beside ? names : 0),
    h: Math.max(...places.map((p) => p.h)),
    steps: steps.map((s, i) => {
      const { tops } = places[i]
      const out: Item[] = []
      s.heads?.forEach((t, c) => { if (c < per) out.push({ k: 'text', id: `head.${c}`, cls: 'nt-tick', x: x(c) + cell / 2, y: 6, t, anchor: 'middle' }) })
      for (const r of s.rows) {
        const from = r.shift ?? 0
        if (r.name) out.push({ k: 'text', id: `${r.id}.name`, cls: 'nt-row-n', t: r.name, ...(beside ? { x: left - 12, y: tops[0][r.id] + H / 2, anchor: 'end' as const } : { x: x(0), y: tops[0][r.id] - (rows.get(r.id)!.over ? 24 : 0) - 9 }) })
        if (r.rule) out.push({ k: 'path', id: `${r.id}.rule`, cls: 'nt-rule', d: line([x(from), tops[0][r.id] - 3], [x(Math.min(per, from + r.cells.length) - 1) + cell, tops[0][r.id] - 3]) })
        r.cells.forEach((c, k) => {
          const at = from + k
          const id = c.id ?? `${r.id}.${at}`
          const top = tops[Math.floor(at / per)][r.id]
          out.push({ k: 'rect', id, cls: 'nt-cell', x: x(at) + 1, y: top, w: cell - 2, h: H, r: 4, tone: c.tone })
          if (c.v) out.push({ k: 'text', id: `${id}.v`, cls: 'nt-cell-v', x: x(at) + cell / 2, y: top + H / 2, t: c.v, anchor: 'middle', tone: c.tone })
          if (c.tap) out.push({ k: 'tap', id: `${id}.tap`, x: x(at), y: top - 1, w: cell, h: H + 2, label: c.tap.label, set: c.tap.set })
        })
      }
      const marks: { id: string; tone?: Tone; t: string; x: number; y: number; half: number }[] = []
      for (const g of s.ranges ?? []) {
        const under = g.side === 'under'
        // One bracket for each line it touches; the name stands on the longest.
        const parts: [number, number, number][] = []
        for (let a = g.from; a <= g.to; ) {
          const l = Math.floor(a / per)
          const b = Math.min(g.to, (l + 1) * per - 1)
          parts.push([a, b, l])
          a = b + 1
        }
        const main = parts.reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a))
        for (const p of parts) {
          const [a, b] = [x(p[0]) + 2, x(p[1]) + cell - 2]
          const top = tops[p[2]][g.row] + (under ? H + 9 : -9)
          const tick = under ? -5 : 5
          out.push({ k: 'path', id: `${g.id}${p === main ? '' : `.${p[2]}`}`, cls: 'nt-brace', tone: g.tone, d: line([a, top + tick], [a, top], [b, top], [b, top + tick]) })
          if (p !== main) continue
          const half = small(g.label) / 2
          marks.push({ id: `${g.id}.label`, tone: g.tone, t: g.label, half, x: Math.max(half, Math.min(width - half, (a + b) / 2)), y: top + (under ? 9 : -8) })
        }
      }
      // Names of short neighbouring brackets move apart.
      marks.sort((a, b) => a.y - b.y || a.x - b.x)
      marks.forEach((b, k) => {
        const a = marks[k - 1]
        const over = a && a.y === b.y ? a.x + a.half + 6 - (b.x - b.half) : 0
        if (over <= 0) return
        const right = Math.min(over / 2, width - b.half - b.x)
        b.x += right
        a.x = Math.max(a.half, a.x - (over - right))
      })
      for (const { half: _half, ...t } of marks) out.push({ k: 'text', cls: 'nt-brace-t', anchor: 'middle', ...t })
      return out
    }),
  }
}
