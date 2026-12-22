/*
  Nexora Motion: connectors.

  Reference arrows (a record's `next`, a bucket's head) are orthogonal: they
  leave the compartment that holds the reference, travel in straight runs
  with rounded corners around every other block, and enter the target on a
  side, with the tip touching its edge. The route is the cheapest path on a
  sparse grid made from the blocks' edges and the channels between them
  (orthogonal connector routing, after Wybrow, Marriott and Stuckey 2009),
  with a cost for every bend and for running along another arrow.

  Tree and graph links are straight between the shapes' boundaries; a pair
  that runs both ways bends apart so both heads stay clear.

  Every path is also kept as a polyline, so it can be drawn in part (a
  pointer growing towards its target) and measured without the DOM.
*/
import type { Rect } from './layout.ts'

export type Pt = [number, number]
export type Side = 'left' | 'right' | 'top' | 'bottom'

export interface Path {
  /** SVG path data for the line (trimmed so the head covers its end). */
  d: string
  /** Flattened points along the whole connector, tip last. */
  pts: Pt[]
  len: number
}

export const HEAD_LEN = 10
export const HEAD_W = 5.5
const GAP = 1.5
const MARGIN = 16
const RADIUS = 14
const BEND_COST = 60
const SHARED_COST = 3

/* ------------------------------------------------------------- polylines */

export function polyLength(pts: Pt[]) {
  let s = 0
  for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
  return s
}

/** Point and direction at distance `at` along the polyline. */
export function pointAt(pts: Pt[], at: number): { p: Pt; a: number } {
  let left = Math.max(0, at)
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    const seg = Math.hypot(x1 - x0, y1 - y0)
    if (seg === 0) continue
    if (left <= seg || i === pts.length - 1) {
      const k = Math.min(1, left / seg)
      return { p: [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k], a: Math.atan2(y1 - y0, x1 - x0) }
    }
    left -= seg
  }
  const n = pts.length
  const a = n > 1 ? Math.atan2(pts[n - 1][1] - pts[n - 2][1], pts[n - 1][0] - pts[n - 2][0]) : 0
  return { p: pts[n - 1], a }
}

/** The polyline from 0 to `upto` (for drawing a connector in part). */
export function slice(pts: Pt[], upto: number): Pt[] {
  const out: Pt[] = [pts[0]]
  let left = upto
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    if (left >= seg) {
      out.push(pts[i])
      left -= seg
      continue
    }
    const k = seg ? left / seg : 0
    out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k])
    break
  }
  return out
}

export function toD(pts: Pt[]) {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('')
}

/** Corners of an orthogonal polyline rounded off (flattened quadratic arcs). */
export function roundCorners(pts: Pt[], r = RADIUS): Pt[] {
  if (pts.length < 3) return pts.slice()
  const out: Pt[] = [pts[0]]
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1]
    const [cx, cy] = pts[i]
    const [nx, ny] = pts[i + 1]
    const l1 = Math.hypot(cx - px, cy - py)
    const l2 = Math.hypot(nx - cx, ny - cy)
    const k = Math.min(r, l1 / 2, l2 / 2)
    if (k < 0.5) {
      out.push(pts[i])
      continue
    }
    const a: Pt = [cx + ((px - cx) / l1) * k, cy + ((py - cy) / l1) * k]
    const b: Pt = [cx + ((nx - cx) / l2) * k, cy + ((ny - cy) / l2) * k]
    for (let s = 0; s <= 6; s++) {
      const t = s / 6
      const u = 1 - t
      out.push([u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]])
    }
  }
  out.push(pts[pts.length - 1])
  return out
}

function finish(pts: Pt[]): Path {
  const len = polyLength(pts)
  const body = slice(pts, Math.max(0, len - HEAD_LEN + 1))
  return { d: toD(body), pts, len }
}

/** Arrowhead triangle with its tip at `p`, pointing along angle `a`. */
export function headPath(p: Pt, a: number, len = HEAD_LEN, w = HEAD_W) {
  const c = Math.cos(a)
  const s = Math.sin(a)
  const bx = p[0] - c * len
  const by = p[1] - s * len
  // A slightly swept dart: base corners pulled back, notch at 80% so it reads as solid, not a kite.
  const l: Pt = [bx - s * w, by + c * w]
  const r: Pt = [bx + s * w, by - c * w]
  const n: Pt = [p[0] - c * len * 0.82, p[1] - s * len * 0.82]
  return `M${p[0].toFixed(1)},${p[1].toFixed(1)}L${l[0].toFixed(1)},${l[1].toFixed(1)}L${n[0].toFixed(1)},${n[1].toFixed(1)}L${r[0].toFixed(1)},${r[1].toFixed(1)}Z`
}

