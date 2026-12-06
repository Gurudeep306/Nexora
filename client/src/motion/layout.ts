/*
  Nexora Motion: layout. Places every block of a frame from the structure it
  belongs to, for a given width, so the same lesson reads on a phone and a
  wide screen. Sizes are measured from the text they hold (uniform across the
  whole lesson per structure, so blocks never resize between steps).
  Units are CSS pixels at scale 1.
*/
import type { Block, Frame, Lesson, Structure } from './model.ts'

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface Placed extends Rect {
  id: string
  /** Where pointer tags sit for this block. */
  tagSide: 'top' | 'bottom' | 'right'
  /** How this block arrives and leaves (stack drops in, queue slides in). */
  enter: [number, number]
  /** The block's `under` caption sits to its left (hash buckets) instead of under it. */
  capLeft?: boolean
}

export interface Caption {
  id: string
  text: string
  x: number
  y: number
}

/** A tray drawn behind a structure (stack, queue, array). */
export interface Tray extends Rect {
  id: string
  /** Open side of the tray, if any (a stack is open at the top). */
  open?: 'top'
}

export interface FrameLayout {
  blocks: Record<string, Placed>
  titles: Caption[]
  trays: Tray[]
  /** Everything drawn, for the camera. */
  bounds: Rect
  /** Which layout was chosen. */
  narrow: boolean
}

/* -------------------------------------------------------------- measuring */

export const FONT = {
  value: '600 18px var(--font-mono)',
  valueSize: 18,
  small: 11.5,
  tag: 12.5,
}

let ctx: CanvasRenderingContext2D | null | undefined
const cache = new Map<string, number>()

/** Width of text in px. Uses a canvas in the browser; an even estimate elsewhere (tests). */
export function textWidth(text: string, size: number, mono = true, weight = 600): number {
  const key = `${size}|${mono}|${weight}|${text}`
  const hit = cache.get(key)
  if (hit !== undefined) return hit
  if (ctx === undefined) {
    try {
      ctx = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d')
    } catch {
      ctx = null
    }
  }
  let w: number
  if (ctx) {
    const family = mono ? "'JetBrains Mono Variable', ui-monospace, monospace" : "'Geist Variable', system-ui, sans-serif"
    ctx.font = `${weight} ${size}px ${family}`
    w = ctx.measureText(text).width
  } else {
    w = text.length * size * (mono ? 0.6 : 0.56)
  }
  cache.set(key, w)
  return w
}

const show = (v: string | number | null) => (v === null ? '' : String(v))

/** Sizes per structure, the widest any frame of the lesson needs. */
export interface Metrics {
  /** record: width of the data compartment; cell/circle: the block's width. */
  data: Record<string, number>
  /** Most slots a stack or queue ever holds in the lesson (its tray keeps that size). */
  cap: Record<string, number>
}

const REF_W = 54
const RECORD_H = 60
const CELL = 52
const CIRCLE = 48

export function measureLesson(lesson: Lesson): Metrics {
  const data: Record<string, number> = {}
  const cap: Record<string, number> = {}
  for (const f of lesson.frames)
    for (const s of f.structures) cap[s.id] = Math.max(cap[s.id] ?? 0, (s.order ?? []).length)
  for (const f of lesson.frames)
    for (const b of Object.values(f.blocks)) {
      const s = f.structures.find((x) => x.id === b.of)
      const key = `${b.of}:${b.shape}`
      const v = b.fields.find((x) => !x.ref)
      const text = v ? show(v.value) : ''
      const tw = textWidth(text, FONT.valueSize)
      let need: number
      if (b.shape === 'record') need = Math.max(58, tw + 30)
      else if (b.shape === 'circle') need = Math.max(CIRCLE, tw + 20)
      else need = Math.max(s?.kind === 'stack' ? 96 : s?.kind === 'hash' ? 46 : CELL, tw + 24)
      data[key] = Math.max(data[key] ?? 0, Math.min(need, 220))
    }
  return { data, cap }
}

export function blockSize(b: Block, m: Metrics, s?: Structure): { w: number; h: number } {
  const d = m.data[`${b.of}:${b.shape}`] ?? CELL
  if (b.shape === 'record') return { w: d + REF_W, h: RECORD_H }
  if (b.shape === 'circle') return { w: d, h: Math.max(CIRCLE, Math.min(d, 64)) }
  if (s?.kind === 'stack') return { w: d, h: 44 }
  if (s?.kind === 'hash') return { w: d, h: 46 }
  return { w: d, h: CELL }
}

/** The data compartment's width inside a record (the rest is the reference). */
export const refWidth = REF_W

/* ---------------------------------------------------------------- layout */

const TAG_BAND = 34
const TITLE_H = 26

