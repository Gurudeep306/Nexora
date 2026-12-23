/*
  Nexora Motion, matching: where everything goes. A run is measured first, so
  each part of the picture keeps one place through all its steps, then every
  step becomes a flat list of shapes. The stage draws the list; the tests read
  the same list to find text on text or anything outside the stage.
*/
import type { Arc, Picture, Tone } from './picture.ts'

interface Base {
  id: string
  cls: string
  tone?: string
}
export type Item =
  | (Base & { k: 'rect'; x: number; y: number; w: number; h: number; r?: number })
  | (Base & { k: 'text'; x: number; y: number; t: string; size: number; anchor?: 'start' | 'middle' })
  /** `draw` strokes are drawn from their start when they appear. */
  | (Base & { k: 'path'; d: string; box: [number, number, number, number]; draw?: boolean })
  | (Base & { k: 'dot'; x: number; y: number; r: number })

export interface Placed {
  w: number
  h: number
  steps: Item[][]
}

const CELL = 34
const MIN_CELL = 8
const PART = 26
const STACK_W = 50
const ROW = 36
const CARD_GAP = 26
const LINE = 20

const max = (xs: number[], or = 0) => xs.reduce((a, b) => Math.max(a, b), or)
const textW = (t: string, size: number) => [...t].length * size * 0.6

/** A half ellipse between two points, above (dir -1) or below (1) the line y. */
function bow(x1: number, x2: number, y: number, h: number, dir: 1 | -1) {
  return { d: `M${x1} ${y} A${(x2 - x1) / 2} ${h} 0 0 ${dir < 0 ? 1 : 0} ${x2} ${y}`, box: [x1, dir < 0 ? y - h : y, x2 - x1, h] as [number, number, number, number] }
}

