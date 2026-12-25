/*
  Units as bars: headers, data, trailer, one row for each layer or fragment.
  A piece keeps its id between rows, so data is seen moving into its wrapper.
*/
import { textWidth } from '../../layout.ts'
import type { Seg, UnitPanel } from '../picture.ts'
import type { Item, Layout } from './item.ts'

const nameW = (t: string) => textWidth(t, 12, false)
const noteW = (t: string) => textWidth(t, 11, false, 500)
const least = (s: Seg) => Math.max(18, nameW(s.name) + 10, s.note ? noteW(s.note) + 8 : 0)

export const layout: Layout<UnitPanel> = (steps, width) => {
  const rowsOf = steps.flatMap((s) => s.rows)
  const side = Math.max(0, ...rowsOf.map((r) => (r.name ? nameW(r.name) + 14 : 0)))
  const most = Math.max(...rowsOf.map((r) => r.segs.reduce((a, g) => a + least(g), 0)))
  const beside = side > 0 && most + side <= width
  const [x0, room] = beside ? [side, width - side] : [0, width]
  const h = rowsOf.some((r) => r.segs.some((g) => g.note)) ? 40 : 30
  const head = side && !beside ? 18 : 0
  // The largest unit of the run fills the width; every other is to the same scale.
  const total = Math.max(...rowsOf.map((r) => r.segs.reduce((a, g) => a + (g.size ?? 1), 0)))
  const pitch = h + head + 9

  return {
    need: most,
    h: Math.max(...steps.map((s) => s.rows.length)) * pitch - 9,
    steps: steps.map((s) => {
      const out: Item[] = []
      for (const [n, r] of s.rows.entries()) {
        const y = n * pitch + head
        if (r.name) out.push({ k: 'text', id: `${r.id}.name`, cls: 'nt-row-n', x: 0, y: beside ? y + h / 2 : y - 9, t: r.name })
        let ws = r.segs.map((g) => Math.max(least(g), ((g.size ?? 1) / total) * room))
        // Small pieces keep the room for their words; the large ones give it.
        const over = ws.reduce((a, b) => a + b, 0) - room
        if (over > 0) {
          const spare = ws.map((w, i) => w - least(r.segs[i]))
          const all = spare.reduce((a, b) => a + b, 0) || 1
          ws = ws.map((w, i) => w - (over * spare[i]) / all)
        }
        let x = x0
        r.segs.forEach((g, i) => {
          const look = { tone: g.tone, layer: g.layer }
          out.push({ k: 'rect', id: `${r.id}.${g.id}`, cls: 'nt-seg', ...look, x: x + 0.75, y, w: ws[i] - 1.5, h, r: 4, from: g.from })
          out.push({ k: 'text', id: `${r.id}.${g.id}.t`, cls: 'nt-seg-t', ...look, x: x + ws[i] / 2, y: y + h / 2 - (g.note ? 8 : 0), t: g.name, anchor: 'middle', from: g.from && `${g.from}.t` })
          if (g.note) out.push({ k: 'text', id: `${r.id}.${g.id}.n`, cls: 'nt-seg-n', ...look, x: x + ws[i] / 2, y: y + h / 2 + 9, t: g.note, anchor: 'middle' })
          x += ws[i]
        })
      }
      return out
    }),
  }
}
