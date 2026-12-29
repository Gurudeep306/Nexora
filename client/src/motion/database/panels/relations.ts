/*
  Tables as a database client shows them: a frame with the name on its bar, a head with keys and types, a grid, numbers at the right
  edge of their column. They stand side by side, on the next line where there is no room. Every table keeps its place and its column widths through the run;
  rows close up when one leaves. A new row's cells fly from the cells of the same column in the rows it comes from.
*/
import type { Column, Relation, RelationsPanel, Row, Value } from '../picture.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import { curve, head, missing, mono, oval, sans, union } from './shape.ts'

const ROW = 24
const HEAD_ = 24
const NAME = 22
const GAP = 26
/** Room for the small key or arrow before the name of a marked column. */
const ICON = 11
const TYPES = 11
const show = (v: Value) => (v === null ? 'NULL' : String(v))
const col = (c: string | Column): Column => (typeof c === 'string' ? { name: c } : c)
const colW = (t: string) => sans(t, 12, 500)
// Many digits in a row (a phone number) run wider in a marked cell than the measure says.
const cellW = (v: Value) => (v === null ? sans('NULL', 11, 500) : sans(show(v), 12.5) + (/\d.*\d{6}|\d{5} \d/.test(show(v)) ? 6 : 0))
/** "S.dept_id" and "dept_id" are the same column of a source. */
const bare = (n: string) => n.split('.').at(-1)!

export const layout: Layout<RelationsPanel> = (steps, width) => {
  // Icons and types come only where every table keeps its room.
  const typed = steps.some((s) => s.tables.some((t) => t.cols.some((c) => col(c).type)))
  const roomy = measure(steps, width, true, typed)
  return roomy.fits ? roomy.draw() : measure(steps, width, false, false).draw()
}

