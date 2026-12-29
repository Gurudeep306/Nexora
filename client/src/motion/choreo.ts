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
import type { Arc, Block, Field, Frame, Tone } from './model.ts'
import { type Plot, FONT, refWidth, rowLift, textWidth, union, type FrameLayout, type Placed, type Rect, type Zone } from './layout.ts'
import { allPlaces, flowPaths } from './flow.ts'
import { easeEnter, easeExit, easeExpressive } from './bezier.ts'
import { INK_BEATS, VALUE_FADE_MS, slideMs } from './grammar.ts'
import { HEAD_LEN, orthoPath, pointAt, portsOf, routeOrtho, routeArc, routeStraight, slice, toD, tracksOf, type Exit, type Path, type Pt, type Track } from './route.ts'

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
  toPin?: number
  flow?: boolean
  dashed?: boolean
  traffic?: 1 | 2 | 3
  ends?: { head?: 'triangle'; tail?: 'diamond' }
  arc?: Arc
}

/** Every connector a frame draws: reference fields and links. */
export function wiresOf(f: Frame): Wire[] {
  const out: Wire[] = []
  for (const b of Object.values(f.blocks))
    for (const fl of b.fields)
      if (fl.ref && typeof fl.value === 'string' && f.blocks[fl.value])
        out.push({ id: `${b.id}.${fl.key}`, kind: 'ref', from: b.id, to: fl.value, directed: true, tone: fl.tone ?? (b.tone === 'active' || b.tone === 'focus' ? b.tone : 'base') })
  // Tree edges come from the structure itself (parent → child), styled by `edgeStyle`.
  const linked = new Set(Object.values(f.links).map((l) => `${l.from}>${l.to}`))
  for (const s of f.structures) {
    if (s.kind !== 'tree') continue
    for (const [p, kids] of Object.entries(s.children ?? {}))
      for (const c of kids) {
        if (!c || !f.blocks[p] || !f.blocks[c] || linked.has(`${p}>${c}`)) continue
        const st = s.edgeStyle?.[`${p}>${c}`]
        out.push({ id: `${s.id}:${p}>${c}`, kind: 'link', from: p, to: c, directed: false, tone: st?.tone ?? 'base', label: st?.label })
      }
  }
  for (const l of Object.values(f.links))
    if (f.blocks[l.from] && f.blocks[l.to]) out.push({ id: l.id, kind: 'link', from: l.from, to: l.to, directed: l.directed, tone: l.tone, label: l.label, toPin: l.toPin, flow: l.flow, dashed: l.dashed, traffic: l.traffic, ...(l.ends ? { ends: l.ends } : {}), ...(l.arc ? { arc: l.arc } : {}) })
  return out
}

/** Rectangle of a block's reference compartment (where its arrow starts). */
export function refCell(b: Block, r: Rect, key: string): Rect {
  if (b.shape === 'record') {
    const w = refWidth(b)
    const lefts = b.fields.filter((f) => f.ref && f.left)
    const rights = b.fields.filter((f) => f.ref && !f.left)
    const l = lefts.findIndex((f) => f.key === key)
    if (l >= 0) return { x: r.x + l * w, y: r.y, w, h: r.h }
    const k = rights.findIndex((f) => f.key === key)
    return { x: r.x + r.w - (rights.length - k) * w, y: r.y, w, h: r.h }
  }
  return r
}

/** The data compartment of a record (between its left and right reference compartments). */
export function dataCell(b: Block, r: Rect): Rect {
  const lefts = b.fields.filter((f) => f.ref && f.left).length
  const rights = b.fields.filter((f) => f.ref && !f.left).length
  return { x: r.x + lefts * refWidth(b), y: r.y, w: r.w - (lefts + rights) * refWidth(b), h: r.h }
}

/** Height of a reference's dot. With references on both sides, the two lines run apart (next above, prev below). */
export function dotY(b: Block, key: string, r: Rect) {
  if (b.shape !== 'record') return r.y + r.h / 2
  const two = b.fields.some((f) => f.ref && f.left) && b.fields.some((f) => f.ref && !f.left)
  if (!two) return r.y + r.h / 2 + 7
  return r.y + r.h / 2 + (b.fields.find((f) => f.key === key)?.left ? 14 : 1)
}

export interface RoutedWire extends Wire {
  path: Path
  labelAt?: Pt
  /** Where this wire branches off a sibling from the same source (drawn as a dot). */
  junction?: Pt
  /** Drawn over the blocks (a long move across a table: no clear path exists between touching cells). */
  over?: boolean
  /** Other wires this label also names (same text, same place: one label serves them all). */
  also?: string[]
}

/** Does the segment a→b enter the inside of r? (Liang–Barsky clipping, exact.) */
export function segmentHits(a: Pt, b: Pt, r: Rect): boolean {
  if (r.w <= 0 || r.h <= 0) return false
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  let t0 = 0
  let t1 = 1
  for (const [p, q] of [[-dx, a[0] - r.x], [dx, r.x + r.w - a[0]], [-dy, a[1] - r.y], [dy, r.y + r.h - a[1]]] as [number, number][]) {
    if (p === 0) {
      if (q <= 0) return false
      continue
    }
    const t = q / p
    if (p < 0) t0 = Math.max(t0, t)
    else t1 = Math.min(t1, t)
    if (t0 >= t1) return false
  }
  return t1 - t0 > 1e-9
}

