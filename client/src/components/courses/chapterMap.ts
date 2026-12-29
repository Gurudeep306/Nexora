/*
  The layout of a subject's chapter map (SubjectWeb): every chapter inside the
  space there is, with no scrolling. The chapters' columns come from the build
  (a chapter sits after everything it needs). When all the columns do not fit
  side by side, they fold into rows that turn at each end, like a snake:

      1 → 2 → 3 ┐
      6 ← 5 ← 4 ┘

  (the second row also runs bottom to top, so links round the end stay nested),
  so a link always joins neighbours and never crosses a box. A link that jumps
  over a column gets an empty place in it to pass through. Of the folds that
  fit, the one with the largest text wins, then the one with the fewest rows.
  Where even small text does not fit (a long course on a phone), the boxes keep
  the number, the title and the progress bar, and leave out the lesson count.

  Pure: sizes in, positions out. The text is measured by the caller.
*/
export type MapChapter = { id: string; title: string; at: [number, number] }
export type MapSpace = {
  w: number
  h: number
  /** Width of a text at a size in px. */
  measure: (text: string, px: number) => number
  /** The reader's text size against the usual 16px. */
  scale?: number
}
export type MapBox = { id: string; x: number; y: number; w: number; h: number }
export type ChapterMapLayout = {
  w: number
  h: number
  /** Title and small text sizes, px. */
  title: number
  meta: number
  /** Narrow boxes say "2 of 8", not "2 of 8 lessons". */
  short: boolean
  /** The number sits in the title's first line and the lesson count is left out. */
  compact: boolean
  /** No room for the number either. */
  tight: boolean
  padX: number
  padY: number
  boxes: MapBox[]
  links: { from: string; to: string; d: string }[]
}

/** Line height of a title and of the small line, and the box's inner spacing (SubjectWeb sets the same). */
export const TITLE_LH = 1.25
export const META_LH = 1.4
export const LINE_GAP = 3
/** The number's round badge, against the small text's size. */
export const BADGE = 1.7
export const BADGE_GAP = 6

const SIZES: { title: number; meta: number; compact: boolean; tight?: boolean }[] = [
  { title: 15, meta: 12, compact: false },
  { title: 14, meta: 12, compact: false },
  { title: 13, meta: 11.5, compact: false },
  { title: 12, meta: 11, compact: false },
  { title: 13, meta: 11, compact: true },
  { title: 12, meta: 11, compact: true },
  { title: 11.5, meta: 11, compact: true },
  // A course of twenty chapters on a small phone: the words get the whole box, and the numbers stand in the chapter list only.
  { title: 11, meta: 11, compact: true, tight: true },
]
const MAX_W = 260
const MAX_H = 124
const DART = 5

/** Lines a title takes in a width, broken between words, the first line starting after `indent`; Infinity when a word does not fit. */
export function linesOf(title: string, width: number, px: number, measure: MapSpace['measure'], indent = 0): number {
  let lines = 1
  let line = ''
  for (const word of title.split(/\s+/)) {
    if (measure(word, px) > width) return Infinity
    const next = line ? `${line} ${word}` : word
    if (measure(next, px) + (lines === 1 ? indent : 0) <= width) line = next
    else {
      lines++
      line = word
    }
  }
  return lines
}

type Place = { id: string; wire?: undefined } | { id?: undefined; wire: number }

/** The columns, each top to bottom, with a place for every link that passes through. */
function columnsOf(chapters: MapChapter[], links: [string, string][]) {
  const xs = [...new Set(chapters.map((c) => Math.round(c.at[0])))].sort((a, b) => a - b)
  const col = new Map(chapters.map((c) => [c.id, xs.indexOf(Math.round(c.at[0]))]))
  const y = new Map(chapters.map((c) => [c.id, c.at[1]]))
  const cols: { place: Place; y: number }[][] = xs.map(() => [])
  for (const c of chapters) cols[col.get(c.id)!].push({ place: { id: c.id }, y: c.at[1] })
  const known = links.filter(([a, b]) => col.has(a) && col.has(b) && col.get(a)! < col.get(b)!)
  known.forEach(([a, b], i) => {
    for (let k = col.get(a)! + 1; k < col.get(b)!; k++) cols[k].push({ place: { wire: i }, y: y.get(b)! })
  })
  return { links: known, cols: cols.map((c) => c.sort((p, q) => p.y - q.y).map((p) => p.place)) }
}