/* --------------------------------------------------- orthogonal routing */

const inside = (x: number, y: number, r: Rect, m = 0) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m

/** Does the axis-aligned segment cross any obstacle (inflated by m - 1)? */
function blocked(a: Pt, b: Pt, obs: Rect[], m: number) {
  const k = m - 1
  for (const r of obs) {
    const x0 = r.x - k
    const x1 = r.x + r.w + k
    const y0 = r.y - k
    const y1 = r.y + r.h + k
    if (a[1] === b[1]) {
      const y = a[1]
      if (y <= y0 || y >= y1) continue
      const lo = Math.min(a[0], b[0])
      const hi = Math.max(a[0], b[0])
      if (hi > x0 && lo < x1) return true
    } else {
      const x = a[0]
      if (x <= x0 || x >= x1) continue
      const lo = Math.min(a[1], b[1])
      const hi = Math.max(a[1], b[1])
      if (hi > y0 && lo < y1) return true
    }
  }
  return false
}

export interface Port {
  /** Point on the edge of the target where the tip lands. */
  p: Pt
  side: Side
}

const DIR: Record<Side, Pt> = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] }

/** Ports on a rectangle: the middle of each side, nudged by `shift` along the side. */
export function portsOf(r: Rect, shift = 0): Port[] {
  const cx = r.x + r.w / 2
  const cy = r.y + r.h / 2
  return [
    { p: [r.x - GAP, cy + shift], side: 'left' },
    { p: [cx + shift, r.y - GAP], side: 'top' },
    { p: [cx + shift, r.y + r.h + GAP], side: 'bottom' },
    { p: [r.x + r.w + GAP, cy + shift], side: 'right' },
  ]
}

export interface Track {
  /** Horizontal or vertical run already taken by another connector. */
  a: Pt
  b: Pt
  /** The connector's source: runs from the same source may share a track (a wire that branches). */
  src?: string
}

/**
 * Route from `start` leaving in direction `out` to one of `ports` of the
 * target, around `obstacles`. `taken` are runs of earlier connectors.
 */
export interface Exit {
  /** Point on the source's edge where the line leaves. */
  p: Pt
  out: Side
  /** Extra cost for leaving this way (prefer the natural side). */
  cost?: number
  /** Points drawn before `p` (from the origin dot inside the source). */
  via?: Pt[]
}