/** Route every connector of a frame for the given block rectangles. */
export function routeWires(f: Frame, wires: Wire[], rects: Record<string, Rect>, keepOff: Rect[] = []): RoutedWire[] {
  const obstacles: Rect[] = [...Object.values(rects), ...keepOff]
  // Pointer tags are in the way too: arrows go round them, never under them.
  const placed = rects as Record<string, Placed>
  if (Object.values(placed).every((r) => 'tagSide' in r))
    for (const t of tagSpots(f, placed).values()) {
      if (t.side === 'top') obstacles.push({ x: t.x - t.w / 2, y: t.y - 36, w: t.w, h: 28 })
      else if (t.side === 'bottom') obstacles.push({ x: t.x - t.w / 2, y: t.y + 28, w: t.w, h: 28 })
      else obstacles.push({ x: t.x + 4, y: t.y - 11, w: t.w + 2, h: 22 })
    }
  const taken: Track[] = []
  const incoming = new Map<string, Wire[]>()
  for (const w of wires) if (w.kind === 'ref') incoming.set(w.to, [...(incoming.get(w.to) ?? []), w])
  const pair = new Set(wires.filter((w) => w.kind === 'link' && w.directed).map((w) => `${w.from}>${w.to}`))
  const out: RoutedWire[] = []
  // Circuit wires: each source gets its own vertical lane in the gap before the gates it feeds,
  // spaced evenly (the schematic look), so no two vertical runs crowd each other.
  const lanes = new Map<string, number>()
  const pinWires = wires.filter((w) => w.toPin !== undefined && rects[w.from] && rects[w.to])
  const gaps = new Map<number, Wire[]>()
  for (const w of pinWires) {
    const k = Math.round(rects[w.to].x)
    gaps.set(k, [...(gaps.get(k) ?? []), w])
  }
  for (const [gx, ws] of gaps) {
    const srcs = [...new Set(ws.map((w) => w.from))].sort((a, b) => rects[a].y - rects[b].y)
    const left = Math.max(...srcs.map((s) => rects[s].x + rects[s].w))
    const room = gx - left
    srcs.forEach((s, k) => lanes.set(`${s}>${gx}`, left + (room * (k + 1)) / (srcs.length + 1)))
  }
  // Flow graphs: every arrow keeps the way worked out for the whole run (flow.ts).
  const flows = new Map<string, Path>()
  for (const s of f.structures) if (s.kind === 'flow' && s.flow?.length) for (const [id, p] of flowPaths(allPlaces(s, Object.fromEntries((s.order ?? []).filter((x): x is string => !!x && !!rects[x]).map((x) => [x, rects[x]]))), s.flow)) flows.set(id, p)
  // Arcs over a row stack upward so two never share a height.
  const arcs: { x0: number; x1: number; y: number }[] = []
  // Short, simple references first; long ones then find their way around them.
  const order = [...wires].sort((a, b) => dist(rects, a) - dist(rects, b))
  for (const w of order) {
    const ra = rects[w.from]
    const rb = rects[w.to]
    if (!ra || !rb) continue
    const ba = f.blocks[w.from]
    const bb = f.blocks[w.to]
    const way = flows.get(w.id)
    if (way) {
      // Its words sit by the start, where the reader chooses between two arrows.
      out.push({ ...w, path: way, labelAt: w.label ? pointAt(way.pts, Math.min(way.len / 2, 20)).p : undefined })
      continue
    }
    if (w.kind === 'ref') {
      const key = w.id.slice(w.from.length + 1)
      const cell = refCell(ba, ra, key)
      const dot: Pt = [cell.x + cell.w / 2, dotY(ba, key, ra)]
      const leftRef = !!ba.fields.find((x) => x.key === key)?.left
      // A reference to the block straight ahead in its row is a plain line into the middle of its left side.
      const ahead = (x: Wire) => {
        const r0 = rects[x.from]
        const r1 = rects[x.to]
        const b0 = f.blocks[x.from]
        if (!r0 || !r1 || !b0) return false
        const k0 = x.id.slice(x.from.length + 1)
        const yy = dotY(b0, k0, r0)
        if (!(yy > r1.y + 8 && yy < r1.y + r1.h - 8)) return false
        // A left compartment (prev) points straight back to the block just behind it.
        if (b0.fields.find((q) => q.key === k0)?.left)
          return r1.x + r1.w < r0.x - 2 * HEAD_LEN && !obstacles.some((o) => o !== r0 && o !== r1 && o.x + o.w > r1.x + r1.w && o.x < r0.x && yy > o.y && yy < o.y + o.h)
        if (!(r1.x > r0.x + r0.w + 2 * HEAD_LEN)) return false
        // Nothing may sit between them on that line.
        return !obstacles.some((o) => o !== r0 && o !== r1 && o.x < r1.x && o.x + o.w > r0.x + r0.w && yy > o.y && yy < o.y + o.h)
      }
      const direct = ahead(w)
      // Others spread around the side's middle so heads never stack.
      const same = (incoming.get(w.to) ?? []).filter((x) => !ahead(x))
      const taken0 = (incoming.get(w.to) ?? []).some((x) => x !== w && ahead(x))
      const k = same.indexOf(w)
      const shift = same.length > 1 || taken0 ? (k - (same.length - 1) / 2) * 14 + (taken0 ? 14 : 0) : 0
      // A named cell of an object has its name under it: never come in from below.
      const named = !!bb.caption && !!bb.group?.startsWith('o:')
      const ports = portsOf(rb, shift).filter((p) => (leftRef ? p.side !== 'left' : p.side !== 'right') && !(p.side === 'bottom' && named))
      // Leave through the right edge by default; through the top or bottom of the
      // reference compartment when the target is behind (a reversed link curls back).
      const vx = cell.x + cell.w - 13
      const lx = cell.x + 13
      const exits: Exit[] = leftRef
        ? [
            { p: [ra.x, dot[1]], out: 'left', via: [dot] },
            { p: [lx, ra.y + ra.h], out: 'bottom', cost: 40, via: [dot, [lx, dot[1]]] },
            { p: [lx, ra.y], out: 'top', cost: 40, via: [dot, [lx, dot[1]]] },
          ]
        : [
            { p: [ra.x + ra.w, dot[1]], out: 'right', via: [dot] },
            { p: [vx, ra.y], out: 'top', cost: 40, via: [dot, [vx, dot[1]]] },
            { p: [vx, ra.y + ra.h], out: 'bottom', cost: 40, via: [dot, [vx, dot[1]]] },
          ]
      const full = direct ? straightRef(dot, [leftRef ? rb.x + rb.w + 1.5 : rb.x - 1.5, dot[1]]) : routeOrtho(exits, ports, obstacles, taken)
      taken.push(...tracksOf(full, w.from))
      out.push({ ...w, origin: dot, path: full })
    } else if (w.toPin !== undefined) {
      // A circuit wire: from the source's output (right middle) to the target's input pin.
      const n = bb.pins ?? 1
      const py = bb.shape === 'gate' ? rb.y + (rb.h * (w.toPin + 1)) / (n + 1) : rb.y + rb.h / 2
      const inset = bb.shape === 'gate' ? gateInset(bb.gate, w.toPin, n) : 0
      // Wires from one source share their trunk (the router favours it) and branch at a junction dot.
      const s0: Pt = [ra.x + ra.w, ra.y + ra.h / 2]
      const lx = lanes.get(`${w.from}>${Math.round(rb.x)}`)
      let path: Path | null = null
      if (lx !== undefined && lx > s0[0] + 8) {
        const lane = orthoPath([s0, [lx, s0[1]], [lx, py], [rb.x + inset, py]])
        if (!obstacles.some((r) => r !== ra && r !== rb && hits(lane.pts, r))) path = lane
      }
      path ??= routeOrtho([{ p: s0, out: 'right' }], [{ p: [rb.x + inset, py], side: 'left' }], obstacles, taken, w.from)
      taken.push(...tracksOf(path, w.from))
      out.push({ ...w, path })
    } else if (w.arc) {
      const path = routeArc(ra, rb, w.arc, w.directed)
      out.push({ ...w, path, labelAt: w.label ? pointAt(path.pts, path.len / 2).p : undefined })
    } else if (cellKind(f, ba, bb)) {
      out.push({ ...w, ...cellRoute(ra, rb, w, rects, obstacles, arcs) })
    } else if (w.from === w.to) {
      const path = selfLoop(ra, ba.shape === 'circle')
      out.push({ ...w, path, labelAt: [ra.x + ra.w / 2, ra.y - 40] })
    } else {
      const two = w.directed && pair.has(`${w.to}>${w.from}`)
      // Straight when clear; otherwise the gentlest bow that clears every other block.
      const blocksInWay = Object.entries(rects).filter(([k]) => k !== w.from && k !== w.to).map(([, r]) => r)
      // The space a self-loop takes above its state is not for other arrows.
      const loopSpace: Rect[] = []
      for (const l of wires) if (l.kind === 'link' && l.from === l.to && rects[l.from]) loopSpace.push({ x: rects[l.from].x - 8, y: rects[l.from].y - 44, w: rects[l.from].w + 16, h: 40 })
      // Through a state is far worse than through the room kept for a loop.
      // A name kept clear (a band's name) costs less than a block, more than loop room.
      const cost = (pts: Pt[]) => blocksInWay.filter((r) => hits(pts, r)).length * 10 + keepOff.filter((r) => hits(pts, r)).length * 3 + loopSpace.filter((r) => hits(pts, r)).length
      const base = two ? 14 : 0
      let path = routeStraight(ra, rb, ba.shape === 'circle', bb.shape === 'circle', base, w.directed)
      // Touching neighbours (a DP table): arc out so the arrow has room for its head.
      if (path.len < 26) path = routeStraight(ra, rb, ba.shape === 'circle', bb.shape === 'circle', 20, w.directed)
      let best = path
      let bestCost = cost(path.pts)
      const bow = (extras: number[]) => {
        for (const extra of extras) {
          if (!bestCost) break
          const alt = routeStraight(ra, rb, ba.shape === 'circle', bb.shape === 'circle', base + (two ? Math.abs(extra) : extra), w.directed)
          const c = cost(alt.pts)
          if (c < bestCost) {
            best = alt
            bestCost = c
          }
        }
      }
      // Past a file in between, beside a lesson's code: out of one side and back into it. A wide bow would take the drawing's width.
      const home = f.structures.find((x) => x.id === ba.of)
      if (home?.kind === 'filemap' && home.dense) {
        if (Math.abs(ra.x - rb.x) >= 4) bow([24, -24, 44, -44])
        for (const turn of [-20, 20, -32, 32]) {
          if (!bestCost) break
          const side = turn < 0 ? 0 : 1
          const alt = routeArc(ra, rb, { from: [side, 0.5], to: [side, 0.5], turn }, w.directed)
          const c = cost(alt.pts)
          if (c < bestCost) {
            best = alt
            bestCost = c
          }
        }
      }
      bow([24, -24, 44, -44, 66, -66, 90, -90, 120, -120, 150, -150])
      path = best
      // No curve clears them (a crowded phone layout): go round at right angles.
      if (bestCost) {
        const cx = ra.x + ra.w / 2
        const cy = ra.y + ra.h / 2
        const exits: Exit[] = [
          { p: [cx, ra.y], out: 'top' },
          { p: [cx, ra.y + ra.h], out: 'bottom' },
          { p: [ra.x, cy], out: 'left' },
          { p: [ra.x + ra.w, cy], out: 'right' },
        ]
        const ortho = routeOrtho(exits, portsOf(rb), obstacles, taken)
        if (ortho.pts.length >= 2 && cost(ortho.pts) < bestCost) {
          path = ortho
          bestCost = cost(ortho.pts)
        }
      }
      // A two-way pair keeps to its own side; if nothing there is clear, the
      // other side is better than running through a state.
      if (two && bestCost)
        for (const extra of [-24, -44, -66, -90, -120, -150]) {
          const alt = routeStraight(ra, rb, ba.shape === 'circle', bb.shape === 'circle', extra - base, w.directed)
          const c = cost(alt.pts)
          if (c < bestCost) {
            path = alt
            bestCost = c
          }
          if (!bestCost) break
        }
      out.push({ ...w, path, labelAt: w.label ? pointAt(path.pts, path.len / 2).p : undefined })
    }
  }
  // Labels never sit on one another, on a block or on another arrow: each
  // tries places along its own line and just beside it, and takes the first
  // clear one (else the one with the fewest conflicts).
  const boxAt = (p: Pt, text: string): Rect => {
    const w = textWidth(text, 12) + 12
    return { x: p[0] - w / 2, y: p[1] - 10, w, h: 20 }
  }
  const meets = (r: Rect, b: Rect, m: number) => r.x < b.x + b.w + m && b.x < r.x + r.w + m && r.y < b.y + b.h + m && b.y < r.y + r.h + m
  const through = (pts: Pt[], r: Rect) => {
    const inner = { x: r.x + 2, y: r.y + 2, w: r.w - 4, h: r.h - 4 }
    for (let j = 1; j < pts.length; j++) if (segmentHits(pts[j - 1], pts[j], inner)) return true
    return false
  }
  const labelBox = new Map<RoutedWire, Rect>()
  const conflicts = (r: Rect, own: RoutedWire) =>
    [...labelBox].filter(([o, b]) => o !== own && meets(r, b, 2)).length +
    obstacles.filter((b) => meets(r, b, 0)).length +
    out.filter((o) => o !== own && !o.over && through(o.path.pts, r)).length
  const place = (w: RoutedWire) => {
    const home = w.labelAt!
    let best = labelBox.has(w) ? w.labelAt! : home
    let score = conflicts(boxAt(best, w.label!), w)
    if (score > 0) {
      const lw = textWidth(w.label!, 12) + 12
      const cands: Pt[] = []
      for (const k of w.from === w.to ? [] : [0.5, 0.38, 0.62, 0.28, 0.72, 0.2, 0.8, 0.44, 0.56, 0.33, 0.67, 0.24, 0.76, 0.15, 0.85]) {
        const { p, a } = pointAt(w.path.pts, w.path.len * k)
        cands.push(p)
        // Beside the line: far enough that the label clears it.
        const off = Math.abs(Math.cos(a)) * 14 + Math.abs(Math.sin(a)) * (lw / 2 + 6)
        for (const d of [off, off + 18, off + 36])
          cands.push([p[0] + Math.sin(a) * d, p[1] - Math.cos(a) * d], [p[0] - Math.sin(a) * d, p[1] + Math.cos(a) * d])
      }
      const at0 = labelHome.get(w)!
      if (w.from === w.to) for (const dy of [-14, 14, -28]) for (const dx of [0, -lw / 2 - 8, lw / 2 + 8]) cands.push([at0[0] + dx, at0[1] + dy])
      // Small nudges around where it would sit (dense tables leave only slivers of room).
      for (const c of [best, at0]) for (const d of [4, 8, 12, 18, 24, 32]) for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) cands.push([c[0] + dx, c[1] + dy])
      // Of the clear places, the one that hugs its own line (then stays near its middle).
      const offLine = (q: Pt) => {
        let d = Infinity
        for (let j = 1; j < w.path.pts.length; j++) {
          const [a, b] = [w.path.pts[j - 1], w.path.pts[j]]
          const L2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1
          const t = clamp01(((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / L2)
          d = Math.min(d, Math.hypot(a[0] + t * (b[0] - a[0]) - q[0], a[1] + t * (b[1] - a[1]) - q[1]))
        }
        return d
      }
      const mid0 = pointAt(w.path.pts, w.path.len / 2).p
      const fit = (q: Pt) => offLine(q) * 3 + Math.hypot(q[0] - mid0[0], q[1] - mid0[1]) * 0.25
      let bestFit = Infinity
      for (const p of cands) {
        const c = conflicts(boxAt(p, w.label!), w)
        if (c < score || (c === 0 && score === 0 && fit(p) < bestFit)) {
          best = p
          score = c
          if (!c) bestFit = fit(p)
        }
      }
      // Last resort: a fine scan near the line for any clear spot, closest to the line
      // (never more than 40 px from the line, so the label still reads as its own).
      if (score > 0 && w.from !== w.to) {
        const mid = pointAt(w.path.pts, w.path.len / 2).p
        const near = (q: Pt) => {
          let d = Infinity
          for (let j = 1; j < w.path.pts.length; j++) {
            const [a, b] = [w.path.pts[j - 1], w.path.pts[j]]
            const L2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1
            const t = clamp01(((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / L2)
            d = Math.min(d, Math.hypot(a[0] + t * (b[0] - a[0]) - q[0], a[1] + t * (b[1] - a[1]) - q[1]))
          }
          return d
        }
        let pick: Pt | null = null
        let pd = Infinity
        const xs = w.path.pts.map((p) => p[0])
        const ys = w.path.pts.map((p) => p[1])
        for (let x = Math.min(...xs) - 40; x <= Math.max(...xs) + 40; x += 6)
          for (let y = Math.min(...ys) - 40; y <= Math.max(...ys) + 40; y += 6) {
            const q: Pt = [x, y]
            const off = near(q)
            if (off > 40) continue
            // Hug the line first (so the label reads as its own), then stay near its middle.
            const d = off * 3 + Math.hypot(x - mid[0], y - mid[1]) * 0.25
            if (d >= pd || conflicts(boxAt(q, w.label!), w)) continue
            pick = q
            pd = d
          }
        if (pick) {
          best = pick
          score = 0
        }
      }
    }
    w.labelAt = best
    labelBox.set(w, boxAt(best, w.label!))
    return score
  }
  const labelled = [...out].filter((w) => w.label && w.labelAt).sort((a, b) => (a.from === a.to ? -1 : 0) - (b.from === b.to ? -1 : 0))
  const labelHome = new Map(labelled.map((w) => [w, w.labelAt!] as [RoutedWire, Pt]))
  for (const w of labelled) place(w)
  // Later labels may have taken the only room an earlier one had: those still in conflict look again.
  for (let round = 0; round < 3; round++) {
    const stuck = labelled.filter((w) => conflicts(labelBox.get(w)!, w) > 0)
    if (!stuck.length) break
    for (const w of stuck) place(w)
  }
  // Arrows with the same words that still meet (an X of two "×2" arrows in a
  // narrow gap) share one label, placed where the first one sits.
  for (const w of labelled) {
    if (!w.labelAt) continue
    for (const o of labelled) {
      if (o === w || !o.labelAt || o.label !== w.label) continue
      const a = labelBox.get(w)!
      const b = labelBox.get(o)!
      if (!meets(a, b, 2) && !through(o.path.pts, a) && !through(w.path.pts, b)) continue
      w.also = [...(w.also ?? []), o.id]
      o.labelAt = undefined
      labelBox.delete(o)
    }
  }

  // Junctions: where a wire leaves a sibling from the same source.
  for (const w of out) {
    if (w.toPin === undefined) continue
    for (const o of out) {
      if (o === w || o.from !== w.from || o.toPin === undefined) continue
      let last = -1
      for (let i = 0; i < w.path.pts.length; i++) if (onPath(w.path.pts[i], o.path.pts)) last = i
        else break
      if (last > 0 && last < w.path.pts.length - 1) w.junction = w.path.pts[last]
    }
  }
  return out
}

/** Both ends are cells of one array or grid (a move, a DP dependency). */
function cellKind(f: Frame, a: Block, b: Block) {
  if (a.of !== b.of) return null
  const k = f.structures.find((s) => s.id === a.of)?.kind
  return k === 'array' || k === 'grid' ? k : null
}

/**
 * Arrows between cells of one array or table. Neighbours (a DP table's
 * dependencies) get a short straight arrow through the gap; cells in one row
 * get an arc over the row; anything else takes an orthogonal route, or, when
 * the cells leave no path, an arc drawn over them.
 */
function cellRoute(ra: Rect, rb: Rect, w: Wire, rects: Record<string, Rect>, obstacles: Rect[], arcs: { x0: number; x1: number; y: number }[]): Omit<RoutedWire, keyof Wire> {
  const others = Object.entries(rects)
    .filter(([k]) => k !== w.from && k !== w.to)
    .map(([, r]) => r)
  const straight = routeStraight(ra, rb, false, false, 0, w.directed)
  const label = (p: Path) => (w.label ? pointAt(p.pts, p.len / 2).p : undefined)
  if (!others.some((r) => hits(straight.pts, r))) {
    // A short arrow through the gap keeps its label beside it, in the gap, never on top of it.
    const mid = pointAt(straight.pts, straight.len / 2).p
    const lw = w.label ? textWidth(w.label, 12) + 12 : 0
    const dx = straight.pts[straight.pts.length - 1][0] - straight.pts[0][0]
    const side = Math.abs(dx) < 1 ? 1 : -Math.sign(dx)
    return { path: straight, labelAt: w.label ? [mid[0] + side * (lw / 2 + 7), mid[1]] : undefined }
  }
  // Leave left of centre and land right of it, so a swap's two arcs never share a leg.
  const sx = ra.x + ra.w / 2 - Math.min(8, ra.w / 6)
  const tx = rb.x + rb.w / 2 + Math.min(8, rb.w / 6)
  if (Math.abs(ra.y - rb.y) < 1) {
    // One row: up from the source's top, across, down into the target's top.
    const x0 = Math.min(sx, tx)
    const x1 = Math.max(sx, tx)
    const between = others.filter((r) => r.x + r.w > x0 && r.x < x1 && r.y < ra.y + ra.h && r.y + r.h > ra.y)
    const top = Math.min(ra.y, rb.y, ...between.map((r) => r.y))
    // Blocks above the row (a table's previous row): run in the gap under them.
    const above = others.filter((r) => r.x + r.w > x0 - 4 && r.x < x1 + 4 && r.y + r.h <= top + 1)
    const floor = above.length ? Math.max(...above.map((r) => r.y + r.h)) : -Infinity
    let y = above.length && top - floor < 50 ? (top + floor) / 2 : top - 22
    while (!above.length && arcs.some((a) => a.x0 < x1 + 6 && x0 < a.x1 + 6 && Math.abs(a.y - y) < 12)) y -= 12
    arcs.push({ x0, x1, y })
    const path = orthoPath([
      [sx, ra.y - 1],
      [sx, y],
      [tx, y],
      [tx, rb.y - 1.5],
    ])
    return { path, labelAt: w.label ? [(sx + tx) / 2, y] : undefined }
  }
  const ports = portsOf(rb)
  const exits: Exit[] = [
    { p: [sx, ra.y], out: 'top' },
    { p: [sx, ra.y + ra.h], out: 'bottom' },
    { p: [ra.x, ra.y + ra.h / 2], out: 'left' },
    { p: [ra.x + ra.w, ra.y + ra.h / 2], out: 'right' },
  ]
  const ortho = routeOrtho(exits, ports, obstacles)
  if (ortho.pts.length >= 2 && !others.some((r) => hits(ortho.pts, r))) return { path: ortho, labelAt: label(ortho) }
  // No clear path between touching cells: a gentle arc over them, with a halo.
  const bend = Math.min(60, Math.hypot(tx - sx, rb.y - ra.y) * 0.18)
  const arc = routeStraight(ra, rb, false, false, ra.x <= rb.x ? -bend : bend, w.directed)
  return { path: arc, labelAt: label(arc), over: true }
}

function onPath(p: Pt, pts: Pt[]) {
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1]
    const [bx, by] = pts[i]
    const dx = bx - ax
    const dy = by - ay
    const L = dx * dx + dy * dy
    const t = L ? Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / L)) : 0
    if (Math.hypot(ax + dx * t - p[0], ay + dy * t - p[1]) < 0.8) return true
  }
  return false
}