function measure(steps: RelationsPanel[], width: number, icons: boolean, types: boolean) {
  const HEAD = HEAD_ + (types ? TYPES : 0)
  const mark = (c: Column) => (icons && c.mark ? ICON : 0)
  const ids = union(steps.map((s) => s.tables), (t) => t.id)
  const order = steps.find((s) => s.order)?.order
  if (order) ids.sort((a, b) => order.indexOf(a) - order.indexOf(b))
  const arrows = steps.some((s) => s.arrows?.length)
  // A place may show one table after another ("result 1", then "result 2"): each has columns of its own.
  const called = (t: Relation) => `${t.id} ${t.name ?? ''}`
  const kinds = new Map(ids.map((id) => [id, [...new Set(steps.flatMap((s) => s.tables.filter((t) => t.id === id).map(called)))]]))
  const size = new Map([...kinds.values()].flat().map((kind) => {
    const seen = steps.flatMap((s) => s.tables.filter((t) => called(t) === kind))
    const n = Math.max(...seen.map((t) => t.cols.length))
    const least = Array.from({ length: n }, (_, c) => Math.max(14, ...seen.flatMap((t) => [t.cols[c] ? Math.max(colW(col(t.cols[c]).name), types ? sans(col(t.cols[c]).type ?? '', 9.5, 500) : 0) + mark(col(t.cols[c])) : 0, ...t.rows.map((r) => (c < r.cells.length ? cellW(r.cells[c]) : 0))])))
    const name = Math.max(0, ...seen.map((t) => (t.name ? mono(t.name, 12) + 12 : 0)))
    // A column of numbers stands at its right edge, through the whole run.
    const right = Array.from({ length: n }, (_, c) => seen.every((t) => t.rows.every((r) => c >= r.cells.length || r.cells[c] === null || typeof r.cells[c] === 'number')) && seen.some((t) => t.rows.some((r) => typeof r.cells[c] === 'number')))
    return [kind, { least, name, right, rows: Math.max(0, ...seen.map((t) => t.rows.length)), named: seen.some((t) => t.name) }]
  }))
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
  // Room at the right for arrows that go down to a table below.
  const side = arrows ? 16 : 0
  /** The widths of the columns. A table is never narrower than its name: the columns share what is missing. */
  const pads = (kind: string, pad: number) => {
    const { least, name } = size.get(kind)!
    const ws = least.map((w) => w + pad * 2)
    const more = Math.max(0, name + 4 - sum(ws)) / Math.max(1, ws.length)
    return ws.map((w) => w + more)
  }
  const wide = (id: string, pad: number) => Math.max(...kinds.get(id)!.map((k) => Math.max(sum(pads(k, pad)), size.get(k)!.name + 4)))
  const need = Math.max(...ids.map((id) => wide(id, 4))) + side
  /** The columns a table has on this step; the last one is widened where the name on the bar is longer than all of them. */
  const own = (t: Relation, all: number[]) => {
    const ws = all.slice(0, t.cols.length)
    const short = (t.name ? mono(t.name, 12) + 16 : 0) - sum(ws)
    return short > 0 ? ws.map((w, i) => (i === ws.length - 1 ? w + short : w)) : ws
  }
  const pad = [10, 8, 6, 5].find((p) => ids.every((id) => wide(id, p) + side <= width)) ?? 4

  const place = new Map<string, { x: number; y: number; w: number }>()
  const gap = arrows ? GAP + 14 : GAP
  let y = 0
  let line_: string[] = []
  const flush = () => {
    if (!line_.length) return
    const all = sum(line_.map((id) => wide(id, pad))) + gap * (line_.length - 1)
    let x = Math.max(0, (width - side - all) / 2)
    for (const id of line_) {
      place.set(id, { x, y, w: wide(id, pad) })
      x += wide(id, pad) + gap
    }
    y += Math.max(...line_.flatMap((id) => kinds.get(id)!.map((k) => { const s = size.get(k)!; return (s.named ? NAME : 0) + HEAD + s.rows * ROW }))) + 18
    line_ = []
  }
  const stacked = steps.some((s) => s.stack) && sum(ids.map((id) => wide(id, pad))) + gap * (ids.length - 1) > width - side
  for (const id of ids) {
    if (line_.length && (stacked || sum([...line_, id].map((i) => wide(i, pad))) + gap * line_.length > width - side)) flush()
    line_.push(id)
  }
  flush()

  /** Where a table stands: in the middle of its place, with the widths of its own columns. */
  const stand = (t: Relation) => {
    const { x, y, w } = place.get(t.id)!
    const all = pads(called(t), pad)
    return { x: x + (w - sum(all)) / 2, y0: y, ws: own(t, all), ...size.get(called(t))! }
  }

  const draw = () => ({
    need, h: y - 14,
    steps: steps.map((s, si) => {
      const out: Item[] = []
      const before = si ? new Map(steps[si - 1].tables.map((t) => [t.id, t])) : new Map<string, Relation>()
      /** The place of a cell's flight: the same column in one of the rows it comes from. */
      const origin = (r: Row, name: string): string | undefined => {
        for (const f of [r.from ?? []].flat()) {
          const [t, row] = f.split('.')
          const at = before.get(t)?.cols.findIndex((c) => col(c).name === name || bare(col(c).name) === bare(name)) ?? -1
          if (at >= 0 && before.get(t)!.rows.some((x) => x.id === row)) return `${s.id}.${t}.${row}.${at}`
        }
        return undefined
      }
      const spot = new Map<string, { x0: number; x1: number; y: number; cells: [number, number][]; names: string[] }>()
      const texts: Item[] = []
      for (const t of s.tables) {
        const { x, y0, ws, right, named } = stand(t)
        const w = sum(ws)
        const top = y0 + (named ? NAME : 0)
        const xs = ws.map((_, c) => x + sum(ws.slice(0, c)))
        const foot = top + HEAD + t.rows.length * ROW
        out.push({ k: 'rect', id: `${t.id}.frame`, cls: 'db-grid', x, y: y0, w, h: foot - y0, r: 4, tone: t.tone })
        out.push({ k: 'rect', id: `${t.id}.bar`, cls: 'db-headbar', x: x + 0.5, y: top, w: w - 1, h: HEAD, r: 0 })
        if (t.name) out.push({ k: 'text', id: `${t.id}.name`, cls: 'db-table', x: x + 8, y: y0 + NAME / 2, t: t.name, tone: t.tone })
        t.cols.map(col).forEach((c, i) => {
          const m = mark(c)
          const tw = colW(c.name)
          const tx = right[i] ? xs[i] + ws[i] - pad - tw : xs[i] + pad + m
          const ty = top + HEAD_ / 2
          out.push({ k: 'text', id: `${t.id}.head.${i}`, cls: 'db-col', x: tx, y: ty, t: c.name, tone: c.tone })
          if (m) out.push({ k: 'path', id: `${t.id}.head.${i}.icon`, cls: c.mark === 'foreign' ? 'db-icon' : 'db-icon db-keyed', d: c.mark === 'foreign' ? `M${tx - 10} ${ty}L${tx - 4} ${ty}M${tx - 6.5} ${ty - 2.5}L${tx - 4} ${ty}L${tx - 6.5} ${ty + 2.5}` : `${oval(tx - 8.2, ty, 2, 2)}M${tx - 6.2} ${ty}L${tx - 2.6} ${ty}L${tx - 2.6} ${ty + 2.4}M${tx - 4.4} ${ty}L${tx - 4.4} ${ty + 1.8}` })
          if (c.mark && c.mark !== 'foreign') out.push({ k: 'path', id: `${t.id}.head.${i}.mark`, cls: 'db-under', d: line([tx, ty + 7.5], [tx + tw, ty + 7.5]) })
          if (c.mark === 'foreign' || c.mark === 'both') out.push({ k: 'path', id: `${t.id}.head.${i}.fk`, cls: 'db-under db-dots', d: line([tx, ty + (c.mark === 'both' ? 9.7 : 7.5)], [tx + tw, ty + (c.mark === 'both' ? 9.7 : 7.5)]) })
          if (types && c.type) out.push({ k: 'text', id: `${t.id}.head.${i}.type`, cls: 'db-type', x: right[i] ? xs[i] + ws[i] - pad : tx, y: top + HEAD - 7, t: c.type, anchor: right[i] ? 'end' : undefined })
        })
        spot.set(`${t.id}.*`, { x0: x, x1: x + w, y: top + HEAD / 2, cells: xs.map((cx, c) => [cx, cx + ws[c]]), names: t.cols.map((c) => col(c).name) })
        t.rows.forEach((r, i) => {
          const ry = top + HEAD + i * ROW
          const id = `${t.id}.${r.id}`
          spot.set(id, { x0: x, x1: x + w, y: ry + ROW / 2, cells: xs.map((cx, c) => [cx, cx + ws[c]]), names: t.cols.map((c) => col(c).name) })
          const [t0, r0] = String([r.from ?? []].flat()[0] ?? '').split('.')
          out.push({ k: 'rect', id, cls: 'db-row', x: x + 0.5, y: ry, w: w - 1, h: ROW, r: 0, tone: r.tone, from: r0 ? `${s.id}.${t0}.${r0}` : undefined })
          r.cells.forEach((v, c) => {
            const tone = r.tones?.[c]
            if (tone) out.push({ k: 'rect', id: `${id}.${c}.box`, cls: 'db-cell', x: xs[c] + 1, y: ry + 1, w: ws[c] - 2, h: ROW - 2, r: 2, tone })
            texts.push({ k: 'text', id: `${id}.${c}`, cls: v === null ? 'db-null' : 'nt-td-t', x: right[c] ? xs[c] + ws[c] - pad : xs[c] + pad, y: ry + ROW / 2, t: show(v), anchor: right[c] ? 'end' : undefined, tone: tone ?? r.tone, from: r.from ? origin(r, col(t.cols[c]).name) : undefined })
          })
          if (r.tone === 'gone') out.push({ k: 'path', id: `${id}.strike`, cls: 'db-strike', d: line([x + 4, ry + ROW / 2], [x + w - 4, ry + ROW / 2]) })
        })
      }
      // The lines between columns lie over the rows, so that a marked row keeps its grid.
      for (const t of s.tables) {
        const { x, y0, ws, named } = stand(t)
        const top = y0 + (named ? NAME : 0)
        const d = ws.slice(1).map((_, c) => line([x + sum(ws.slice(0, c + 1)), top], [x + sum(ws.slice(0, c + 1)), top + HEAD + t.rows.length * ROW])).join('')
        if (d) out.push({ k: 'path', id: `${t.id}.lines`, cls: 'db-lines', d })
      }
      out.push(...texts)
      for (const a of s.arrows ?? []) {
        const [t, r, c] = a.from.split('.')
        const p = spot.get(`${t}.${r}`)
        const q = spot.get(a.to)
        if (!p || !q) continue
        const at = c === undefined ? -1 : p.names.indexOf(c)
        const right = q.x0 > p.x1
        // An arrow leaves at the edge of the table, never through the values beside its cell: the cell has a ring instead.
        const x0 = !right && q.x1 < p.x0 ? p.x0 : p.x1
        if (at >= 0) out.push({ k: 'rect', id: `arrow.${a.id}.from`, cls: 'db-ring', x: p.cells[at][0] + 1.5, y: p.y - ROW / 2 + 1.5, w: p.cells[at][1] - p.cells[at][0] - 3, h: ROW - 3, r: 3, tone: a.tone })
        let d: string
        let near: Pt
        let end: Pt
        if (right) {
          end = [q.x0 - 1, q.y]
          near = [end[0] - 10, q.y]
          const m = Math.max(10, (end[0] - x0) / 2)
          d = curve([x0, p.y], [x0 + m, p.y], [end[0] - m, q.y], end)
        } else if (q.x1 < p.x0) {
          end = [q.x1 + 1, q.y]
          near = [end[0] + 10, q.y]
          const from = p.x0
          const m = Math.max(10, (from - end[0]) / 2)
          d = curve([from, p.y], [from - m, p.y], [end[0] + m, q.y], end)
        } else if (p === q) {
          // A row that points at itself: a small loop at its side.
          end = [q.x1 + 1, q.y + 5]
          near = [end[0] + 10, end[1]]
          d = curve([x0, p.y - 5], [p.x1 + 18, p.y - 9], [p.x1 + 18, end[1]], end)
        } else {
          // Below, above, or in the same table: round the right side.
          end = [q.x1 + 1, q.y]
          near = [end[0] + 10, q.y]
          const out_ = Math.min(width - 2, Math.max(p.x1, q.x1) + 14)
          d = curve([x0, p.y], [out_ + 2, p.y], [out_ + 2, q.y], end)
        }
        out.push({ k: 'path', id: `a.${a.id}`, cls: 'db-arrow', tone: a.tone, d }, { k: 'path', id: `a.${a.id}.head`, cls: 'db-head', tone: a.tone, d: head(near, end) })
      }
      return out
    }),
  })
  return { fits: need <= width && (pad >= 6 || !icons), draw }
}

export function relationsProblems(p: RelationsPanel): string[] {
  const out: string[] = []
  const rows: string[] = []
  for (const t of p.tables) {
    if (t.id === 'a') out.push(`${p.id}: a table may not have the id “a”`)
    const names = t.cols.map((c) => col(c).name)
    rows.push(`${t.id}.*`)
    if (new Set(names).size < names.length) out.push(`${p.id}: table ${t.id} has two columns with one name`)
    if (new Set(t.rows.map((r) => r.id)).size < t.rows.length) out.push(`${p.id}: table ${t.id} has two rows with one id`)
    for (const r of t.rows) {
      rows.push(`${t.id}.${r.id}`)
      if (r.id.includes('.')) out.push(`${p.id}: the row id “${r.id}” may not hold a dot`)
      if (r.cells.length !== t.cols.length) out.push(`${p.id}: row ${r.id} of ${t.id} has ${r.cells.length} values for ${t.cols.length} columns`)
    }
  }
  const ends = (p.arrows ?? []).flatMap((a) => [a.from.split('.').slice(0, 2).join('.'), a.to])
  return [...out, ...missing(ends, rows).map((m) => `${p.id}: an arrow names ${m}, which is not a row`)]
}
