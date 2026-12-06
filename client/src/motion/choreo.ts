/*
  Nexora Motion: choreography. Given two frames and their layouts, works out
  what a viewer should see at any moment of the change between them, in
  three beats that follow what really happens:

    1. detach: references that change let go (the arrow pulls back into the
       field that held it); blocks that are freed fade away.
    2. move:   blocks travel to their new places. Values trading places in a
       row travel on arcs (one over, one under), so they never pass through
       each other. Pointer tags glide to the block they now name.
    3. attach: new blocks settle in, new references grow from their field to
       the target, changed values cross-fade, and the field that changed
       glows once.

  Beats with nothing to do are skipped, so a pointer moving one place is
  quick and a re-link is unhurried. Everything is a pure function of the
  two frames and a time t in [0, 1], so a scrubber can stop anywhere.
*/
import type { Block, Field, Frame, Tone } from './model.ts'
import { FONT, refWidth, textWidth, type FrameLayout, type Placed, type Rect } from './layout.ts'
import { HEAD_LEN, portsOf, routeOrtho, routeStraight, tracksOf, type Exit, type Path, type Pt, type Track } from './route.ts'

export const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3))
const clamp01 = (t: number) => Math.max(0, Math.min(1, t))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/* ------------------------------------------------------------ connectors */

export interface Wire {
  id: string
  kind: 'ref' | 'link'
  from: string
  to: string
  directed: boolean
  tone: Tone
  label?: string
  /** Where a reference starts (the dot in its compartment). */
  origin?: Pt
}

/** Every connector a frame draws: reference fields and links. */
export function wiresOf(f: Frame): Wire[] {
  const out: Wire[] = []
  for (const b of Object.values(f.blocks))
    for (const fl of b.fields)
      if (fl.ref && typeof fl.value === 'string' && f.blocks[fl.value])
        out.push({ id: `${b.id}.${fl.key}`, kind: 'ref', from: b.id, to: fl.value, directed: true, tone: fl.tone ?? (b.tone === 'active' || b.tone === 'focus' ? b.tone : 'base') })
  for (const l of Object.values(f.links))
    if (f.blocks[l.from] && f.blocks[l.to]) out.push({ id: l.id, kind: 'link', from: l.from, to: l.to, directed: l.directed, tone: l.tone, label: l.label })
  return out
}

/** Rectangle of a block's reference compartment (where its arrow starts). */
export function refCell(b: Block, r: Rect, key: string): Rect {
  if (b.shape === 'record') {
    const refs = b.fields.filter((f) => f.ref)
    const k = refs.findIndex((f) => f.key === key)
    const w = refWidth
    return { x: r.x + r.w - (refs.length - k) * w, y: r.y, w, h: r.h }
  }
  return r
}

export interface RoutedWire extends Wire {
  path: Path
  labelAt?: Pt
}