interface Built {
  blocks: Placed[]
  trays: Tray[]
  w: number
  h: number
}

type Builder = (s: Structure, f: Frame, m: Metrics, width: number) => Built

const size = (f: Frame, m: Metrics, s: Structure, id: string) => blockSize(f.blocks[id], m, s)

function refOf(f: Frame, id: string, key = 'next'): string | null {
  const v = f.blocks[id]?.fields.find((x) => x.key === key)?.value
  return typeof v === 'string' && f.blocks[v] ? v : null
}

/** A linked list: the chain from its root in rows, unlinked records hovering under the gap they will fill. */
const list: Builder = (s, f, m, width) => {
  const slots = s.slots ?? {}
  const chain = Object.keys(slots).filter((id) => f.blocks[id]).sort((a, b) => slots[a] - slots[b])
  const any = chain[0] ?? Object.keys(s.float ?? {})[0]
  if (!any) return { blocks: [], trays: [], w: 0, h: 0 }
  const { w, h } = size(f, m, s, any)
  const gap = 56
  const perRow = Math.max(1, Math.floor((width + gap) / (w + gap)))
  const rows = Math.max(1, Math.ceil((Math.max(-1, ...chain.map((id) => slots[id])) + 1) / perRow))
  const floats = Object.entries(s.float ?? {}).filter(([id]) => f.blocks[id])
  const rowH = TAG_BAND + h + (floats.length ? 0 : 0)
  const floatBand = h + 64
  const rowStride = rowH + 40
  const out: Placed[] = []
  chain.forEach((id) => {
    const i = slots[id]
    const r = Math.floor(i / perRow)
    const c = i % perRow
    out.push({ id, x: c * (w + gap), y: TAG_BAND + r * (rowStride + (floats.length ? floatBand : 0)), w, h, tagSide: 'top', enter: [0, 14] })
  })
  // Floating records: under the gap after the block they will follow.
  const used = new Map<number, number>()
  floats.forEach(([id, near]) => {
    const n = near ? out.find((p) => p.id === near) : undefined
    const ref = refOf(f, id)
    const into = ref ? out.find((p) => p.id === ref) : undefined
    let x: number
    let row: number
    if (n) {
      x = n.x + (w + gap) / 2
      row = Math.round((n.y - TAG_BAND) / (rowStride + floatBand))
    } else if (into) {
      x = into.x - (w + gap) / 2
      row = Math.round((into.y - TAG_BAND) / (rowStride + floatBand))
    } else {
      x = out.length ? out[out.length - 1].x + w + gap : 0
      row = 0
    }
    x = Math.max(0, Math.min(x, Math.max(0, width - w)))
    const k = used.get(Math.round(x)) ?? 0
    used.set(Math.round(x), k + 1)
    const y = TAG_BAND + row * (rowStride + floatBand) + h + 64 + k * (h + 20)
    out.push({ id, x: x + k * 12, y, w, h, tagSide: 'bottom', enter: [0, 16] })
  })
  const maxX = Math.max(...out.map((p) => p.x + p.w))
  const maxY = Math.max(...out.map((p) => p.y + p.h + (p.tagSide === 'bottom' ? TAG_BAND : 0)))
  return { blocks: out, trays: [], w: maxX, h: Math.max(maxY, rows * rowStride) }
}

/** An array: slots in a row (wrapping on a phone), index under each. Pointers sit below. */
const array: Builder = (s, f, m, width) => {
  const order = s.order ?? []
  const first = order.find((x) => x && f.blocks[x])
  if (!first && !order.length) return { blocks: [], trays: [], w: 0, h: 0 }
  let { w, h } = first ? size(f, m, s, first) : { w: CELL, h: CELL }
  const gap = 8
  const pad = 8
  // Shrink cells a little before wrapping.
  while (order.length * (w + gap) + 2 * pad > width && w > 40) {
    w -= 2
    h = Math.max(40, h - 1)
  }
  const perRow = Math.max(1, Math.floor((width - 2 * pad + gap) / (w + gap)))
  const rows = Math.ceil(order.length / perRow)
  const rowH = h + 22 + TAG_BAND + 8
  const out: Placed[] = []
  order.forEach((id, i) => {
    if (!id || !f.blocks[id]) return
    const r = Math.floor(i / perRow)
    const c = i % perRow
    out.push({ id, x: pad + c * (w + gap), y: pad + r * rowH, w, h, tagSide: 'bottom', enter: [0, -16] })
  })
  const cols = Math.min(order.length, perRow)
  const trays: Tray[] = []
  for (let r = 0; r < rows; r++) {
    const n = Math.min(perRow, order.length - r * perRow)
    trays.push({ id: `${s.id}-tray${r}`, x: 0, y: r * rowH, w: 2 * pad + n * (w + gap) - gap, h: h + 2 * pad })
  }
  return { blocks: out, trays, w: 2 * pad + cols * (w + gap) - gap, h: rows * rowH - 8 }
}

