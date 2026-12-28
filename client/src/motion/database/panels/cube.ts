/*
  A data cube as slabs behind each other: columns across, rows down, one slab for each value of the third dimension. A slab with `out`
  is drawn out to the front; slabs that are gone let the ones behind them move up.
*/
import type { CubePanel } from '../picture.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import { mono, sans } from './shape.ts'

const H = 28
const D: Pt = [16, 16]
const closed = (...p: Pt[]) => `${line(...p)}Z`

export const layout: Layout<CubePanel> = (steps, width) => {
  const most = (f: (s: CubePanel) => number) => Math.max(...steps.map(f))
  const deep = most((s) => s.slabs.length)
  const pull = steps.some((s) => s.slabs.some((b) => b.out)) ? 22 : 0
  const side = most((s) => Math.max(...s.rows.values.map((v) => sans(v, 12, 500)))) + (pull ? 17 : 10)
  const names = most((s) => Math.max(...s.slabs.map((b) => sans(b.name, 12, 500)))) + 10
  const text = most((s) => Math.max(...s.slabs.flatMap((b) => b.cells.flat().map((v) => mono(String(v), 12.5))), ...s.cols.values.map((v) => sans(v, 12, 500))))
  const nc = most((s) => s.cols.values.length)
  const nr = most((s) => s.rows.values.length)
  const least = Math.ceil(text) + 8
  const free = width - side - names - deep * D[0]
  const cw = Math.max(least, Math.min(58, free / nc))
  const need = side + names + deep * D[0] + nc * least
  const all = side + names + deep * D[0] + nc * cw
  const x0 = Math.max(0, (width - all) / 2) + side
  const y0 = 24 + deep * D[1]
  return {
    need, h: y0 + nr * H + pull + 24,
    steps: steps.map((s) => {
      const out: Item[] = []
      const [w, h] = [s.cols.values.length * cw, s.rows.values.length * H]
      // A slab that is drawn out comes to the front; the others close up behind it. From the back to the front.
      const slabs = [...s.slabs.filter((b) => b.out), ...s.slabs.filter((b) => !b.out)]
      for (let k = slabs.length - 1; k >= 0; k--) {
        const b = slabs[k]
        const x = x0 + k * D[0] - (b.out ? 6 : 0)
        const y = y0 - k * D[1] + (b.out ? pull : 0)
        const id = `s.${b.id}`
        out.push({ k: 'path', id: `${id}.top`, cls: 'db-slab db-slab-side', tone: b.tone, d: closed([x, y], [x + D[0], y - D[1]], [x + w + D[0], y - D[1]], [x + w, y]) })
        out.push({ k: 'path', id: `${id}.side`, cls: 'db-slab db-slab-side', tone: b.tone, d: closed([x + w, y], [x + w + D[0], y - D[1]], [x + w + D[0], y + h - D[1]], [x + w, y + h]) })
        out.push({ k: 'rect', id, cls: 'db-slab', x, y, w, h, r: 0, tone: b.tone })
        out.push({ k: 'text', id: `${id}.name`, cls: 'db-col', x: x0 + w + deep * D[0] + 7, y: y + h - D[1] - 6, t: b.name, tone: b.tone })
        // Only a slab that nothing covers shows its numbers.
        if (k > 0) continue
        for (let c = 1; c < s.cols.values.length; c++) out.push({ k: 'path', id: `${id}.c${c}`, cls: 'db-slot', d: line([x + c * cw, y], [x + c * cw, y + h]) })
        for (let r = 1; r < s.rows.values.length; r++) out.push({ k: 'path', id: `${id}.r${r}`, cls: 'db-slot', d: line([x, y + r * H], [x + w, y + r * H]) })
        b.cells.forEach((row, r) => row.forEach((v, c) => {
          const at = `${id}.${s.rows.values[r]}.${s.cols.values[c]}`
          const tone = b.tones?.[r]?.[c]
          if (tone) out.push({ k: 'rect', id: `${at}.box`, cls: 'db-cell', x: x + c * cw + 2, y: y + r * H + 2, w: cw - 4, h: H - 4, r: 4, tone })
          out.push({ k: 'text', id: at, cls: 'db-cell-n', x: x + (c + 0.5) * cw, y: y + (r + 0.5) * H, t: String(v), anchor: 'middle', tone })
        }))
      }
      const front = slabs[0]?.out ? pull : 0
      s.rows.values.forEach((v, r) => out.push({ k: 'text', id: `row.${v}`, cls: 'db-col', x: x0 - 8 - (front ? 6 : 0), y: y0 + front + (r + 0.5) * H, t: v, anchor: 'end' }))
      s.cols.values.forEach((v, c) => out.push({ k: 'text', id: `col.${v}`, cls: 'db-col', x: x0 + (c + 0.5) * cw - (front ? 6 : 0), y: y0 + front + h + 12, t: v, anchor: 'middle' }))
      return out
    }),
  }
}

export function cubeProblems(p: CubePanel): string[] {
  return p.slabs.flatMap((b) => (b.cells.length === p.rows.values.length && b.cells.every((r) => r.length === p.cols.values.length) ? [] : [`${p.id}: the slab ${b.id} needs ${p.rows.values.length} rows of ${p.cols.values.length}`]))
}