/** Route every connector of a frame for the given block rectangles. */
export function routeWires(f: Frame, wires: Wire[], rects: Record<string, Rect>): RoutedWire[] {
  const obstacles = Object.values(rects)
  const taken: Track[] = []
  const incoming = new Map<string, Wire[]>()
  for (const w of wires) if (w.kind === 'ref') incoming.set(w.to, [...(incoming.get(w.to) ?? []), w])
  const pair = new Set(wires.filter((w) => w.kind === 'link' && w.directed).map((w) => `${w.from}>${w.to}`))
  const out: RoutedWire[] = []
  // Short, simple references first; long ones then find their way around them.
  const order = [...wires].sort((a, b) => dist(rects, a) - dist(rects, b))
  for (const w of order) {
    const ra = rects[w.from]
    const rb = rects[w.to]
    if (!ra || !rb) continue
    const ba = f.blocks[w.from]
    const bb = f.blocks[w.to]
    if (w.kind === 'ref') {
      const key = w.id.slice(w.from.length + 1)
      const cell = refCell(ba, ra, key)
      const dot: Pt = [cell.x + cell.w / 2, cell.y + cell.h / 2 + (ba.shape === 'record' ? 7 : 0)]
      // A reference to the block straight ahead in its row is a plain line into the middle of its left side.
      const ahead = (x: Wire) => {
        const r0 = rects[x.from]
        const r1 = rects[x.to]
        if (!r0 || !r1) return false
        const yy = r0.y + r0.h / 2 + (f.blocks[x.from]?.shape === 'record' ? 7 : 0)
        return r1.x > r0.x + r0.w + 2 * HEAD_LEN && yy > r1.y + 8 && yy < r1.y + r1.h - 8
      }
      const direct = ahead(w)
      // Others spread around the side's middle so heads never stack.
      const same = (incoming.get(w.to) ?? []).filter((x) => !ahead(x))
      const taken0 = (incoming.get(w.to) ?? []).some((x) => x !== w && ahead(x))
      const k = same.indexOf(w)
      const shift = same.length > 1 || taken0 ? (k - (same.length - 1) / 2) * 14 + (taken0 ? 14 : 0) : 0
      const ports = portsOf(rb, shift).filter((p) => p.side !== 'right')
      // Leave through the right edge by default; through the top or bottom of the
      // reference compartment when the target is behind (a reversed link curls back).
      const vx = cell.x + cell.w - 13
      const exits: Exit[] = [
        { p: [ra.x + ra.w, dot[1]], out: 'right', via: [dot] },
        { p: [vx, ra.y], out: 'top', cost: 40, via: [dot, [vx, dot[1]]] },
        { p: [vx, ra.y + ra.h], out: 'bottom', cost: 40, via: [dot, [vx, dot[1]]] },
      ]
      const full = direct ? straightRef(dot, [rb.x - 1.5, dot[1]]) : routeOrtho(exits, ports, obstacles, taken)
      taken.push(...tracksOf(full))
      out.push({ ...w, origin: dot, path: full })
    } else {
      const two = w.directed && pair.has(`${w.to}>${w.from}`)
      const path = routeStraight(ra, rb, ba.shape === 'circle', bb.shape === 'circle', two ? 14 : 0, w.directed)
      const mid = path.pts[Math.floor(path.pts.length / 2)]
      const a = path.pts[0]
      const z = path.pts[path.pts.length - 1]
      const labelAt: Pt = path.pts.length > 2 ? mid : [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2]
      out.push({ ...w, path, labelAt })
    }
  }
  return out
}

function straightRef(a: Pt, b: Pt): Path {
  const len = b[0] - a[0]
  return { d: `M${a[0].toFixed(1)},${a[1].toFixed(1)}L${(b[0] - HEAD_LEN + 1).toFixed(1)},${b[1].toFixed(1)}`, pts: [a, b], len }
}

function dist(rects: Record<string, Rect>, w: Wire) {
  const a = rects[w.from]
  const b = rects[w.to]
  if (!a || !b) return 0
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
}

/* ----------------------------------------------------------------- beats */

export interface Beats {
  detach: [number, number] | null
  move: [number, number] | null
  attach: [number, number] | null
  /** Suggested length at normal speed, ms. */
  ms: number
}

const near = (a: Rect, b: Rect) => Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.w - b.w) < 0.5

const sameValues = (a: Field[], b: Field[]) => a.length === b.length && a.every((f, i) => f.value === b[i].value && f.key === b[i].key)

/** Which beats a change needs, and where each sits in [0, 1]. */
export function planBeats(A: Frame, LA: FrameLayout, B: Frame, LB: FrameLayout): Beats {
  const wa = new Map(wiresOf(A).map((w) => [w.id, w]))
  const wb = new Map(wiresOf(B).map((w) => [w.id, w]))
  const pa = new Map(A.pointers.map((p) => [p.name, p]))
  let detach = false
  let move = false
  let attach = false
  for (const id of Object.keys(A.blocks)) if (!B.blocks[id]) detach = true
  for (const [id, w] of wa) {
    const v = wb.get(id)
    if (!v || v.to !== w.to) detach = true
  }
  for (const [id, w] of wb) {
    const v = wa.get(id)
    if (!v || v.to !== w.to) attach = true
  }
  for (const [id, b] of Object.entries(B.blocks)) {
    const a = A.blocks[id]
    if (!a) {
      attach = true
      continue
    }
    const ra = LA.blocks[id]
    const rb = LB.blocks[id]
    if (ra && rb && !near(ra, rb)) move = true
    if (!sameValues(a.fields.filter((f) => !f.ref), b.fields.filter((f) => !f.ref))) attach = true
  }
  for (const p of B.pointers) {
    const q = pa.get(p.name)
    if (!q || (q.to === null) !== (p.to === null)) attach = true
    else if (q.to !== p.to) move = true
  }
  for (const q of A.pointers) if (!B.pointers.some((p) => p.name === q.name)) detach = true
  const parts: ['detach' | 'move' | 'attach', number][] = []
  if (detach) parts.push(['detach', 340])
  if (move) parts.push(['move', 560])
  if (attach) parts.push(['attach', 460])
  if (!parts.length) parts.push(['attach', 260])
  const total = parts.reduce((s, p) => s + p[1], 0)
  const out: Beats = { detach: null, move: null, attach: null, ms: total }
  let at = 0
  parts.forEach(([name, ms], i) => {
    const a = at / total
    const b = (at + ms) / total
    // Neighbouring beats overlap a little so the change reads as one motion.
    const lap = 0.06
    out[name] = [Math.max(0, i ? a - lap : a), Math.min(1, i < parts.length - 1 ? b + lap : b)]
    at += ms
  })
  return out
}