/** A stack: bottom up in an open tray; pushes drop in from above. */
const stack: Builder = (s, f, m) => {
  const order = (s.order ?? []).filter((x): x is string => !!x && !!f.blocks[x])
  const probe = order[0] ? size(f, m, s, order[0]) : { w: m.data[`${s.id}:cell`] ?? 96, h: 44 }
  const { w, h } = probe
  const gap = 6
  const pad = 8
  const cap = Math.max(3, Math.min(8, m.cap[s.id] ?? 0))
  const trayH = pad + cap * (h + gap) + pad
  const out: Placed[] = order.map((id, i) => ({
    id,
    x: pad,
    y: trayH - pad - (i + 1) * (h + gap) + gap,
    w,
    h,
    tagSide: 'right',
    enter: [0, -40],
  }))
  return { blocks: out, trays: [{ id: `${s.id}-tray`, x: 0, y: 0, w: w + 2 * pad, h: trayH, open: 'top' }], w: w + 2 * pad + 70, h: trayH }
}

/** A queue: front on the left, new items slide in from the right. */
const queue: Builder = (s, f, m, width) => {
  const order = (s.order ?? []).filter((x): x is string => !!x && !!f.blocks[x])
  const { w, h } = order[0] ? size(f, m, s, order[0]) : { w: CELL, h: CELL }
  const gap = 8
  const pad = 8
  const cap = Math.max(3, Math.min(8, m.cap[s.id] ?? 0))
  const perRow = Math.max(1, Math.floor((width - 2 * pad + gap) / (w + gap)))
  const n = Math.min(cap, perRow)
  const out: Placed[] = order.map((id, i) => ({ id, x: pad + i * (w + gap), y: pad, w, h, tagSide: 'bottom', enter: [36, 0] }))
  const tw = 2 * pad + n * (w + gap) - gap
  return { blocks: out, trays: [{ id: `${s.id}-tray`, x: 0, y: 0, w: tw, h: h + 2 * pad }], w: tw, h: h + 2 * pad + TAG_BAND }
}

/** A tree: in-order columns for binary trees (sides kept), centred parents for others. */
const tree: Builder = (s, f, m, width) => {
  const kids = s.children ?? {}
  const root = s.root && f.blocks[s.root] ? s.root : null
  if (!root) return { blocks: [], trays: [], w: 0, h: 0 }
  const binary = Object.values(kids).every((k) => k.length <= 2)
  const col = new Map<string, number>()
  const depth = new Map<string, number>()
  let next = 0
  const live = (id: string | null): id is string => !!id && !!f.blocks[id]
  const walkBinary = (id: string, d: number) => {
    depth.set(id, d)
    const [l, r] = kids[id] ?? []
    if (live(l)) walkBinary(l, d + 1)
    else if (live(r)) next += 0.5
    col.set(id, next++)
    if (live(r)) walkBinary(r, d + 1)
    else if (live(l)) next += 0.5
  }
  const walkGeneral = (id: string, d: number): number => {
    depth.set(id, d)
    const ks = (kids[id] ?? []).filter(live)
    if (!ks.length) {
      col.set(id, next++)
      return col.get(id)!
    }
    const xs = ks.map((k) => walkGeneral(k, d + 1))
    col.set(id, (xs[0] + xs[xs.length - 1]) / 2)
    return col.get(id)!
  }
  if (binary) walkBinary(root, 0)
  else walkGeneral(root, 0)
  const { w, h } = size(f, m, s, root)
  const cols = Math.max(...col.values()) + 1
  const levels = Math.max(...depth.values()) + 1
  const sx = Math.max(w + 6, Math.min(w + 30, (width - w) / Math.max(1, cols - 1)))
  const sy = h + 44
  const out: Placed[] = [...col.keys()].map((id) => ({
    id,
    x: col.get(id)! * sx,
    y: TAG_BAND + depth.get(id)! * sy,
    w,
    h,
    tagSide: 'top',
    enter: [0, -14],
  }))
  return { blocks: out, trays: [], w: (cols - 1) * sx + w, h: TAG_BAND + (levels - 1) * sy + h + 18 }
}

