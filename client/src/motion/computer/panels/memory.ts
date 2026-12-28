/* Numbered places under each other. Many of them stand in two columns where the page has room; pointers glide along the left edge. */
import { textWidth } from '../../layout.ts'
import { line, type Item, type Layout } from '../../network/panels/item.ts'
import type { MemoryPanel } from '../picture.ts'

const H = 25
const mono = (t: string) => textWidth(t, 12, true, 600)
const small = (t: string) => textWidth(t, 11.5, false, 500)

export const layout: Layout<MemoryPanel> = (steps, width) => {
  const all = steps.flatMap((s) => s.cells)
  const rows = Math.max(...steps.map((s) => s.cells.length))
  const point = Math.max(0, ...steps.flatMap((s) => (s.pointers ?? []).map((p) => mono(p.name) + 24)))
  const addr = Math.max(...all.map((c) => mono(c.addr))) + 10
  const v = Math.max(44, ...all.map((c) => mono(c.v) + 18))
  const note = Math.max(0, ...all.map((c) => (c.note ? small(c.note) + 10 : 0)))
  const one = point + addr + v + note
  const cols = rows > 6 && one * 2 + 24 <= width ? 2 : 1
  const per = Math.ceil(rows / cols)
  const box = Math.min(v + 60, v + Math.max(0, (width - one * cols - 24 * (cols - 1)) / cols))
  const w = point + addr + box + note
  const left = Math.max(0, (width - w * cols - 24 * (cols - 1)) / 2)
  const at = (i: number) => ({ x: left + Math.floor(i / per) * (w + 24), y: (i % per) * (H + 3) })
  return {
    need: one,
    h: per * (H + 3),
    steps: steps.map((s) => {
      const out: Item[] = []
      s.cells.forEach((c, i) => {
        const { x, y } = at(i)
        const bx = x + point + addr
        out.push({ k: 'text', id: `a.${c.addr}`, cls: 'nt-tick', x: bx - 8, y: y + H / 2, t: c.addr, anchor: 'end', tone: c.tone })
        out.push({ k: 'rect', id: `c.${c.addr}`, cls: 'cu-cell', x: bx, y, w: box, h: H, r: 5, tone: c.tone })
        if (c.v) out.push({ k: 'text', id: `c.${c.addr}.v`, cls: 'cu-value cu-word', x: bx + 9, y: y + H / 2, t: c.v, tone: c.tone })
        if (c.note) out.push({ k: 'text', id: `c.${c.addr}.note`, cls: 'nt-row-n', x: bx + box + 9, y: y + H / 2, t: c.note, tone: c.tone })
      })
      const taken: Record<string, number> = {}
      for (const p of s.pointers ?? []) {
        const i = s.cells.findIndex((c) => c.addr === p.at)
        if (i < 0) continue
        const { x, y } = at(i)
        const down = (taken[p.at] = (taken[p.at] ?? -1) + 1) * 13
        const [tx, my] = [x + point - 18, y + H / 2 + down]
        out.push({ k: 'text', id: `ptr.${p.id}`, cls: 'cu-pointer-t', x: tx, y: my, t: p.name, anchor: 'end', tone: p.tone })
        out.push({ k: 'path', id: `ptr.${p.id}.arrow`, cls: 'cu-pointer', d: line([tx + 4, my], [tx + 14, my]) + line([tx + 10, my - 4], [tx + 14, my], [tx + 10, my + 4]), tone: p.tone })
      }
      return out
    }),
  }
}

export const problems = (s: MemoryPanel): string[] => (s.pointers ?? []).filter((p) => !s.cells.some((c) => c.addr === p.at)).map((p) => `the pointer ${p.name} points at ${p.at}, which is not shown`)