/** Does a polyline pass through a rectangle (shrunk a little so grazing is fine)? */
function hits(pts: Pt[], r: Rect, k = 3) {
  const around = { x: r.x - k, y: r.y - k, w: r.w + 2 * k, h: r.h + 2 * k }
  for (let i = 1; i < pts.length; i++) if (segmentHits(pts[i - 1], pts[i], around)) return true
  return false
}

/** Where an OR-family gate's curved back meets an input pin (wires stop at the body). */
export function gateInset(kind: string | undefined, pin: number, n: number) {
  if (!kind || !/or/.test(kind)) return 0
  const t = (pin + 1) / (n + 1)
  // The back is a quadratic from (0,0) through control (16, h/2) to (0,h): inset 32 t (1 - t).
  return 32 * t * (1 - t)
}

/** A loop above a state, leaving at 10 o'clock and landing at 2 o'clock. */
function selfLoop(r: Rect, round: boolean): Path {
  const cx = r.x + r.w / 2
  const cy = r.y + r.h / 2
  const rx = r.w / 2
  const ry = r.h / 2
  const at = (deg: number): Pt => {
    const a = (deg * Math.PI) / 180
    return round ? [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] : [cx + rx * 0.6 * Math.cos(a), r.y]
  }
  const s0 = at(-125)
  const e0 = at(-55)
  const c1: Pt = [s0[0] - 18, r.y - 46]
  const c2: Pt = [e0[0] + 18, r.y - 46]
  const pts: Pt[] = []
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    const u = 1 - t
    pts.push([u ** 3 * s0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t ** 3 * e0[0], u ** 3 * s0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t ** 3 * e0[1]])
  }
  // Stop just short of the edge so the tip touches it.
  const last = pts[pts.length - 1]
  const prev = pts[pts.length - 2]
  const d = Math.hypot(last[0] - prev[0], last[1] - prev[1]) || 1
  pts[pts.length - 1] = [last[0] - ((last[0] - prev[0]) / d) * 1.5, last[1] - ((last[1] - prev[1]) / d) * 1.5]
  let len = 0
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
  const body = slice(pts, Math.max(0, len - HEAD_LEN + 1))
  return { d: toD(body), pts, len }
}