export function routeOrtho(exits: Exit[], ports: Port[], obstacles: Rect[], taken: Track[] = [], src?: string): Path {
  const m = MARGIN
  const xs = new Set<number>()
  const ys = new Set<number>()
  const leads = exits.map((e) => {
    const [ox, oy] = DIR[e.out]
    const lead: Pt = [e.p[0] + ox * m, e.p[1] + oy * m]
    xs.add(e.p[0]).add(lead[0])
    ys.add(e.p[1]).add(lead[1])
    return { ...e, lead, h: -1 }
  })
  const ends = ports.map((pt) => {
    const [dx, dy] = DIR[pt.side]
    const pre: Pt = [pt.p[0] + dx * m, pt.p[1] + dy * m]
    xs.add(pre[0])
    ys.add(pre[1])
    xs.add(pt.p[0])
    ys.add(pt.p[1])
    return { ...pt, pre }
  })
  const sortedX = [...obstacles].sort((a, b) => a.x - b.x)
  for (const r of obstacles) {
    xs.add(r.x - m)
    xs.add(r.x + r.w + m)
    ys.add(r.y - m)
    ys.add(r.y + r.h + m)
  }
  // Channel centres between neighbouring obstacles read calmer than hugging one side.
  for (let i = 1; i < sortedX.length; i++) {
    const a = sortedX[i - 1]
    const b = sortedX[i]
    if (b.x > a.x + a.w) xs.add((a.x + a.w + b.x) / 2)
  }
  const sortedY = [...obstacles].sort((a, b) => a.y - b.y)
  for (let i = 1; i < sortedY.length; i++) {
    const a = sortedY[i - 1]
    const b = sortedY[i]
    if (b.y > a.y + a.h) ys.add((a.y + a.h + b.y) / 2)
  }
  const X = [...xs].sort((a, b) => a - b)
  const Y = [...ys].sort((a, b) => a - b)
  const xi = new Map(X.map((v, i) => [v, i]))
  const yi = new Map(Y.map((v, i) => [v, i]))
  const W = X.length
  const free = (x: number, y: number) => !obstacles.some((r) => inside(x, y, r, m - 1))

  // Dijkstra over (x index, y index, heading 0..3). Small grids: a binary heap is plenty.
  const key = (i: number, j: number, h: number) => (j * W + i) * 4 + h
  const dist = new Map<number, number>()
  const prev = new Map<number, number>()
  const heap: [number, number][] = []
  const push = (c: number, k: number) => {
    heap.push([c, k])
    let i = heap.length - 1
    while (i > 0) {
      const p = (i - 1) >> 1
      if (heap[p][0] <= heap[i][0]) break
      ;[heap[p], heap[i]] = [heap[i], heap[p]]
      i = p
    }
  }
  const pop = () => {
    const top = heap[0]
    const last = heap.pop()!
    if (heap.length) {
      heap[0] = last
      let i = 0
      for (;;) {
        const l = 2 * i + 1
        const r = l + 1
        let s = i
        if (l < heap.length && heap[l][0] < heap[s][0]) s = l
        if (r < heap.length && heap[r][0] < heap[s][0]) s = r
        if (s === i) break
        ;[heap[s], heap[i]] = [heap[i], heap[s]]
        i = s
      }
    }
    return top
  }
  const H: Pt[] = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  const startOf = new Map<number, (typeof leads)[number]>()
  for (const l of leads) {
    const [ox, oy] = DIR[l.out]
    const h = H.findIndex((v) => v[0] === ox && v[1] === oy)
    const k0 = key(xi.get(l.lead[0])!, yi.get(l.lead[1])!, h)
    const c0 = m + (l.cost ?? 0)
    if (c0 < (dist.get(k0) ?? Infinity)) {
      dist.set(k0, c0)
      startOf.set(k0, l)
      push(c0, k0)
    }
  }
  // Goal cells: the point just outside each port. Arriving there in any heading
  // is fine; turning into the port costs a bend.
  const goals = new Map<number, { end: (typeof ends)[number]; h: number }[]>()
  for (const e of ends) {
    const [dx, dy] = DIR[e.side]
    const h = H.findIndex((v) => v[0] === -dx && v[1] === -dy)
    const cell = yi.get(e.pre[1])! * W + xi.get(e.pre[0])!
    goals.set(cell, [...(goals.get(cell) ?? []), { end: e, h }])
  }
  let doneEnd: (typeof ends)[number] | null = null
  let doneFrom = -1
  let doneCost = Infinity
  const sharedCost = (a: Pt, b: Pt) => {
    let c = 0
    for (const t of taken) {
      if (src && t.src === src) {
        // Running along a wire from the same source is cheaper: branches share a trunk.
        if (a[1] === b[1] && t.a[1] === t.b[1] && Math.abs(a[1] - t.a[1]) < 0.5) {
          const lo = Math.max(Math.min(a[0], b[0]), Math.min(t.a[0], t.b[0]))
          const hi = Math.min(Math.max(a[0], b[0]), Math.max(t.a[0], t.b[0]))
          if (hi > lo) c -= (hi - lo) * 0.5
        } else if (a[0] === b[0] && t.a[0] === t.b[0] && Math.abs(a[0] - t.a[0]) < 0.5) {
          const lo = Math.max(Math.min(a[1], b[1]), Math.min(t.a[1], t.b[1]))
          const hi = Math.min(Math.max(a[1], b[1]), Math.max(t.a[1], t.b[1]))
          if (hi > lo) c -= (hi - lo) * 0.5
        }
        continue
      }
      if (a[1] === b[1] && t.a[1] === t.b[1] && Math.abs(a[1] - t.a[1]) < 3) {
        const lo = Math.max(Math.min(a[0], b[0]), Math.min(t.a[0], t.b[0]))
        const hi = Math.min(Math.max(a[0], b[0]), Math.max(t.a[0], t.b[0]))
        if (hi > lo) c += (hi - lo) * SHARED_COST
      } else if (a[0] === b[0] && t.a[0] === t.b[0] && Math.abs(a[0] - t.a[0]) < 3) {
        const lo = Math.max(Math.min(a[1], b[1]), Math.min(t.a[1], t.b[1]))
        const hi = Math.min(Math.max(a[1], b[1]), Math.max(t.a[1], t.b[1]))
        if (hi > lo) c += (hi - lo) * SHARED_COST
      }
    }
    return c
  }
  let goal = -1
  let guard = 0
  while (heap.length && guard++ < 60000) {
    const [c, k] = pop()
    if (c >= doneCost) {
      goal = doneFrom
      break
    }
    if (c > (dist.get(k) ?? Infinity)) continue
    {
      const hh = k % 4
      const g = goals.get((k - hh) / 4)
      if (g)
        for (const { end, h } of g) {
          const total = c + (h === hh ? 0 : BEND_COST) + MARGIN
          if (total < doneCost) {
            doneCost = total
            doneEnd = end
            doneFrom = k
          }
        }
    }
    const h = k % 4
    const cell = (k - h) / 4
    const i = cell % W
    const j = (cell - i) / W
    const here: Pt = [X[i], Y[j]]
    for (let nh = 0; nh < 4; nh++) {
      if (nh === (h ^ 1)) continue // no U-turns
      const ni = i + H[nh][0]
      const nj = j + H[nh][1]
      if (ni < 0 || nj < 0 || ni >= W || nj >= Y.length) continue
      const there: Pt = [X[ni], Y[nj]]
      if (!free(there[0], there[1]) && !goals.has(nj * W + ni)) continue
      if (blocked(here, there, obstacles, m)) continue
      const step = Math.abs(there[0] - here[0]) + Math.abs(there[1] - here[1])
      const nc = c + step + (nh === h ? 0 : BEND_COST) + sharedCost(here, there)
      const nk = key(ni, nj, nh)
      if (nc < (dist.get(nk) ?? Infinity)) {
        dist.set(nk, nc)
        prev.set(nk, k)
        push(nc, nk)
      }
    }
  }
  if (goal < 0 && doneEnd) goal = doneFrom
  if (goal < 0) {
    // No clean route (blocks overlap mid-move): fall back to a plain elbow.
    const t = ports[0].p
    const s0 = exits[0].p
    return finish(roundCorners(simplify([...(exits[0].via ?? []), s0, [t[0] - 14, s0[1]], [t[0] - 14, t[1]], t])))
  }
  const cells: Pt[] = []
  let first = goal
  for (let k: number | undefined = goal; k !== undefined; k = prev.get(k)) {
    const h = k % 4
    const cell = (k - h) / 4
    cells.push([X[cell % W], Y[(cell - (cell % W)) / W]])
    first = k
  }
  cells.reverse()
  const end = doneEnd!
  const from = startOf.get(first) ?? leads[0]
  return finish(roundCorners(simplify([...(from.via ?? []), from.p, ...cells, end.p])))
}

