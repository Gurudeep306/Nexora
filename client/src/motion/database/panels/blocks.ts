/*
  Columns of blocks, and arrows from an entry to what it points at: an index beside its file, the levels of an index, a directory and
  its buckets. A block grows with its rows or shows its free places; blocks of a column stand under each other.
*/
import type { Block, BlocksPanel, Value } from '../picture.ts'
import type { Item, Layout, Pt } from '../../network/panels/item.ts'
import { curve, head, mono, sans, union } from './shape.ts'

const ROW = 22
const NAME = 16
const NOTE = 15
const TITLE = 22
const show = (v: Value) => (v === null ? '' : String(v))
const lines = (b: Block) => Math.max(1, b.size ?? 0, b.rows.length)

export const layout: Layout<BlocksPanel> = (steps, width) => {
  const ids = union(steps.map((s) => s.cols), (c) => c.id)
  const cols = ids.map((id) => {
    const seen = steps.flatMap((s) => s.cols.filter((c) => c.id === id))
    const blocks = seen.flatMap((c) => c.blocks)
    const rows = blocks.flatMap((b) => b.rows)
    const n = Math.max(1, ...rows.map((r) => r.cells.length))
    const cells = Array.from({ length: n }, (_, k) => Math.max(10, ...rows.map((r) => (r.cells[k] === undefined ? 0 : mono(show(r.cells[k]), 12.5)))))
    const words = Math.max(0, ...seen.map((c) => sans(c.name ?? '', 12.5)), ...blocks.map((b) => Math.max(sans(b.name ?? '', 11, 500), sans(b.note ?? '', 11, 500))))
    const height = (c: { blocks: Block[] }) => c.blocks.reduce((h, b) => h + (b.name ? NAME : 0) + lines(b) * ROW + (b.note ? NOTE : 0) + 12, -12)
    return { id, cells, words, tall: Math.max(0, ...seen.map(height)) }
  })
  const inner = (c: (typeof cols)[number], pad: number) => Math.max(c.cells.reduce((a, b) => a + b + pad, pad), c.words)
  const total = (pad: number, gap: number) => cols.reduce((a, c) => a + inner(c, pad), 0) + gap * (cols.length - 1)
  const [pad, gap] = ([[11, 72], [10, 52], [8, 40], [6, 30], [5, 24]] as const).find(([p, g]) => total(p, g) <= width) ?? [5, 20]
  const need = total(pad, gap)
  const titled = steps.some((s) => s.cols.some((c) => c.name)) ? TITLE : 0
  const h = Math.max(...cols.map((c) => c.tall)) + titled + 2
  const xs = new Map<string, number>()
  let x = Math.max(0, (width - need) / 2)
  for (const c of cols) {
    xs.set(c.id, x)
    x += inner(c, pad) + gap
  }
  return {
    need: Math.ceil(need), h,
    steps: steps.map((s) => {
      const [out, texts]: [Item[], Item[]] = [[], []]
      /** Left and right end and the middle line of every block and row. */
      const at = new Map<string, { x0: number; x1: number; y: number; top: number; end: number; col: number }>()
      for (const c of s.cols) {
        const k = ids.indexOf(c.id)
        const [x0, w] = [xs.get(c.id)!, inner(cols[k], pad)]
        if (c.name) out.push({ k: 'text', id: `${c.id}.title`, cls: 'db-place', x: x0, y: 7, t: c.name })
        let y = titled + (h - titled - cols[k].tall) / 2
        const free = w - cols[k].cells.reduce((a, b) => a + b + pad, pad)
        for (const b of c.blocks) {
          const id = `${c.id}.${b.id}`
          if (b.name) {
            out.push({ k: 'text', id: `${id}.name`, cls: 'db-note', x: x0 + 1, y: y + 6, t: b.name, tone: b.tone })
            y += NAME
          }
          const tall = lines(b) * ROW
          out.push({ k: 'rect', id, cls: 'db-page', x: x0, y, w, h: tall, r: 5, tone: b.tone })
          for (let r = 1; r < lines(b); r++) out.push({ k: 'path', id: `${id}.line${r}`, cls: 'db-slot', d: `M${Math.round(x0 + 5)} ${Math.round(y + r * ROW)}L${Math.round(x0 + w - 5)} ${Math.round(y + r * ROW)}` })
          at.set(id, { x0, x1: x0 + w, y: y + Math.min(tall / 2, ROW / 2), top: y, end: y + tall, col: k })
          b.rows.forEach((r, i) => {
            const mid = y + (i + 0.5) * ROW
            const row = `${id}.${r.id}`
            at.set(row, { x0, x1: x0 + w, y: mid, top: mid, end: mid, col: k })
            if (r.tone) texts.push({ k: 'rect', id: `${row}.box`, cls: 'db-key', x: x0 + 3, y: mid - 9, w: w - 6, h: 18, r: 4, tone: r.tone })
            let cx = x0 + pad + free / 2
            r.cells.forEach((v, j) => {
              if (show(v)) texts.push({ k: 'text', id: `${row}.c${j}`, cls: 'db-key-t', x: cx + cols[k].cells[j] / 2, y: mid, t: show(v), anchor: 'middle', tone: r.tone, from: r.from && `${s.id}.${r.from}.c${j}` })
              cx += cols[k].cells[j] + pad
            })
          })
          y += tall
          if (b.note) {
            out.push({ k: 'text', id: `${id}.note`, cls: 'db-note', x: x0 + 1, y: y + 9, t: b.note, tone: b.tone })
            y += NOTE
          }
          y += 12
        }
      }
      for (const a of s.arrows ?? []) {
        const [p, q] = [at.get(a.from)!, at.get(a.to)!]
        const id = `e.${a.from}>${a.to}`
        const down = p.col === q.col
        const [u, v]: [Pt, Pt] = down ? [[(p.x0 + p.x1) / 2, p.end], [(q.x0 + q.x1) / 2, q.top - 1]] : [[p.x1 + 1, p.y], [q.x0 - 1, q.y]]
        const bend = Math.min(26, (v[0] - u[0]) * 0.45)
        out.push({ k: 'path', id, cls: 'db-arrow', tone: a.tone, d: down ? curve(u, u, v, v) : curve(u, [u[0] + bend, u[1]], [v[0] - bend - 6, v[1]], v) })
        out.push({ k: 'path', id: `${id}.head`, cls: 'db-head', tone: a.tone, d: head(down ? [v[0], v[1] - 9] : [v[0] - 9, v[1]], v, 6) })
      }
      return [...out, ...texts]
    }),
  }
}

export function blocksProblems(p: BlocksPanel): string[] {
  const out: string[] = []
  const there = new Map<string, number>()
  p.cols.forEach((c, k) => {
    for (const b of c.blocks) {
      if (there.has(`${c.id}.${b.id}`)) out.push(`${p.id}: ${c.id} has two blocks ${b.id}`)
      there.set(`${c.id}.${b.id}`, k)
      for (const r of b.rows) {
        if (there.has(`${c.id}.${b.id}.${r.id}`)) out.push(`${p.id}: ${b.id} has two rows ${r.id}`)
        there.set(`${c.id}.${b.id}.${r.id}`, k)
      }
    }
  })
  for (const a of p.arrows ?? []) {
    const [f, t] = [there.get(a.from), there.get(a.to)]
    if (f === undefined || t === undefined) out.push(`${p.id}: there is no ${f === undefined ? a.from : a.to}`)
    else if (f > t) out.push(`${p.id}: the arrow ${a.from} > ${a.to} goes back`)
  }
  return out
}