function straightRef(a: Pt, b: Pt): Path {
  const dir = Math.sign(b[0] - a[0]) || 1
  const len = Math.abs(b[0] - a[0])
  return { d: `M${a[0].toFixed(1)},${a[1].toFixed(1)}L${(b[0] - dir * (HEAD_LEN - 1)).toFixed(1)},${b[1].toFixed(1)}`, pts: [a, b], len }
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

/** Same connector, same target (and, for a signal, same value). */
const same = (a: Wire | undefined, b: Wire) => !!a && a.to === b.to && (!b.flow || a.tone === b.tone)

const near = (a: Rect, b: Rect) => Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.w - b.w) < 0.5 && Math.abs(a.h - b.h) < 0.5

const sameValues = (a: Field[], b: Field[]) => a.length === b.length && a.every((f, i) => f.value === b[i].value && f.key === b[i].key)

/** Which beats a change needs, and where each sits in [0, 1]. */
export function planBeats(A: Frame, LA: FrameLayout, B: Frame, LB: FrameLayout, opts: PlayOpts = {}): Beats {
  const wa = new Map(wiresOf(A).map((w) => [w.id, w]))
  const wb = new Map(wiresOf(B).map((w) => [w.id, w]))
  const pa = new Map(A.pointers.map((p) => [p.name, p]))
  let detach = false
  let move = false
  let attach = false
  let blockMoved = false
  let travels = false
  let slide = 0
  for (const id of Object.keys(A.blocks)) if (!B.blocks[id]) detach = true
  for (const [id, w] of wa) {
    const v = wb.get(id)
    if (!v || !same(w, v)) {
      if (w.flow && v) attach = true
      else detach = true
    }
  }
  for (const [id, w] of wb) if (!same(wa.get(id), w)) attach = true
  for (const z of LB.zones) if (!LA.zones.some((y) => y.id === z.id && near(y, z) && y.tone === z.tone)) attach = true
  for (const z of LA.zones) if (!LB.zones.some((y) => y.id === z.id)) detach = true
  if (freshIds(LA, LB).size) attach = true
  if (LA.rules.map((r) => r.x).join() !== LB.rules.map((r) => r.x).join()) move = true
  if (LB.plots.some((p) => plotMoves(LA.plots.find((q) => q.id === p.id), p))) {
    move = true
    travels = true
  }
  // A plot that changes without moving (a new label, another tone) fades it in.
  if (!travels && LB.plots.some((p) => JSON.stringify(p) !== JSON.stringify(LA.plots.find((q) => q.id === p.id)))) attach = true
  for (const [id, b] of Object.entries(B.blocks)) {
    const a = A.blocks[id]
    if (!a) {
      attach = true
      continue
    }
    const ra = LA.blocks[id]
    const rb = LB.blocks[id]
    if (ra && rb && !near(ra, rb)) {
      move = true
      blockMoved = true
    }
    if (!sameValues(a.fields.filter((f) => !f.ref), b.fields.filter((f) => !f.ref))) attach = true
  }
  for (const p of B.pointers) {
    const q = pa.get(p.name)
    if (!q || (q.to === null) !== (p.to === null)) attach = true
    else if (q.to !== p.to) {
      move = true
      const ra = q.to ? LA.blocks[q.to] : undefined
      const rb = p.to ? LB.blocks[p.to] : undefined
      if (ra && rb) slide = Math.max(slide, Math.hypot(rb.x - ra.x, rb.y - ra.y) / Math.max(1, Math.min(ra.w, rb.w)))
    }
  }
  for (const q of A.pointers) if (!B.pointers.some((p) => p.name === q.name)) detach = true
  const parts: ['detach' | 'move' | 'attach', number][] = []
  if (opts.ink) {
    // 03 §G5: a pointer-only slide grows with distance; a swap is one ~1 s stage; each stage ≤ 1 s, the whole ≤ 3 s.
    const moveMs = travels ? INK_BEATS.stageMax : !blockMoved && slide > 0 ? slideMs(slide) : blockMoved && rowLanes(A, LA, B, LB).size ? INK_BEATS.swap : INK_BEATS.move
    if (detach) parts.push(['detach', INK_BEATS.detach])
    if (move) parts.push(['move', moveMs])
    if (attach) parts.push(['attach', INK_BEATS.attach])
    if (!parts.length) parts.push(['attach', INK_BEATS.valueOnly])
    for (const p of parts) p[1] = Math.min(INK_BEATS.stageMax, p[1])
  } else {
    if (detach) parts.push(['detach', 340])
    if (move) parts.push(['move', travels ? 1000 : 560])
    if (attach) parts.push(['attach', 460])
    if (!parts.length) parts.push(['attach', 260])
  }
  const total = Math.min(opts.ink ? INK_BEATS.totalMax : Infinity, parts.reduce((s, p) => s + p[1], 0))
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

/**
 * How a change is played. `ink`: the Ink figure grammar's motion (docs/redesign/03
 * §G5): Carbon's curves, no glow, no scale, a 4px rise on entering, opacity
 * only on leaving, beats capped at 1 s each and 3 s in all. Off, the old look's
 * motion is unchanged.
 */
export interface PlayOpts {
  ink?: boolean
}

const phase = (span: [number, number] | null, t: number) => (span ? clamp01((t - span[0]) / (span[1] - span[0])) : t >= 1 ? 1 : 0)

/* ----------------------------------------------------------- the picture */

export interface DrawBlock {
  id: string
  /** Wrap text mode: draw the value in whole lines at this size (px). */
  wrap?: number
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
  /**
   * Ink: the block's state changed in this step. Its box fades from the old
   * state's colours (`toneWas`; null: no state) to the new over the value
   * fade, `toneFade` 0..1. Drawn by the stage, not by CSS transitions: a CSS
   * transition on each box cost the browser a long style pass on every step
   * (lesson 15-01 on the phone profile).
   */
  toneWas?: Tone | null
  toneFade?: number
}

export interface DrawWire extends RoutedWire {
  /** Fraction of the connector drawn (grows from its origin). */
  drawn: number
  opacity: number
}

export interface DrawTag {
  name: string
  label: string
  tone: Tone
  x: number
  y: number
  side: 'top' | 'bottom' | 'right'
  opacity: number
  w: number
  /** Where the caret points (on its own block) when the label had to move aside; else x. */
  at?: number
}

export interface DrawZone extends Zone {
  opacity: number
}

/** A plot on its way: the clock or the arcs between two steps, and how far new parts have faded in. */
export type DrawPlot = Plot & { fresh: Set<string>; fade: number }

/** Does time pass, or a signal move, between two steps of a plot? */
function plotMoves(a: Plot | undefined, b: Plot): boolean {
  if (!a || a.kind !== b.kind) return false
  if (a.kind === 'space' && b.kind === 'space') return a.line !== b.line
  if (a.kind === 'ring' && b.kind === 'ring') return b.arcs.some((x) => a.arcs.some((o) => o.id === x.id && (o.head !== x.head || o.len !== x.len)))
  return false
}

/** Signals travel at a constant speed, so `k` is time itself, never eased. */
export function plotAt(a: Plot | undefined, b: Plot, k: number, fade: number): DrawPlot {
  const ids = (p: Plot | undefined): string[] => (!p ? [] : p.kind === 'ring' ? p.arcs.map((x) => x.id) : [...p.bands, ...p.spans, ...p.moments, ...p.dots, ...p.states].map((x) => x.id))
  const had = new Set(ids(a))
  const fresh = new Set(k >= 1 && fade >= 1 ? [] : ids(b).filter((x) => !had.has(x)))
  if (a?.kind === 'space' && b.kind === 'space') {
    // What starts after the old clock line is uncovered by the clock itself.
    for (const g of b.bands) if (g.pts[0][1] >= a.line - 0.5) fresh.delete(g.id)
    for (const w of b.states) if (w.y >= a.line - 0.5) fresh.delete(w.id)
    const line = lerp(a.line, b.line, k)
    return { ...b, line, now: b.now === null && (a.now === null || k >= 1) ? null : k >= 1 ? b.now : (line - b.top) / b.u, fresh, fade }
  }
  if (a?.kind === 'ring' && b.kind === 'ring')
    return { ...b, arcs: b.arcs.map((x) => { const o = a.arcs.find((y) => y.id === x.id); return o ? { ...x, head: lerp(o.head, x.head, k), len: lerp(o.len, x.len, k) } : x }), fresh, fade }
  return { ...b, fresh, fade }
}

export interface Picture {
  blocks: DrawBlock[]
  wires: DrawWire[]
  tags: DrawTag[]
  zones: DrawZone[]
  /** Clock rules at their current x. */
  rules: FrameLayout['rules']
  /** Space-time pictures and rings, part of the way to where they go. */
  plots: DrawPlot[]
  /** Dots travelling along a connector (a state machine's current state moving). */
  tokens: { id: string; p: Pt }[]
  layout: FrameLayout
  /** Decorations (marks, lines, shapes) new in this step, and how far they have faded in. */
  fresh: Set<string>
  fade: number
}

const TAG_H = 22

/** A pointer tag's box as the stage draws it (Stage.tsx TagView): above, below or right of its block. */
export function tagRect(t: { x: number; y: number; w: number; side: Placed['tagSide'] }): Rect {
  const c = 5
  if (t.side === 'top') return { x: t.x - t.w / 2, y: t.y - 8 - TAG_H - c + 2, w: t.w, h: TAG_H }
  if (t.side === 'bottom') return { x: t.x - t.w / 2, y: t.y + 26 + c, w: t.w, h: TAG_H }
  return { x: t.x + c, y: t.y - TAG_H / 2, w: t.w, h: TAG_H }
}

export const tagWidth = (name: string) => Math.max(26, textWidth(name, FONT.tag, true, 600) + 18)

/** Tag anchors for every pointer of a frame, spread when several share a block. */
export function tagSpots(f: Frame, rects: Record<string, Placed>) {
  const by = new Map<string, string[]>()
  const text = new Map(f.pointers.map((p) => [p.name, p.label ?? p.name]))
  for (const p of f.pointers) if (p.to && rects[p.to]) by.set(p.to, [...(by.get(p.to) ?? []), p.name])
  const out = new Map<string, { x: number; y: number; side: Placed['tagSide']; w: number; at?: number; on?: Rect }>()
  for (const [id, names] of by) {
    const r = rects[id]
    const ws = names.map((n) => tagWidth(text.get(n) ?? n))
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
      out.set(n, { x: x + ws[i] / 2, y: side === 'top' ? r.y : r.y + r.h, side, w: ws[i], on: r })
      x += ws[i] + 6
    })
  }
  // Tags of neighbouring blocks in one row push apart until none overlap; each
  // caret stays on its own block, so a tag that moved still points at its block.
  const rows = new Map<string, string[]>()
  for (const [n, t] of out) if (t.side !== 'right') rows.set(`${t.side}|${Math.round(t.y)}`, [...(rows.get(`${t.side}|${Math.round(t.y)}`) ?? []), n])
  for (const names of rows.values()) {
    if (names.length < 2) continue
    const ts = names.map((n) => out.get(n)!).sort((a, b) => a.x - b.x)
    const at = ts.map((t) => t.x)
    for (let round = 0; round < 30; round++) {
      let moved = false
      for (let i = 1; i < ts.length; i++) {
        const need = (ts[i - 1].w + ts[i].w) / 2 + 6 - (ts[i].x - ts[i - 1].x)
        if (need > 0.01) {
          ts[i - 1].x -= need / 2
          ts[i].x += need / 2
          moved = true
        }
      }
      if (!moved) break
    }
    ts.forEach((t, i) => {
      if (Math.abs(t.x - at[i]) < 0.01) return
      const r = t.on!
      t.at = Math.max(r.x + 8, Math.min(r.x + r.w - 8, at[i]))
    })
  }
  for (const t of out.values()) delete t.on
  return out
}