export function layoutRun(pics: Picture[], width: number): Placed {
  const side = pics.some((p) => p.stack) ? STACK_W + 22 : 0
  const longest = max(pics.map((p) => p.cells?.length ?? 0))
  // With a stack the drawing is only as wide as it needs, so the stack stands close to the string.
  const W = Math.min(width, side ? Math.max(230, longest * CELL + side + 40) : 640)
  const room = W - side - 8
  const steps: Item[][] = pics.map(() => [])
  const put = (i: number, ...items: Item[]) => steps[i].push(...items)
  let y = 6

  // ── Cards
  const rows = max(pics.flatMap((p) => (p.cards ?? []).map((c) => c.row + 1)))
  if (rows) {
    const tall = 2 * 10 + 18 + LINE * max(pics.flatMap((p) => (p.cards ?? []).map((c) => c.lines.length)))
    pics.forEach((p, i) => {
      const at = new Map<string, { x: number; y: number; w: number; h: number }>()
      for (let r = 0; r < rows; r++) {
        const row = (p.cards ?? []).filter((c) => c.row === r)
        const text = row.map((c) => Math.max(textW(c.title ?? '', 12), ...c.lines.map((l) => textW(l, 14))))
        const words = text.reduce((a, b) => a + b, 0)
        // On a phone the cards give up some of their side space before anything is cut off.
        const inset = Math.max(6, Math.min(24, (W - 8 * (row.length - 1) - words) / Math.max(1, row.length)))
        const need = text.map((t) => t + inset)
        const gap = Math.max(6, Math.min(36, (W - need.reduce((a, b) => a + b, 0)) / Math.max(1, row.length)))
        let x = (W - need.reduce((a, b) => a + b, 0) - gap * (row.length - 1)) / 2
        row.forEach((c, k) => {
          at.set(c.id, { x, y: y + r * (tall + CARD_GAP), w: need[k], h: tall })
          x += need[k] + gap
        })
      }
      for (const c of p.cards ?? []) {
        const b = at.get(c.id)!
        for (const from of c.uses ?? []) {
          const f = at.get(from)
          if (!f) continue
          const x1 = f.x + f.w / 2
          const x2 = Math.max(b.x + 14, Math.min(b.x + b.w - 14, x1))
          put(i, { k: 'path', id: `use-${from}-${c.id}`, cls: 'mt-join', tone: c.tone, d: `M${x1} ${f.y} C${x1} ${f.y - 14} ${x2} ${b.y + b.h + 14} ${x2} ${b.y + b.h}`, box: [Math.min(x1, x2), b.y + b.h, Math.abs(x1 - x2), f.y - b.y - b.h], draw: true })
        }
        put(i, { k: 'rect', id: `card-${c.id}`, cls: 'mt-card', tone: c.tone, ...b, r: 8 })
        if (c.title) put(i, { k: 'text', id: `card-${c.id}-t`, cls: 'mt-card-title', x: b.x + b.w / 2, y: b.y + 19, t: c.title, size: 12 })
        const pad = (tall - 28 - LINE * c.lines.length) / 2
        c.lines.forEach((l, k) => put(i, { k: 'text', id: `card-${c.id}-${k}`, cls: 'mt-card-line', tone: c.tone, x: b.x + b.w / 2, y: b.y + 28 + pad + LINE * (k + 0.5), t: l, size: 14 }))
      }
    })
    y += rows * tall + (rows - 1) * CARD_GAP + 16
  }

  // ── Tree
  const depth = max(pics.map((p) => p.tree?.depth ?? 0))
  if (depth) {
    const r = 14
    const cell = Math.min(CELL, Math.floor(room / max(pics.map((p) => p.tree?.yield.length ?? 0), 1)))
    const base = y + r + ROW * (depth + 1) + 12
    pics.forEach((p, i) => {
      if (!p.tree) return
      const { yield: word, depth: d, tone, fresh = 0 } = p.tree
      const x0 = (W - side - word.length * cell) / 2
      const cx = (k: number) => x0 + (k + 0.5) * cell
      const mid = (word.length - 1) / 2
      const top = base - 12 - ROW * (d + 1)
      // Level 0 is S; level k is the k-th R, counted from the top.
      for (let k = 0; k <= d; k++) {
        const ny = top + k * ROW
        const added = k >= 1 && k <= fresh
        const hot = k >= 1 && (tone === 'path' || (tone === 'cut' && (k === 1 || k === d)))
        const spine = tone === 'path' || (tone === 'cut' && k >= 1 && k < d)
        put(i, { k: 'path', id: `spine${d - k}`, cls: 'mt-branch', tone: spine ? 'ink' : undefined, d: `M${cx(mid)} ${ny + r} L${cx(mid)} ${k === d ? base : ny + ROW - r}`, box: [cx(mid) - 1, ny + r, 2, k === d ? base - ny - r : ROW - 2 * r] })
        if (k < d) {
          const reach = mid - k
          for (const s of [-1, 1]) {
            const lx = cx(mid + s * reach)
            put(i, { k: 'path', id: `leaf${d - k}${s}`, cls: 'mt-branch', tone: added ? 'now' : undefined, d: `M${cx(mid) + s * r} ${ny} L${lx - s * 8} ${ny} Q${lx} ${ny} ${lx} ${ny + 8} L${lx} ${base}`, box: [Math.min(lx, cx(mid) + s * r), ny, Math.abs(lx - cx(mid)) - r, base - ny], draw: added })
          }
        }
        put(i, { k: 'dot', id: `node${d - k}`, cls: 'mt-node', tone: hot ? (tone === 'path' ? 'now' : 'ink') : undefined, x: cx(mid), y: ny, r })
        put(i, { k: 'text', id: `node${d - k}-t`, cls: 'mt-node-name', tone: hot ? 'on' : undefined, x: cx(mid), y: ny, t: k ? 'R' : 'S', size: 14 })
      }
      word.forEach((ch, k) => {
        const id = k < mid ? `l${k}` : k > mid ? `r${word.length - 1 - k}` : 'm'
        const pumpedCell = k !== mid && k > 0 && k < word.length - 1 && tone === 'cut'
        put(i, { k: 'rect', id: `y-${id}`, cls: 'mt-cell', tone: pumpedCell ? 'now' : undefined, x: x0 + k * cell + 1, y: base, w: cell - 2, h: CELL - 2, r: 4 }, { k: 'text', id: `y-${id}-t`, cls: 'mt-ch', tone: pumpedCell ? 'now' : undefined, x: cx(k), y: base + CELL / 2 - 1, t: ch, size: 14 })
      })
      parts(i, p, x0, cell, base + CELL + 4)
    })
    y = base + CELL + 4 + (pics.some((p) => p.tree && p.parts) ? PART : 0) + 4
  }

  // ── The string, its arcs, its parts and its counter
  const hasString = pics.some((p) => p.cells)
  const stringTop = y
  if (hasString) {
    const walkPad = pics.some((p) => p.walk) ? 30 : 0
    const cell = Math.max(MIN_CELL, Math.min(CELL, Math.floor((room - walkPad) / Math.max(1, longest))))
    const span = (arcs?: Arc[]) => max((arcs ?? []).map((a) => Math.abs(a.to - a.from)))
    const over = max(pics.map((p) => span(p.over)))
    const under = max(pics.map((p) => span(p.under)))
    const rise = Math.min(0.31 * cell, 92 / Math.max(1, over, under))
    const bend = (a: Arc) => 5 + (a.to - a.from) * rise
    const overH = over ? 5 + over * rise + 6 : 0
    const underH = under ? 5 + under * rise + 8 : 0
    const row = y + overH
    const h = Math.min(CELL, cell + 6)
    const partTop = row + h + 4 + underH
    const hasParts = pics.some((p) => p.cells && p.parts?.length)
    const low = max(pics.flatMap((p) => (p.walk ? p.walk.heights.map((v) => -v) : [])))
    const high = max(pics.flatMap((p) => p.walk?.heights ?? []))
    const unit = Math.min(16, 104 / Math.max(1, high + low))
    const zero = partTop + (hasParts ? PART : 0) + 16 + high * unit
    pics.forEach((p, i) => {
      if (!p.cells) return
      const x0 = (W - side - p.cells.length * cell + walkPad * 0.4) / 2
      const cx = (k: number) => x0 + (k + 0.5) * cell
      for (const [arcs, at, dir] of [[p.over, row - 3, -1], [p.under, row + h + 3, 1]] as const)
        for (const a of arcs ?? []) put(i, { k: 'path', id: `arc${dir}-${a.from}-${a.to}`, cls: 'mt-arc', tone: a.tone, ...bow(cx(a.from), cx(a.to), at, bend(a), dir), draw: true })
      p.cells.forEach((c, k) => put(i, { k: 'rect', id: `c-${c.id}`, cls: 'mt-cell', tone: c.tone, x: x0 + k * cell + 1, y: row, w: cell - 2, h, r: 4 }, { k: 'text', id: `c-${c.id}-t`, cls: 'mt-ch', tone: c.tone, x: cx(k), y: row + h / 2, t: c.ch, size: cell < 14 ? 12 : cell < 22 ? 13 : 15 }))
      if (!p.cells.length) put(i, { k: 'text', id: 'empty', cls: 'mt-quiet', x: (W - side) / 2, y: row + h / 2, t: 'ε', size: 15 })
      parts(i, p, x0, cell, partTop)
      if (p.walk) {
        const { heights, from = -1, tone } = p.walk
        const px = (k: number) => x0 + k * cell
        const py = (v: number) => zero - v * unit
        put(i, { k: 'path', id: 'zero', cls: 'mt-zero', d: `M${x0 - 6} ${zero} L${x0 + p.cells.length * cell + 6} ${zero}`, box: [x0 - 6, zero, p.cells.length * cell + 12, 0] }, { k: 'text', id: 'zero-t', cls: 'mt-quiet', x: x0 - 16, y: zero, t: '0', size: 12 })
        for (let k = 1; k < heights.length; k++) {
          const hot = from < 0 ? tone : k > from ? tone : undefined
          put(i, { k: 'path', id: `w${k}`, cls: 'mt-walk', tone: hot, d: `M${px(k - 1)} ${py(heights[k - 1])} L${px(k)} ${py(heights[k])}`, box: [px(k - 1), Math.min(py(heights[k - 1]), py(heights[k])), cell, Math.abs(heights[k] - heights[k - 1]) * unit], draw: true })
        }
        const last = heights.length - 1
        put(i, { k: 'dot', id: 'walker', cls: 'mt-walker', tone, x: px(last), y: py(heights[last]), r: 5 })
      }
    })
    y = hasWalk(pics) ? zero + low * unit + 14 : partTop + (hasParts ? PART : 0) + 4
  }

  // ── The stack, beside whatever is there
  if (side) {
    const cap = max(pics.map((p) => p.stack?.items.length ?? 0), 3)
    const item = cap > 8 ? 20 : 26
    const need = cap * item + 34
    const alone = !hasString && !depth
    const bottom = Math.max(y - 26, stringTop + need - 22)
    const x = alone ? (W - STACK_W) / 2 : W - STACK_W - 4
    pics.forEach((p, i) => {
      if (!p.stack) return
      const top = bottom - cap * item - 6
      put(i, { k: 'path', id: 'tray', cls: 'mt-tray', d: `M${x} ${top} L${x} ${bottom} L${x + STACK_W} ${bottom} L${x + STACK_W} ${top}`, box: [x, top, STACK_W, bottom - top] }, { k: 'text', id: 'tray-t', cls: 'mt-quiet', x: x + STACK_W / 2, y: bottom + 15, t: p.stack.name ?? 'Stack', size: 12 })
      p.stack.items.forEach((t, k) => {
        const topmost = k === p.stack!.items.length - 1
        const tone = p.stack!.hot === k ? 'now' : topmost && p.stack!.tone ? p.stack!.tone : undefined
        const cy = bottom - 3 - (k + 0.5) * item
        put(i, { k: 'rect', id: `st${k}`, cls: 'mt-cell mt-plate', tone, x: x + 4, y: cy - item / 2 + 1, w: STACK_W - 8, h: item - 2, r: 4 }, { k: 'text', id: `st${k}-t`, cls: 'mt-ch', tone, x: x + STACK_W / 2, y: cy, t, size: 13 })
      })
    })
    y = Math.max(y, bottom + 26)
  }

  // ── The number line
  const ln = pics.find((p) => p.line)?.line
  if (ln) {
    const x0 = 12
    const unit = (W - 24) / ln.max
    const cx = (v: number) => x0 + v * unit
    const reach = max(pics.flatMap((p) => (p.line?.over ?? []).map((a) => a.to - a.from)))
    const down = max(pics.flatMap((p) => (p.line?.under ?? []).map((a) => a.to - a.from)))
    const rise = Math.min(0.32 * unit, 88 / Math.max(1, reach))
    const bend = (a: Arc) => 7 + (a.to - a.from) * rise
    const at = y + (reach ? 7 + reach * rise + 20 : 10)
    pics.forEach((p, i) => {
      const l = p.line
      if (!l) return
      put(i, { k: 'path', id: 'axis', cls: 'mt-zero mt-axis', d: `M${cx(0)} ${at} L${cx(l.max)} ${at}`, box: [cx(0), at, cx(l.max) - cx(0), 0] })
      for (const a of l.over ?? []) {
        put(i, { k: 'path', id: `gap-${a.from}`, cls: 'mt-arc', tone: a.tone, ...bow(cx(a.from), cx(a.to), at - 7, bend(a), -1), draw: true })
        if (a.label) put(i, { k: 'text', id: `gap-${a.from}-t`, cls: 'mt-gap', tone: a.tone, x: (cx(a.from) + cx(a.to)) / 2, y: at - 7 - bend(a) - 9, t: a.label, size: 12 })
      }
      for (const a of l.under ?? []) {
        put(i, { k: 'path', id: `try-${a.from}-${a.to}`, cls: 'mt-arc', tone: a.tone, ...bow(cx(a.from), cx(a.to), at + 27, bend(a), 1), draw: true })
        if (a.label) put(i, { k: 'text', id: `try-${a.from}-t`, cls: 'mt-gap', tone: a.tone, x: Math.max(14, (cx(a.from) + cx(a.to)) / 2), y: at + 27 + bend(a) + 10, t: a.label, size: 12 })
      }
      let clear = -Infinity // on a phone a number is left out where it would touch the one before it
      for (const v of l.dots) {
        put(i, { k: 'dot', id: `d${v}`, cls: 'mt-dot', x: cx(v), y: at, r: 4 })
        const half = String(v).length * 3.7
        if (cx(v) - half < clear) continue
        put(i, { k: 'text', id: `d${v}-t`, cls: 'mt-num', x: cx(v), y: at + 16, t: String(v), size: 12 })
        clear = cx(v) + half + 5
      }
      for (const v of l.hot ?? []) {
        put(i, { k: 'dot', id: `h${v}`, cls: 'mt-hole', x: cx(v), y: at, r: 4 })
      }
    })
    y = at + 27 + (down ? 7 + down * rise + 22 : 4)
  }

  // ── The grid of pairs
  const g = pics.find((p) => p.grid)?.grid
  if (g) {
    const cell = Math.min(32, Math.floor((W - 40) / g.size))
    const x0 = (W - g.size * cell) / 2 + 10
    pics.forEach((p, i) => {
      if (!p.grid) return
      for (let a = 0; a < g.size; a++) {
        put(i, { k: 'text', id: `ga${a}`, cls: 'mt-num', x: x0 + (a + 0.5) * cell, y: y + 30, t: String(a), size: 12 }, { k: 'text', id: `gb${a}`, cls: 'mt-num', x: x0 - 12, y: y + 42 + (a + 0.5) * cell, t: String(a), size: 12 })
        for (let b = 0; b < g.size; b++) put(i, { k: 'rect', id: `g${a}-${b}`, cls: 'mt-sq', tone: p.grid.at(a, b), x: x0 + a * cell + 2, y: y + 42 + b * cell + 2, w: cell - 4, h: cell - 4, r: 4 })
      }
      put(i, { k: 'text', id: 'gi', cls: 'mt-quiet', x: x0 + (g.size * cell) / 2, y: y + 10, t: 'number of a’s (i)', size: 12 }, { k: 'text', id: 'gj', cls: 'mt-quiet', x: x0 - 12, y: y + 30, t: 'j', size: 12 })
    })
    y += 42 + g.size * cell + 4
  }

  /** Names of pieces of the string: a rule under the cells and a word under the rule. */
  function parts(i: number, p: Picture, x0: number, cell: number, top: number) {
    for (const q of p.parts ?? []) {
      const [a, b] = [x0 + q.from * cell + 2, x0 + (q.to + 1) * cell - 2]
      put(i, { k: 'path', id: `p-${q.from}-${q.to}`, cls: 'mt-brace', tone: q.tone, d: `M${a} ${top} L${b} ${top}`, box: [a, top, b - a, 0] }, { k: 'text', id: `p-${q.from}-${q.to}-t`, cls: 'mt-part', tone: q.tone, x: (a + b) / 2, y: top + 14, t: q.text, size: 13 })
    }
  }

  return { w: W, h: Math.ceil(y + 4), steps }
}