/** An orthogonal path through the given corners, rounded, with room for the head. */
export function orthoPath(pts: Pt[]): Path {
  return finish(roundCorners(simplify(pts)))
}

/** Drop repeated and collinear points. */
export function simplify(pts: Pt[]): Pt[] {
  const out: Pt[] = []
  for (const p of pts) {
    const last = out[out.length - 1]
    if (last && Math.abs(last[0] - p[0]) < 0.01 && Math.abs(last[1] - p[1]) < 0.01) continue
    out.push(p)
    while (out.length >= 3) {
      const [a, b, c] = out.slice(-3)
      const col = (Math.abs(a[0] - b[0]) < 0.01 && Math.abs(b[0] - c[0]) < 0.01) || (Math.abs(a[1] - b[1]) < 0.01 && Math.abs(b[1] - c[1]) < 0.01)
      if (!col) break
      out.splice(out.length - 2, 1)
    }
  }
  return out
}

/** The orthogonal runs of a path, for later connectors to avoid. */
export function tracksOf(p: Path, src?: string): Track[] {
  const out: Track[] = []
  for (let i = 1; i < p.pts.length; i++) {
    const a = p.pts[i - 1]
    const b = p.pts[i]
    if (Math.abs(a[0] - b[0]) < 0.01 || Math.abs(a[1] - b[1]) < 0.01) if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 4) out.push({ a, b, src })
  }
  return out
}