/** A graph: author's grid positions, spaced to the width. */
const graph: Builder = (s, f, m, width) => {
  const at = s.at ?? {}
  const ids = Object.keys(at).filter((id) => f.blocks[id])
  if (!ids.length) return { blocks: [], trays: [], w: 0, h: 0 }
  const { w, h } = size(f, m, s, ids[0])
  const maxC = Math.max(...ids.map((id) => at[id][0]))
  const maxR = Math.max(...ids.map((id) => at[id][1]))
  const sx = maxC ? Math.max(w + 34, Math.min(132, (width - w) / maxC)) : 0
  const sy = Math.max(h + 44, Math.min(108, sx * 0.85))
  const out: Placed[] = ids.map((id) => ({ id, x: at[id][0] * sx, y: TAG_BAND + at[id][1] * sy, w, h, tagSide: 'top', enter: [0, 0] }))
  return { blocks: out, trays: [], w: maxC * sx + w, h: TAG_BAND + maxR * sy + h + 18 }
}

/** A hash table: buckets down the left, each bucket's chain to its right. */
const hash: Builder = (s, f, m, width) => {
  const order = (s.order ?? []).filter((x): x is string => !!x && !!f.blocks[x])
  if (!order.length) return { blocks: [], trays: [], w: 0, h: 0 }
  const b = size(f, m, s, order[0])
  const recId = Object.values(f.blocks).find((x) => x.of === s.id && x.shape === 'record')?.id
  const rec = recId ? size(f, m, s, recId) : { w: 112, h: RECORD_H }
  const rowH = Math.max(b.h, rec.h) + 16
  const gap = 40
  const out: Placed[] = []
  const pad = 8
  let maxX = b.w
  let y = pad
  order.forEach((bid) => {
    out.push({ id: bid, x: pad + 22, y: y + (rowH - 16 - b.h) / 2, w: b.w, h: b.h, tagSide: 'right', enter: [0, 0], capLeft: true })
    let x = pad + 22 + b.w + gap
    let at = refOf(f, bid, 'head')
    const seen = new Set<string>()
    let line = 0
    while (at && !seen.has(at)) {
      seen.add(at)
      if (x + rec.w > width && x > pad + 22 + b.w + gap) {
        line++
        x = pad + 22 + b.w + gap
      }
      out.push({ id: at, x, y: y + line * (rec.h + 14), w: rec.w, h: rec.h, tagSide: 'bottom', enter: [-24, 0] })
      maxX = Math.max(maxX, x + rec.w)
      x += rec.w + gap
      at = refOf(f, at)
    }
    y += rowH + line * (rec.h + 14)
  })
  return { blocks: out, trays: [{ id: `${s.id}-tray`, x: 22, y: 0, w: b.w + 2 * pad, h: y - 16 + pad }], w: maxX + pad, h: y }
}

const BUILDERS: Record<Structure['kind'], Builder> = { list, array, tree, graph, stack, queue, hash, free: graph }

/** Lay out a frame for a stage `width` px wide. Structures stack top to bottom, side by side when they fit. */
export function layoutFrame(f: Frame, m: Metrics, width: number): FrameLayout {
  const narrow = width < 520
  const blocks: Record<string, Placed> = {}
  const titles: Caption[] = []
  const trays: Tray[] = []
  let x = 0
  let y = 0
  let rowH = 0
  const gapX = 48
  const gapY = 36
  for (const s of f.structures) {
    const built = BUILDERS[s.kind](s, f, m, width)
    if (!built.blocks.length && !built.trays.length) continue
    const head = s.title ? TITLE_H : 0
    if (x > 0 && x + built.w > width) {
      x = 0
      y += rowH + gapY
      rowH = 0
    }
    if (s.title) titles.push({ id: s.id, text: s.title, x, y: y + 14 })
    for (const b of built.blocks) blocks[b.id] = { ...b, x: b.x + x, y: b.y + y + head }
    for (const t of built.trays) trays.push({ ...t, x: t.x + x, y: t.y + y + head })
    rowH = Math.max(rowH, built.h + head)
    x += built.w + gapX
  }
  const rects: Rect[] = [...Object.values(blocks), ...trays]
  for (const p of Object.values(blocks)) {
    if (p.tagSide === 'top') rects.push({ x: p.x, y: p.y - TAG_BAND, w: p.w, h: TAG_BAND })
    if (p.tagSide === 'bottom') rects.push({ x: p.x, y: p.y + p.h, w: p.w, h: TAG_BAND + 18 })
    if (p.tagSide === 'right') rects.push({ x: p.x + p.w, y: p.y, w: 70, h: p.h })
  }
  for (const t of titles) rects.push({ x: t.x, y: t.y - 12, w: textWidth(t.text, 12, false, 600), h: 16 })
  return { blocks, titles, trays, bounds: union(rects), narrow }
}

export function union(rects: Rect[]): Rect {
  if (!rects.length) return { x: 0, y: 0, w: 1, h: 1 }
  const x0 = Math.min(...rects.map((r) => r.x))
  const y0 = Math.min(...rects.map((r) => r.y))
  const x1 = Math.max(...rects.map((r) => r.x + r.w))
  const y1 = Math.max(...rects.map((r) => r.y + r.h))
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}