const hasWalk = (pics: Picture[]) => pics.some((p) => p.walk)

/** What is wrong with a drawing: text on text, small text, anything outside the stage. [] when it is clean. */
export function layoutProblems(l: Placed): string[] {
  const out: string[] = []
  l.steps.forEach((items, s) => {
    const texts = items.flatMap((t) => (t.k === 'text' ? [{ t: t.t, id: t.id, size: t.size, x: t.x - textW(t.t, t.size) / 2, y: t.y - t.size * 0.42, w: textW(t.t, t.size), h: t.size * 0.84 }] : []))
    const seen = new Set<string>()
    for (const it of items) {
      if (seen.has(it.id)) out.push(`step ${s}: two shapes called ${it.id}`)
      seen.add(it.id)
      const b = it.k === 'path' ? it.box : it.k === 'rect' ? [it.x, it.y, it.w, it.h] : it.k === 'dot' ? [it.x - it.r, it.y - it.r, 2 * it.r, 2 * it.r] : null
      if (b && (b[0] < -0.5 || b[1] < -0.5 || b[0] + b[2] > l.w + 0.5 || b[1] + b[3] > l.h + 0.5)) out.push(`step ${s}: ${it.id} leaves the stage`)
    }
    texts.forEach((a, i) => {
      if (a.size < 12) out.push(`step ${s}: “${a.t}” is too small`)
      if (a.x < -1 || a.x + a.w > l.w + 1 || a.y < 0 || a.y + a.h > l.h) out.push(`step ${s}: “${a.t}” leaves the stage`)
      for (const b of texts.slice(i + 1)) if (a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1) out.push(`step ${s}: “${a.t}” sits on “${b.t}”`)
    })
  })
  return out
}

export type { Tone }