/* ------------------------------------------------- straight links */

/** Where a ray from the centre of `r` towards `toward` leaves it (ellipse for circles). */
export function boundary(r: Rect, toward: Pt, round: boolean): Pt {
  const cx = r.x + r.w / 2
  const cy = r.y + r.h / 2
  const dx = toward[0] - cx
  const dy = toward[1] - cy
  const d = Math.hypot(dx, dy) || 1
  if (round) {
    const rx = r.w / 2
    const ry = r.h / 2
    const k = 1 / Math.sqrt((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry))
    return [cx + dx * k, cy + dy * k]
  }
  const k = Math.min(Math.abs(r.w / 2 / (dx || 1e-9)), Math.abs(r.h / 2 / (dy || 1e-9)))
  return [cx + (dx / d) * d * k, cy + (dy / d) * d * k]
}

/** The points of a quadratic curve. */
function curve(s: Pt, ctrl: Pt, e: Pt, steps: number): Pt[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    const u = 1 - t
    return [u * u * s[0] + 2 * u * t * ctrl[0] + t * t * e[0], u * u * s[1] + 2 * u * t * ctrl[1] + t * t * e[1]] as Pt
  })
}

/** One curve from a named place on `a` to a named place on `b` (model.ts Arc). */
export function routeArc(a: Rect, b: Rect, arc: { from: [number, number]; to: [number, number]; turn: 'h' | 'v' | number }, directed = true): Path {
  const at = (r: Rect, [u, v]: [number, number]): Pt => [r.x + r.w * u, r.y + r.h * v]
  const s = at(a, arc.from)
  let e = at(b, arc.to)
  const { turn } = arc
  const ctrl: Pt = turn === 'h' ? [e[0], s[1]] : turn === 'v' ? [s[0], e[1]] : [(turn < 0 ? Math.min(s[0], e[0]) : turn > 0 ? Math.max(s[0], e[0]) : (s[0] + e[0]) / 2) + turn * 2, (s[1] + e[1]) / 2]
  if (directed) {
    const d = Math.hypot(e[0] - ctrl[0], e[1] - ctrl[1]) || 1
    e = [e[0] - ((e[0] - ctrl[0]) / d) * GAP, e[1] - ((e[1] - ctrl[1]) / d) * GAP]
  }
  const pts = turn === 0 ? [s, e] : curve(s, ctrl, e, 24)
  const len = polyLength(pts)
  return { d: toD(directed ? slice(pts, Math.max(0, len - HEAD_LEN + 1)) : pts), pts, len }
}

/**
 * A straight (or, for two-way pairs, gently bent) link between two shapes.
 * `bend` > 0 bows to the left of the direction of travel.
 */
export function routeStraight(a: Rect, b: Rect, roundA: boolean, roundB: boolean, bend = 0, directed = true): Path {
  const ca: Pt = [a.x + a.w / 2, a.y + a.h / 2]
  const cb: Pt = [b.x + b.w / 2, b.y + b.h / 2]
  const dx = cb[0] - ca[0]
  const dy = cb[1] - ca[1]
  const d = Math.hypot(dx, dy) || 1
  const nx = -dy / d
  const ny = dx / d
  // Control point of the bow; ends aim at it so they leave and land square to the curve.
  const ctrl: Pt = [(ca[0] + cb[0]) / 2 + nx * bend * 2, (ca[1] + cb[1]) / 2 + ny * bend * 2]
  const s = boundary(a, bend ? ctrl : cb, roundA)
  let e = boundary(b, bend ? ctrl : ca, roundB)
  if (directed) {
    const ex = e[0] - (bend ? ctrl[0] : ca[0])
    const ey = e[1] - (bend ? ctrl[1] : ca[1])
    const el = Math.hypot(ex, ey) || 1
    e = [e[0] - (ex / el) * GAP, e[1] - (ey / el) * GAP]
  }
  const pts = bend ? curve(s, ctrl, e, 16) : [s, e]
  const len = polyLength(pts)
  return { d: toD(directed ? slice(pts, Math.max(0, len - HEAD_LEN + 1)) : pts), pts, len }
}