/** Marks, lines and shapes that appear in B (they fade in with the attach beat). */
export function freshIds(LA: FrameLayout, LB: FrameLayout) {
  const had = new Set([...LA.marks.map((k) => `${k.id}|${k.text}`), ...LA.lines.map((l) => l.id), ...LA.shapes.map((c) => c.id)])
  const out = new Set<string>()
  for (const k of LB.marks) if (!had.has(`${k.id}|${k.text}`)) out.add(k.id)
  for (const l of LB.lines) if (!had.has(l.id)) out.add(l.id)
  for (const c of LB.shapes) if (!had.has(c.id)) out.add(c.id)
  return out
}

const clash = (a: Rect, b: Rect) => a.x + 2 < b.x + b.w && b.x + 2 < a.x + a.w && a.y + 2 < b.y + b.h && b.y + 2 < a.y + a.h

/** Blocks that move in this step, apart from values trading places along a row (those lift past each other). */
function movers(A: Frame, LA: FrameLayout, B: Frame, LB: FrameLayout) {
  const lanes = rowLanes(A, LA, B, LB)
  const out: string[] = []
  for (const id of Object.keys(B.blocks)) {
    const ra = LA.blocks[id]
    const rb = LB.blocks[id]
    if (!A.blocks[id] || !ra || !rb) continue
    const dx = rb.x - ra.x
    const dy = rb.y - ra.y
    if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) continue
    if (lanes.has(id)) continue
    out.push(id)
  }
  return out
}