export function layoutChapterMap(chapters: MapChapter[], allLinks: [string, string][], space: MapSpace): ChapterMapLayout {
  const { cols, links } = columnsOf(chapters, allLinks)
  const { measure, scale = 1 } = space
  const titleOf = new Map(chapters.map((c) => [c.id, c.title]))
  const narrow = space.w < 480
  // Space kept free at the sides for the links that turn to the next row, and inside the boxes.
  const turn = narrow ? 16 : 24
  const padY = narrow ? 5 : 7
  const gx = narrow ? 16 : Math.max(22, Math.min(56, space.w * 0.045))
  const least = narrow ? 5 : 8
  const leastBand = narrow ? 9 : 14
  const room = space.h - 1 // whole pixels

  type Row = { tall: number; bh: number }
  type Fit = { k: number; bw: number; rows: Row[]; gy: number; band: number; side: number; title: number; meta: number; compact: boolean; tight: boolean; over: number; padX: number }
  const heightOf = (rows: Row[], gy: number, band: number) => rows.reduce((h, r) => h + r.tall * r.bh + (r.tall - 1) * gy, 0) + (rows.length - 1) * band + 4

  let best: Fit | null = null
  for (const size of SIZES) {
    const title = size.title * scale
    const meta = size.meta * scale
    const padX = size.tight ? 5 : narrow ? 8 : 10
    const indent = size.compact && !size.tight ? BADGE * meta + BADGE_GAP : 0
    for (let k = cols.length; k >= Math.min(2, cols.length); k--) {
      const side = k < cols.length ? turn : 2
      const bw = Math.min(MAX_W, (space.w - 2 * side - gx * (k - 1)) / k)
      if (bw < 56) continue
      const need: Row[] = []
      for (let i = 0; i < cols.length; i += k) {
        const row = cols.slice(i, i + k)
        const lines = Math.max(...row.flat().map((p) => (p.id === undefined ? 1 : linesOf(titleOf.get(p.id)!, bw - 2 * padX - 1, title, measure, indent))))
        const text = lines * title * TITLE_LH + (size.compact ? 0 : LINE_GAP + BADGE * meta)
        need.push({ tall: Math.max(...row.map((c) => c.length)), bh: Math.ceil(2 * padY + text + 2) })
      }
      if (need.some((r) => !Number.isFinite(r.bh))) continue
      const count = need.reduce((n, r) => n + r.tall, 0)
      // Tight spacing first; what is left over goes to the boxes, then between them.
      const spare = room - heightOf(need, least, leastBand)
      const grow = (Math.max(0, spare) * 0.6) / count
      const rows = need.map((r) => ({ ...r, bh: Math.max(r.bh, Math.min(MAX_H, r.bh * 1.35, r.bh + grow)) }))
      const gaps = count - rows.length + 2 * (rows.length - 1)
      const more = gaps ? Math.max(0, room - heightOf(rows, least, leastBand)) / gaps : 0
      const fit: Fit = { k, bw, rows, gy: least + Math.min(12, more), band: leastBand + Math.min(34, 2 * more), side, title, meta, compact: size.compact, tight: !!size.tight, over: Math.max(0, -spare), padX }
      // Larger text wins (sizes run from large to small), then fewer rows (k runs from wide to narrow).
      if (!fit.over) return place(fit)
      if (!best || fit.over < best.over) best = fit
    }
  }
  // No fold fits (a very low window): the one that needs the least height.
  return place(
    best ?? { k: 1, bw: Math.min(MAX_W, space.w - 2 * turn), rows: cols.map((c) => ({ tall: c.length, bh: 80 * scale })), gy: least, band: leastBand, side: turn, title: 12 * scale, meta: 11 * scale, compact: false, tight: false, over: 0, padX: 8 },
  )

  function place(f: Fit): ChapterMapLayout {
    const inner = f.k * f.bw + (f.k - 1) * gx
    const w = inner + 2 * f.side
    const boxes: MapBox[] = []
    // Where a link enters and leaves each place, by chapter, or by link and column for a pass-through.
    type Port = { in: [number, number]; out: [number, number]; dir: 1 | -1; row: number }
    const port = new Map<string, Port>()
    let top = 2
    f.rows.forEach(({ tall, bh }, row) => {
      const dir: 1 | -1 = row % 2 ? -1 : 1
      const bandH = tall * bh + (tall - 1) * f.gy
      cols.slice(row * f.k, row * f.k + f.k).forEach((places, i) => {
        const at = dir === 1 ? i : f.k - 1 - i
        const x = f.side + at * (f.bw + gx)
        const h = places.length * bh + (places.length - 1) * f.gy
        places.forEach((p, order) => {
          const j = dir === 1 ? order : places.length - 1 - order
          const y = top + (bandH - h) / 2 + j * (bh + f.gy)
          const mid = y + bh / 2
          const back = dir === 1 ? x : x + f.bw
          const front = dir === 1 ? x + f.bw : x
          if (p.id !== undefined) boxes.push({ id: p.id, x, y, w: f.bw, h: bh })
          port.set(p.id ?? `${p.wire}:${row * f.k + i}`, { in: [back, mid], out: [front, mid], dir, row })
        })
      })
      top += bandH + f.band
    })
    const colOf = new Map(cols.flatMap((c, i) => c.flatMap((p) => (p.id !== undefined ? [[p.id, i] as const] : []))))
    const stopsOf = links.map(([from, to], i) => {
      const stops = [port.get(from)!]
      for (let k = colOf.get(from)! + 1; k < colOf.get(to)!; k++) stops.push(port.get(`${i}:${k}`)!)
      return [...stops, port.get(to)!]
    })
    // Links that turn at the same end each keep their own lane, by where they start: the highest start is outermost.
    const lanes = new Map<number, number[]>()
    for (const stops of stopsOf)
      for (let s = 1; s < stops.length; s++) {
        const a = stops[s - 1]
        if (a.row === stops[s].row) continue
        const at = lanes.get(a.row) ?? []
        if (!at.includes(a.out[1])) lanes.set(a.row, [...at, a.out[1]].sort((p, q) => p - q))
      }
    const laneOf = (a: Port) => {
      const at = lanes.get(a.row)!
      const step = at.length > 1 ? Math.min(9, (turn - 11) / (at.length - 1)) : 0
      return turn - 5 - at.indexOf(a.out[1]) * step
    }
    const n = (v: number) => Math.round(v * 10) / 10
    const drawn = links.map(([from, to], i) => {
      const stops = stopsOf[i]
      let d = `M${n(stops[0].out[0])} ${n(stops[0].out[1])}`
      for (let s = 1; s < stops.length; s++) {
        const a = stops[s - 1]
        const b = stops[s]
        const last = s === stops.length - 1
        const [x1, y1] = a.out
        // Stop short of the box, so the arrow's tip touches it.
        const x2 = b.in[0] - (last ? b.dir * DART : 0)
        const y2 = b.in[1]
        if (a.row === b.row) {
          const mx = (x1 + x2) / 2
          d += ` C${n(mx)} ${n(y1)} ${n(mx)} ${n(y2)} ${n(x2)} ${n(y2)}`
        } else {
          // Round the end of the row, down to the next one.
          const edge = a.dir === 1 ? Math.max(x1, b.in[0]) + laneOf(a) : Math.min(x1, b.in[0]) - laneOf(a)
          const r = Math.min(12, Math.abs(edge - x1), (y2 - y1) / 2)
          d += ` H${n(edge - a.dir * r)} Q${n(edge)} ${n(y1)} ${n(edge)} ${n(y1 + r)} V${n(y2 - r)} Q${n(edge)} ${n(y2)} ${n(edge - a.dir * r)} ${n(y2)} H${n(x2)}`
        }
        if (!last) d += ` H${n(b.out[0])}`
      }
      return { from, to, d }
    })
    return {
      w: n(w),
      h: Math.ceil(top - f.band + 2),
      title: f.title,
      meta: f.meta,
      short: measure('00 of 00 lessons', f.meta) + BADGE * f.meta + BADGE_GAP > f.bw - 2 * f.padX,
      compact: f.compact,
      tight: f.tight,
      padX: f.padX,
      padY,
      boxes,
      links: drawn,
    }
  }
}