const phase = (span: [number, number] | null, t: number) => (span ? clamp01((t - span[0]) / (span[1] - span[0])) : t >= 1 ? 1 : 0)

/* ----------------------------------------------------------- the picture */

export interface DrawBlock {
  id: string
  block: Block
  /** Values before the change (cross-fade), when they differ. */
  was?: Block
  x: number
  y: number
  w: number
  h: number
  opacity: number
  scale: number
  /** 0..1 cross-fade from `was` to `block`. */
  swap: number
  /** 0..1..0 glow on fields that changed. */
  glow: number
  changed: Set<string>
}

export interface DrawWire extends RoutedWire {
  /** Fraction of the connector drawn (grows from its origin). */
  drawn: number
  opacity: number
}

export interface DrawTag {
  name: string
  tone: Tone
  x: number
  y: number
  side: 'top' | 'bottom' | 'right'
  opacity: number
  w: number
}

export interface Picture {
  blocks: DrawBlock[]
  wires: DrawWire[]
  tags: DrawTag[]
  layout: FrameLayout
}

const TAG_H = 22
export const tagWidth = (name: string) => Math.max(26, textWidth(name, FONT.tag, true, 600) + 18)

/** Tag anchors for every pointer of a frame, spread when several share a block. */
export function tagSpots(f: Frame, rects: Record<string, Placed>) {
  const by = new Map<string, string[]>()
  for (const p of f.pointers) if (p.to && rects[p.to]) by.set(p.to, [...(by.get(p.to) ?? []), p.name])
  const out = new Map<string, { x: number; y: number; side: Placed['tagSide']; w: number }>()
  for (const [id, names] of by) {
    const r = rects[id]
    const ws = names.map(tagWidth)
    const side = r.tagSide
    if (side === 'right') {
      let y = r.y + r.h / 2 - ((names.length - 1) * (TAG_H + 4)) / 2
      names.forEach((n, i) => {
        out.set(n, { x: r.x + r.w + 14, y, side, w: ws[i] })
        y += TAG_H + 4
      })
      continue
    }
    const total = ws.reduce((s, w) => s + w, 0) + (names.length - 1) * 6
    let x = r.x + r.w / 2 - total / 2
    names.forEach((n, i) => {
      out.set(n, { x: x + ws[i] / 2, y: side === 'top' ? r.y : r.y + r.h, side, w: ws[i] })
      x += ws[i] + 6
    })
  }
  return out
}