/** A value trading places along its row at eased time k: it leaves the row, slides, then settles. */
export function traderAt(ra: Rect, rb: Rect, lift: number, k: number): Rect {
  const off = ease(clamp01(Math.min(k, 1 - k) / 0.3))
  return { x: lerp(ra.x, rb.x, ease(clamp01((k - 0.3) / 0.4))), y: lerp(ra.y, rb.y, k) - Math.sign(rb.x - ra.x) * lift * off, w: rb.w, h: rb.h }
}

/** How one block travels in the move beat: its share of the beat, and how far its path bows sideways. */
export interface Travel {
  win: [number, number]
  bow: number
  /** No clear path exists: fade out where it was, fade in where it lands (as reduced motion does). */
  fade?: boolean
}

/** Where a travelling block is at fraction s of the move beat. */
export function travelAt(ra: Rect, rb: Rect, s: number, tr?: Travel): Rect {
  if (tr?.fade) return s < 0.5 ? { ...ra } : { ...rb }
  const k = tr ? ease(clamp01((s - tr.win[0]) / (tr.win[1] - tr.win[0]))) : ease(s)
  let x = lerp(ra.x, rb.x, k)
  let y = lerp(ra.y, rb.y, k)
  if (tr?.bow) {
    const dx = rb.x - ra.x
    const dy = rb.y - ra.y
    const len = Math.hypot(dx, dy) || 1
    const b = tr.bow * Math.sin(Math.PI * k)
    x += (-dy / len) * b
    y += (dx / len) * b
  }
  return { x, y, w: lerp(ra.w, rb.w, k), h: lerp(ra.h, rb.h, k) }
}

/** Does any mover pass through another block, or leave the space the two frames use? */
function collides(ids: string[], plan: Map<string, Travel> | null, A: Frame, LA: FrameLayout, B: Frame, LB: FrameLayout) {
  const lanes = rowLanes(A, LA, B, LB)
  const still = Object.keys(B.blocks).filter((id) => A.blocks[id] && LA.blocks[id] && LB.blocks[id] && !ids.includes(id) && !lanes.has(id))
  const traders = [...lanes.keys()]
  // A mover's pointer tags travel with it: they must stay on the stage too.
  const tagged = new Set(B.pointers.map((p) => p.to).filter(Boolean) as string[])
  const withTags = (id: string, r: Rect): Rect => {
    if (!tagged.has(id)) return r
    const side = LB.blocks[id].tagSide
    if (side === 'top') return { x: r.x, y: r.y - 36, w: r.w, h: r.h + 36 }
    if (side === 'bottom') return { x: r.x, y: r.y, w: r.w, h: r.h + 54 }
    return r
  }
  const room = union([LA.bounds, LB.bounds])
  for (let n = 1; n < 24; n++) {
    const s = n / 24
    const boxes = ids.map((id) => travelAt(LA.blocks[id], LB.blocks[id], s, plan?.get(id)))
    const passing = traders.map((id) => traderAt(LA.blocks[id], LB.blocks[id], lanes.get(id)!, ease(s)))
    for (let i = 0; i < boxes.length; i++) {
      if (plan?.get(ids[i])?.fade) continue
      const r = boxes[i]
      const t = withTags(ids[i], r)
      if (t.x < room.x - 1 || t.y < room.y - 1 || t.x + t.w > room.x + room.w + 1 || t.y + t.h > room.y + room.h + 1) return true
      for (let j = i + 1; j < boxes.length; j++) if (clash(r, boxes[j])) return true
      for (const id of still) if (clash(r, LB.blocks[id])) return true
      for (const q of passing) if (clash(r, q)) return true
    }
  }
  return false
}

function* orders<T>(xs: T[]): Generator<T[]> {
  if (xs.length <= 1) {
    yield xs
    return
  }
  for (let i = 0; i < xs.length; i++) for (const rest of orders([...xs.slice(0, i), ...xs.slice(i + 1)])) yield [xs[i], ...rest]
}

function* bows(n: number, size: number): Generator<number[]> {
  if (n === 0) {
    yield []
    return
  }
  for (const rest of bows(n - 1, size)) for (const b of [0, size / 2, -size / 2, size, -size]) yield [...rest, b]
}

const laned = new WeakMap<FrameLayout, WeakMap<FrameLayout, Map<string, number>>>()

/**
 * Values moving along the same row in the same direction share one lane (the
 * largest lift any of them needs), so movers keep their spacing; rightward
 * ones pass over, leftward ones under.
 */
export function rowLanes(A: Frame, LA: FrameLayout, B: Frame, LB: FrameLayout): Map<string, number> {
  let inner = laned.get(LA)
  if (!inner) laned.set(LA, (inner = new WeakMap()))
  const hit = inner.get(LB)
  if (hit) return hit
  const lane = new Map<string, number>()
  const most = new Map<string, number>()
  const key = (of: string, y: number, dx: number) => `${of}|${Math.round(y)}|${Math.sign(dx)}`
  // A row moved as a whole (something new placed beside it) glides flat: nothing trades places.
  const shift = new Map<string, Set<number>>()
  for (const id of Object.keys(B.blocks)) {
    const ra = LA.blocks[id]
    const rb = LB.blocks[id]
    if (!A.blocks[id] || !ra || !rb) continue
    const of = B.blocks[id].of
    if (!shift.has(of)) shift.set(of, new Set())
    shift.get(of)!.add(Math.round(rb.x - ra.x) * 10000 + Math.round(rb.y - ra.y))
  }
  for (const id of Object.keys(B.blocks)) {
    if (shift.get(B.blocks[id].of)?.size === 1) continue
    const ra = LA.blocks[id]
    const rb = LB.blocks[id]
    if (!A.blocks[id] || !ra || !rb) continue
    const dx = rb.x - ra.x
    if (Math.abs(dx) <= 1 || Math.abs(rb.y - ra.y) >= 1 || !sameRow(B, B.blocks[id].of)) continue
    // A list record trades places only between slots; one still floating (not yet linked in) just moves.
    const sa = A.structures.find((x) => x.id === B.blocks[id].of)
    const sb = B.structures.find((x) => x.id === B.blocks[id].of)
    if (sb?.kind === 'list' && (sa?.slots?.[id] === undefined || sb.slots?.[id] === undefined)) continue
    const k = key(B.blocks[id].of, rb.y, dx)
    most.set(k, Math.max(most.get(k) ?? 0, rowLift(dx, rb.w, rb.h)))
    lane.set(id, 0)
  }
  for (const id of lane.keys()) lane.set(id, most.get(key(B.blocks[id].of, LB.blocks[id].y, LB.blocks[id].x - LA.blocks[id].x))!)
  // Rows stacked close (a list wrapped on a phone) can need the same gap for
  // two lanes: then no lanes this step, and the planner stages these moves.
  const ids = [...lane.keys()]
  for (let n = 1; n < 24 && ids.length > 1; n++) {
    const k = ease(n / 24)
    const at = ids.map((id) => traderAt(LA.blocks[id], LB.blocks[id], lane.get(id)!, k))
    for (let i = 0; i < at.length; i++)
      for (let j = i + 1; j < at.length; j++)
        if (clash(at[i], at[j])) {
          inner.set(LB, new Map())
          return inner.get(LB)!
        }
  }
  inner.set(LB, lane)
  return lane
}

const planned = new WeakMap<FrameLayout, WeakMap<FrameLayout, Map<string, Travel> | null>>()

/**
 * When blocks moving together would pass through each other (a wrapped list
 * re-slotting on a phone), the move is staged (VISUALS.md §1): paths bow
 * aside, or blocks go one after another, in the first plan that keeps every
 * box clear and on the stage. When none is, they cross-fade to their new
 * places instead. Null when moving together is already clear.
 */
export function movePlan(A: Frame, LA: FrameLayout, B: Frame, LB: FrameLayout): Map<string, Travel> | null {
  let inner = planned.get(LA)
  if (!inner) planned.set(LA, (inner = new WeakMap()))
  if (inner.has(LB)) return inner.get(LB)!
  const ids = movers(A, LA, B, LB)
  let out: Map<string, Travel> | null = null
  if (ids.length >= 1 && collides(ids, null, A, LA, B, LB)) {
    const size = Math.max(...ids.map((id) => LB.blocks[id].h)) + 8
    const together: [number, number] = [0, 1]
    let tries = 0
    search: for (const order of ids.length <= 5 ? [ids, ...orders(ids)] : []) {
      const first = order === ids
      for (const bw of bows(ids.length, size)) {
        if (++tries > 2000) break search
        const plan = new Map(order.map((id, i) => [id, { win: first ? together : ([i / order.length, (i + 1) / order.length] as [number, number]), bow: bw[i] }]))
        if (!collides(ids, plan, A, LA, B, LB)) {
          out = plan
          break search
        }
      }
    }
    // No clear path on this stage: the movers cross-fade to their new places.
    if (!out) out = new Map(ids.map((id) => [id, { win: [0, 1] as [number, number], bow: 0, fade: true }]))
  }
  inner.set(LB, out)
  return out
}

/** More blocks than this arriving in one step arrive a row at a time (enterDelays). */
export const BULK_BLOCKS = 8

/** Starts within the attach beat (0 to ENTER_SPREAD), a row at a time from the top, for the blocks given. */
export const ENTER_SPREAD = 0.6
function byRows(ids: string[], LB: FrameLayout): Map<string, number> {
  const ys = [...new Set(ids.map((id) => Math.round(LB.blocks[id].y)))].sort((a, b) => a - b)
  const rank = new Map(ys.map((y, i) => [y, i]))
  return new Map(ids.map((id) => [id, ys.length > 1 ? (ENTER_SPREAD * rank.get(Math.round(LB.blocks[id].y))!) / (ys.length - 1) : 0]))
}

const enterCache = new WeakMap<FrameLayout, WeakMap<FrameLayout, Map<string, number> | null>>()
/**
 * When more than BULK_BLOCKS blocks arrive in one step (a table filled at
 * once: one row per character written), they arrive a row at a time, top to
 * bottom, in the order they were written; null when few enough arrive
 * together. A phone lays out each box as it appears, so all of them in one
 * frame would cost that frame (VISUALS.md §6.5).
 */
export function enterDelays(LA: FrameLayout, LB: FrameLayout): Map<string, number> | null {
  let row = enterCache.get(LA)
  const hit = row?.get(LB)
  if (hit !== undefined) return hit
  const fresh = Object.keys(LB.blocks).filter((id) => !LA.blocks[id])
  const out = fresh.length > BULK_BLOCKS ? byRows(fresh, LB) : null
  if (!row) enterCache.set(LA, (row = new WeakMap()))
  row.set(LB, out)
  return out
}

/** Ink: a leaving block fades in 180 ms and a new one enters in 240 ms (03 §G5), at the start of their beat. */
const LEAVE_MS = 180
const ENTER_MS = 240
/** A beat's length in ms at 1×. */
const beatMsOf = (beats: Beats) => (span: [number, number] | null) => (span ? (span[1] - span[0]) * beats.ms : 0)