/** Everything to draw at time t of the change A → B (t = 1 is frame B at rest). */
export function picture(A: Frame, LA: FrameLayout, B: Frame, LB: FrameLayout, t: number, beats = planBeats(A, LA, B, LB), cache?: Map<string, RoutedWire[]>): Picture {
  const d = phase(beats.detach, t)
  const mv = ease(phase(beats.move, t))
  const at = phase(beats.attach, t)
  const rects: Record<string, Placed> = {}
  const blocks: DrawBlock[] = []
  const ids = new Set([...Object.keys(A.blocks), ...Object.keys(B.blocks)])
  for (const id of ids) {
    const a = A.blocks[id]
    const b = B.blocks[id]
    const ra = LA.blocks[id]
    const rb = LB.blocks[id]
    if (a && b && ra && rb) {
      let x = lerp(ra.x, rb.x, mv)
      let y = lerp(ra.y, rb.y, mv)
      const dx = rb.x - ra.x
      const dy = rb.y - ra.y
      // Traders in a row arc past each other: rightward over, leftward under.
      if (Math.abs(dx) > 1 && Math.abs(dy) < 1 && sameRow(B, b.of)) y += -Math.sign(dx) * Math.min(34, 10 + Math.abs(dx) * 0.22) * Math.sin(Math.PI * mv)
      x = Number(x.toFixed(2))
      y = Number(y.toFixed(2))
      const changed = new Set<string>()
      b.fields.forEach((f, i) => {
        const g = a.fields[i]
        if (!f.ref && (!g || g.value !== f.value)) changed.add(f.key)
      })
      const swap = changed.size ? easeOut(at) : 1
      rects[id] = { ...rb, x, y }
      blocks.push({ id, block: b, was: changed.size ? a : undefined, x, y, w: rb.w, h: rb.h, opacity: 1, scale: 1, swap, glow: changed.size ? Math.sin(Math.PI * at) : 0, changed })
    } else if (a && ra && !b) {
      const k = easeOut(d)
      const [ex, ey] = ra.enter
      blocks.push({ id, block: a, x: ra.x + ex * k * 0.6, y: ra.y + ey * k * 0.6, w: ra.w, h: ra.h, opacity: 1 - k, scale: 1 - 0.08 * k, swap: 1, glow: 0, changed: new Set() })
    } else if (b && rb) {
      const k = easeOut(at)
      const [ex, ey] = rb.enter
      rects[id] = rb
      blocks.push({ id, block: b, x: rb.x + ex * (1 - k), y: rb.y + ey * (1 - k), w: rb.w, h: rb.h, opacity: k, scale: 0.92 + 0.08 * k, swap: 1, glow: 0, changed: new Set() })
    }
  }

  // Connectors. Unchanged ones follow their blocks; changed ones let go, then grow anew.
  const wa = wiresOf(A)
  const wb = wiresOf(B)
  const mapB = new Map(wb.map((w) => [w.id, w]))
  const mapA = new Map(wa.map((w) => [w.id, w]))
  const keep = wb.filter((w) => mapA.get(w.id)?.to === w.to)
  const gone = wa.filter((w) => mapB.get(w.id)?.to !== w.to)
  const grow = wb.filter((w) => mapA.get(w.id)?.to !== w.to)
  const wires: DrawWire[] = []
  // Blocks at rest: route once (kept and new together, so they share space
  // politely). While blocks travel, the kept connectors follow them live.
  const atRest = !beats.move || mv >= 1
  const key = atRest ? 'B' : mv <= 0 ? 'M0' : ''
  let routedB = key ? cache?.get(key) : undefined
  if (!routedB) {
    routedB = routeWires(B, atRest ? [...keep, ...grow] : keep, rects)
    if (key) cache?.set(key, routedB)
  }
  for (const w of routedB) {
    if (grow.some((g) => g.id === w.id)) {
      const k = ease(at)
      if (k > 0) wires.push({ ...w, drawn: k, opacity: 1 })
    } else {
      const fadeIn = A.blocks[w.from] && A.blocks[w.to] ? 1 : easeOut(at)
      wires.push({ ...w, drawn: 1, opacity: fadeIn })
    }
  }
  if (d < 1 && gone.length) {
    const routedA = cache?.get('A') ?? routeWires(A, wa, LA.blocks)
    cache?.set('A', routedA)
    for (const w of routedA)
      if (gone.some((g) => g.id === w.id)) {
        const k = 1 - ease(d)
        if (k > 0) wires.push({ ...w, tone: w.kind === 'ref' ? 'active' : w.tone, drawn: k, opacity: 1 })
      }
  }

  // Pointer tags.
  const sa = tagSpots(A, LA.blocks)
  const sb = tagSpots(B, rects)
  const tags: DrawTag[] = []
  const names = new Set([...A.pointers.map((p) => p.name), ...B.pointers.map((p) => p.name)])
  for (const name of names) {
    const p = B.pointers.find((x) => x.name === name)
    const q = A.pointers.find((x) => x.name === name)
    const s0 = sa.get(name)
    const s1 = sb.get(name)
    if (s0 && s1) {
      const same = q?.to === p?.to
      const k = same ? 1 : mv || (beats.move ? 0 : 1)
      tags.push({ name, tone: p!.tone, x: lerp(s0.x, s1.x, k), y: lerp(s0.y, s1.y, k), side: k < 0.5 ? s0.side : s1.side, opacity: 1, w: s1.w })
    } else if (s1) tags.push({ name, tone: p!.tone, ...s1, opacity: easeOut(at) })
    else if (s0) tags.push({ name, tone: q!.tone, ...s0, opacity: 1 - easeOut(d || at) })
  }

  return { blocks, wires, tags, layout: LB }
}

function sameRow(f: Frame, of: string) {
  const k = f.structures.find((s) => s.id === of)?.kind
  return k === 'array' || k === 'queue'
}