/** Everything to draw at time t of the change A → B (t = 1 is frame B at rest). */
export function picture(A: Frame, LA: FrameLayout, B: Frame, LB: FrameLayout, t: number, beats?: Beats, cache?: Map<string, RoutedWire[]>, opts: PlayOpts = {}): Picture {
  beats ??= planBeats(A, LA, B, LB, opts)
  const beatMs = beatMsOf(beats)
  const ink = !!opts.ink
  // Blocks travel on the cubic in-out the move planner checks for collisions
  // (research/12 §2.8 allows it beside Carbon's curve); pointer tags and rules
  // slide on Carbon's expressive curve under Ink.
  const moveEase = ease
  const slideEase = ink ? easeExpressive : ease
  const d = phase(beats.detach, t)
  const mvRaw = phase(beats.move, t)
  const mv = moveEase(mvRaw)
  const sl = slideEase(mvRaw)
  const plan = beats.move ? movePlan(A, LA, B, LB) : null
  const lanes = beats.move ? rowLanes(A, LA, B, LB) : new Map<string, number>()
  const at = phase(beats.attach, t)
  const rects: Record<string, Placed> = {}
  const blocks: DrawBlock[] = []
  const ids = new Set([...Object.keys(A.blocks), ...Object.keys(B.blocks)])
  const delays = t >= 1 ? null : enterDelays(LA, LB)
  for (const id of ids) {
    const a = A.blocks[id]
    const b = B.blocks[id]
    const ra = LA.blocks[id]
    const rb = LB.blocks[id]
    if (a && b && ra && rb) {
      const tr = plan?.get(id)
      const k = tr ? moveEase(clamp01((mvRaw - tr.win[0]) / (tr.win[1] - tr.win[0]))) : mv
      const pos = tr ? travelAt(ra, rb, mvRaw, tr) : null
      let x = pos ? pos.x : lerp(ra.x, rb.x, k)
      let y = pos ? pos.y : lerp(ra.y, rb.y, k)
      // Traders in a row pass in stages (VISUALS.md §1): rightward lifts over,
      // leftward drops under, they slide, then settle. The lift clears the
      // other trader (half a box each) or, on a longer trip, the whole row.
      if (lanes.has(id)) {
        const r = traderAt(ra, rb, lanes.get(id)!, mv)
        x = r.x
        y = r.y
      }
      x = Number(x.toFixed(2))
      y = Number(y.toFixed(2))
      const w = lerp(ra.w, rb.w, k)
      const h = lerp(ra.h, rb.h, k)
      const changed = new Set<string>()
      b.fields.forEach((f, i) => {
        const g = a.fields[i]
        if (!f.ref && (!g || g.value !== f.value)) changed.add(f.key)
      })
      // Ink: the value cross-fades over the first 180 ms of the attach beat (03 §G5).
      const attachMs = beatMs(beats.attach)
      const swap = !changed.size ? 1 : ink ? easeEnter(attachMs ? clamp01((at * attachMs) / VALUE_FADE_MS) : at) : easeOut(at)
      rects[id] = { ...rb, x, y, w, h }
      const seen = tr?.fade && beats.move ? (mvRaw < 0.5 ? 1 - 2 * mvRaw : 2 * mvRaw - 1) : 1
      const draw: DrawBlock = { id, block: b, was: changed.size ? a : undefined, x, y, w, h, opacity: seen, scale: 1, swap, glow: changed.size && !ink ? Math.sin(Math.PI * at) : 0, changed }
      // Ink: a new state fades in from the start of the change, as the old CSS transition did (180 ms, the entrance curve).
      if (ink && a.tone !== b.tone) {
        const fade = easeEnter(beats.ms ? clamp01((t * beats.ms) / VALUE_FADE_MS) : t)
        if (fade < 1) {
          draw.toneWas = a.tone ?? null
          draw.toneFade = fade
        }
      }
      blocks.push(draw)
    } else if (a && ra && !b && ink) {
      // Ink: a block that leaves fades where it is (no drift, no shrink).
      const k = easeExit(beatMs(beats.detach) ? clamp01((d * beatMs(beats.detach)) / LEAVE_MS) : d)
      blocks.push({ id, block: a, x: ra.x, y: ra.y, w: ra.w, h: ra.h, opacity: 1 - k, scale: 1, swap: 1, glow: 0, changed: new Set() })
    } else if (a && ra && !b) {
      const k = easeOut(d)
      const [ex, ey] = ra.enter
      blocks.push({ id, block: a, x: ra.x + ex * k * 0.6, y: ra.y + ey * k * 0.6, w: ra.w, h: ra.h, opacity: 1 - k, scale: 1 - 0.08 * k, swap: 1, glow: 0, changed: new Set() })
    } else if (b && rb) {
      const late = delays?.get(id)
      const own = late === undefined ? at : clamp01((at - late) / (1 - ENTER_SPREAD))
      rects[id] = rb
      // not here yet: nothing to draw (and nothing for the browser to lay out)
      if (late !== undefined && own <= 0) continue
      const k = easeOut(own)
      const [ex, ey] = rb.enter
      if (rb.grow) blocks.push({ id, block: b, x: rb.x, y: rb.y, w: Math.max(0.01, rb.w * ease(own)), h: rb.h, opacity: Math.min(1, own * 4), scale: 1, swap: 1, glow: 0, changed: new Set() })

      if (rb.grow) blocks.push({ id, block: b, x: rb.x, y: rb.y, w: Math.max(0.01, rb.w * ease(at)), h: rb.h, opacity: Math.min(1, at * 4), scale: 1, swap: 1, glow: 0, changed: new Set() })
      // Ink: a new block fades in with a 4px rise (03 §G5).
      else if (ink) {
        const k = easeEnter(beatMs(beats.attach) ? clamp01((at * beatMs(beats.attach)) / ENTER_MS) : at)
        blocks.push({ id, block: b, x: rb.x, y: rb.y + 4 * (1 - k), w: rb.w, h: rb.h, opacity: k, scale: 1, swap: 1, glow: 0, changed: new Set() })
      }
      else blocks.push({ id, block: b, x: rb.x + ex * (1 - k), y: rb.y + ey * (1 - k), w: rb.w, h: rb.h, opacity: k, scale: 0.92 + 0.08 * k, swap: 1, glow: 0, changed: new Set() })
    }
  }

  for (const d of blocks) {
    const at = LB.blocks[d.id] ?? LA.blocks[d.id]
    if (at?.wrap) d.wrap = at.wrap
  }

  // Connectors. Unchanged ones follow their blocks; changed ones let go, then grow anew.
  const wa = wiresOf(A)
  const wb = wiresOf(B)
  const mapB = new Map(wb.map((w) => [w.id, w]))
  const mapA = new Map(wa.map((w) => [w.id, w]))
  const keep = wb.filter((w) => same(mapA.get(w.id), w))
  // A signal that changes value is not let go: the new value flows over the old.
  const gone = wa.filter((w) => mapB.get(w.id)?.to !== w.to || (!w.flow && !same(w, mapB.get(w.id)!)))
  const grow = wb.filter((w) => !same(mapA.get(w.id), w))
  const wires: DrawWire[] = []
  // Blocks at rest: route once (kept and new together, so they share space
  // politely). While blocks travel, the kept connectors follow them live.
  const atRest = !beats.move || mv >= 1
  const key = atRest ? 'B' : mv <= 0 ? 'M0' : ''
  let routedB = key ? cache?.get(key) : undefined
  if (!routedB) {
    routedB = routeWires(B, atRest ? [...keep, ...grow] : keep, rects, LB.clear)
    if (key) cache?.set(key, routedB)
  }
  for (const w of routedB) {
    if (grow.some((g) => g.id === w.id)) {
      const k = ease(at)
      const old = w.flow ? mapA.get(w.id) : undefined
      if (old && k < 1) wires.push({ ...w, id: `${w.id}~was`, tone: old.tone, drawn: 1, opacity: 1 })
      if (k > 0) wires.push({ ...w, drawn: k, opacity: 1 })
    } else {
      const fadeIn = A.blocks[w.from] && A.blocks[w.to] ? 1 : easeOut(at)
      wires.push({ ...w, drawn: 1, opacity: fadeIn })
    }
  }
  if (d < 1 && gone.length) {
    const routedA = cache?.get('A') ?? routeWires(A, wa, LA.blocks, LA.clear)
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
      const k = same ? 1 : sl || (beats.move ? 0 : 1)
      tags.push({ name, label: p!.label ?? name, tone: p!.tone, x: lerp(s0.x, s1.x, k), y: lerp(s0.y, s1.y, k), side: k < 0.5 ? s0.side : s1.side, opacity: 1, w: s1.w, at: s0.at !== undefined || s1.at !== undefined ? lerp(s0.at ?? s0.x, s1.at ?? s1.x, k) : undefined })
    } else if (s1) tags.push({ name, label: p!.label ?? name, tone: p!.tone, ...s1, opacity: easeOut(at) })
    else if (s0) tags.push({ name, label: q!.label ?? name, tone: q!.tone, ...s0, opacity: 1 - easeOut(d || at) })
  }

  // Shaded regions fade in (and out) with the attach and detach beats; one that changes shape morphs.
  const zones: DrawZone[] = []
  for (const z of LB.zones) {
    const old = LA.zones.find((y) => y.id === z.id)
    if (old) zones.push({ ...z, x: lerp(old.x, z.x, ease(at)), y: lerp(old.y, z.y, ease(at)), w: lerp(old.w, z.w, ease(at)), h: lerp(old.h, z.h, ease(at)), opacity: 1 })
    else zones.push({ ...z, opacity: easeOut(at) })
  }
  for (const z of LA.zones) if (!LB.zones.some((y) => y.id === z.id)) zones.push({ ...z, opacity: 1 - easeOut(d) })

  const rules = LB.rules.map((r) => {
    const old = LA.rules.find((x) => x.id === r.id)
    return old ? { ...r, x: lerp(old.x, r.x, sl || (beats.move ? 0 : 1)) } : r
  })

  const plots = LB.plots.map((p) => plotAt(LA.plots.find((q) => q.id === p.id), p, beats.move ? mvRaw : 1, easeOut(at)))

  // A pointer moving between two connected blocks sends a dot along the connection.
  const tokens: Picture['tokens'] = []
  if (beats.move && mv > 0 && mv < 1)
    for (const p of B.pointers) {
      const q = A.pointers.find((x) => x.name === p.name)
      if (!q?.to || !p.to || q.to === p.to) continue
      const w = routedB.find((x) => (x.from === q.to && x.to === p.to) || (!x.directed && x.from === p.to && x.to === q.to))
      if (!w) continue
      const fwd = w.from === q.to
      const at2 = pointAt(w.path.pts, w.path.len * (fwd ? mv : 1 - mv))
      tokens.push({ id: p.name, p: at2.p })
    }

  return { blocks, wires, tags, zones, rules, plots, tokens, layout: LB, fresh: t >= 1 ? new Set() : freshIds(LA, LB), fade: easeOut(at) }
}

function sameRow(f: Frame, of: string) {
  const k = f.structures.find((s) => s.id === of)?.kind
  return k === 'array' || k === 'queue' || k === 'list'
}
