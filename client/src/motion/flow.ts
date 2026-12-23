/*
  Nexora Motion: flow graphs of basic blocks (Structure kind `flow`).

  Blocks stand in rows, and every arrow runs at right angles through the gaps
  between the rows, the way a compiler book draws them: out of the bottom of
  one block, into the top of another. An arrow that skips a row, goes back or
  returns to its own block takes an upright lane beside the blocks it passes.
  Ports, tracks and lanes are worked out from the block rectangles and the
  full list of arrows of the run (Structure.flow), so an arrow that appears
  later never moves one that is already there.

  The layout (layout.ts) and the router (choreo.ts) call the same functions.
  Pure and free of React.
*/
import type { Rect } from './layout.ts'
import type { Structure } from './model.ts'
import { orthoPath, type Path, type Pt } from './route.ts'

/** [from block, to block, link id]. */
export type FlowEdge = [string, string, string]

/** Room between two rows with one track of arrows, and what each further track adds. */
export const FLOW_GAP = 46
const TRACK = 11
/** How far a lane keeps from a block, and from the next lane. */
const CLEAR = 14
const LANE = 11
/** Between two ports on one side of a block. */
const PORT = 22

interface Way {
  e: FlowEdge
  /** Rows of the two ends. */
  ra: number
  rb: number
  /** The x of the port it leaves by, the lane (null: it needs none) and the port it enters by. */
  out: number
  lane: number | null
  in: number
}

const mid = (r: Rect) => r.x + r.w / 2

/** Do two spans of numbers share more than a point? */
const meet = (a0: number, a1: number, b0: number, b1: number, room = 0) => Math.min(a0, a1) < Math.max(b0, b1) + room && Math.min(b0, b1) < Math.max(a0, a1) + room

/** A horizontal run in one gap: its two ends, and whether each end goes on above or below the run. */
interface Seg {
  x0: number
  x1: number
  /** Where the line comes from at x0, and where it goes at x1. */
  up0: boolean
  up1: boolean
}

function orders(n: number): number[][] {
  if (n <= 1) return [[...Array(n).keys()]]
  return orders(n - 1).flatMap((o) => Array.from({ length: n }, (_, i) => [...o.slice(0, i), n - 1, ...o.slice(i)]))
}

/** How bad it is to draw `a` above `b`: crossings, and upright runs on top of each other. */
function cost(a: Seg, b: Seg): number {
  let c = 0
  const lo = (s: Seg) => Math.min(s.x0, s.x1)
  const hi = (s: Seg) => Math.max(s.x0, s.x1)
  // An end of the upper run that goes down crosses the lower one, and the other way round.
  for (const [x, up] of [[a.x0, a.up0], [a.x1, a.up1]] as const) if (!up && x > lo(b) - 1 && x < hi(b) + 1) c++
  for (const [x, up] of [[b.x0, b.up0], [b.x1, b.up1]] as const) if (up && x > lo(a) - 1 && x < hi(a) + 1) c++
  for (const [x, up] of [[a.x0, a.up0], [a.x1, a.up1]] as const) for (const [y, vp] of [[b.x0, b.up0], [b.x1, b.up1]] as const) if (Math.abs(x - y) < 5 && !up && vp) c += 6
  return c
}

/** The track of each run in a gap: runs that share some x never share a track, and cross as little as they can. */
function tracks(segs: Seg[]): number[] {
  if (!segs.length) return []
  let best: number[] = segs.map((_, i) => i)
  if (segs.length <= 6) {
    let low = Infinity
    for (const o of orders(segs.length)) {
      let c = 0
      for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) c += cost(segs[o[i]], segs[o[j]])
      if (c < low) {
        low = c
        best = o
      }
      if (!c) break
    }
  }
  // Runs side by side may share a track, as long as the order of those that meet is kept.
  const at: number[] = []
  best.forEach((k, i) => {
    let t = 0
    for (const j of best.slice(0, i)) if (meet(segs[j].x0, segs[j].x1, segs[k].x0, segs[k].x1, 8)) t = Math.max(t, at[j] + 1)
    at[k] = t
  })
  return at
}

function rowsOf(rects: Record<string, Rect>) {
  const ys = [...new Set(Object.values(rects).map((r) => Math.round(r.y)))].sort((a, b) => a - b)
  const row = (id: string) => ys.indexOf(Math.round(rects[id].y))
  const top = ys.map((y) => y)
  const bottom = ys.map((y) => Math.max(...Object.values(rects).filter((r) => Math.round(r.y) === y).map((r) => r.y + r.h)))
  return { row, top, bottom, n: ys.length }
}

function ways(rects: Record<string, Rect>, edges: FlowEdge[]): { ways: Way[]; rows: ReturnType<typeof rowsOf> } {
  const rows = rowsOf(rects)
  const list: Way[] = edges
    .filter(([a, b]) => rects[a] && rects[b])
    .map((e) => ({ e, ra: rows.row(e[0]), rb: rows.row(e[1]), out: mid(rects[e[0]]), lane: null, in: mid(rects[e[1]]) }))
  // Lanes: short ones first, so they sit next to the blocks they pass.
  const taken: { x: number; r0: number; r1: number }[] = []
  const passed = (w: Way): [number, number] => (w.rb > w.ra ? [w.ra + 1, w.rb - 1] : [w.rb, w.ra])
  for (const w of [...list].sort((a, b) => passed(a)[1] - passed(a)[0] - (passed(b)[1] - passed(b)[0]))) {
    const [r0, r1] = passed(w)
    if (r1 < r0) continue
    const inWay = Object.entries(rects).filter(([id]) => rows.row(id) >= r0 && rows.row(id) <= r1).map(([, r]) => r)
    const free = (x: number) =>
      !inWay.some((r) => x > r.x - CLEAR + 1 && x < r.x + r.w + CLEAR - 1) &&
      // Two lanes beside the same gap between rows keep apart, even when one ends where the other begins.
      !taken.some((t) => Math.abs(t.x - x) < LANE - 1 && meet(t.r0 - 0.6, t.r1 + 0.6, r0 - 0.6, r1 + 0.6))
    const cands = [w.in, w.out]
    for (const r of inWay) for (let k = 0; k < 9; k++) cands.push(r.x - CLEAR - k * LANE, r.x + r.w + CLEAR + k * LANE)
    const far = (x: number) => Math.abs(x - w.out) + Math.abs(x - w.in) + (w.rb <= w.ra === x > w.in ? 1 : 0)
    w.lane = cands.filter(free).sort((a, b) => far(a) - far(b))[0] ?? Math.max(...inWay.map((r) => r.x + r.w)) + CLEAR + LANE * 9
    taken.push({ x: w.lane, r0, r1 })
  }
  // Ports: an arrow that can fall straight down keeps the middle; the others spread to the side they come from or go to.
  const straight = (w: Way) => w.lane === null && Math.abs(mid(rects[w.e[0]]) - mid(rects[w.e[1]])) < 2
  for (const id of Object.keys(rects)) {
    for (const end of ['out', 'in'] as const) {
      const here = list.filter((w) => w.e[end === 'out' ? 0 : 1] === id)
      const other = (w: Way) => w.lane ?? mid(rects[w.e[end === 'out' ? 1 : 0]])
      const c = mid(rects[id])
      const half = rects[id].w / 2 - 10
      const main = here.find(straight)
      const spread = (ws: Way[], from: number, step: number) => ws.forEach((w, i) => (w[end] = c + Math.max(-half, Math.min(half, from + i * step))))
      if (main) {
        main[end] = c
        const rest = here.filter((w) => w !== main)
        const L = rest.filter((w) => other(w) < c).sort((a, b) => other(b) - other(a))
        const R = rest.filter((w) => other(w) >= c).sort((a, b) => other(a) - other(b))
        const step = Math.min(PORT, half / Math.max(1, L.length, R.length))
        spread(L, -step, -step)
        spread(R, step, step)
      } else {
        const all = [...here].sort((a, b) => other(a) - other(b))
        const step = Math.min(PORT * 1.4, (2 * half) / Math.max(1, all.length - 1))
        spread(all, (-step * (all.length - 1)) / 2, step)
      }
    }
  }
  return { ways: list, rows }
}

/** The runs of every gap; gap g lies above row g. */
function gaps(list: Way[], n: number): { segs: Seg[]; of: [Way, 'out' | 'in' | 'only'][] }[] {
  const out = Array.from({ length: n + 1 }, () => ({ segs: [] as Seg[], of: [] as [Way, 'out' | 'in' | 'only'][] }))
  const add = (g: number, s: Seg, w: Way, k: 'out' | 'in' | 'only') => {
    if (Math.abs(s.x0 - s.x1) < 0.5) return
    out[g].segs.push(s)
    out[g].of.push([w, k])
  }
  for (const w of list) {
    if (w.lane === null) add(w.rb, { x0: w.out, x1: w.in, up0: true, up1: false }, w, 'only')
    else {
      const back = w.rb <= w.ra
      add(w.ra + 1, { x0: w.out, x1: w.lane, up0: true, up1: back }, w, 'out')
      add(w.rb, { x0: w.lane, x1: w.in, up0: !back, up1: false }, w, 'in')
    }
  }
  return out
}

/** The room each gap needs (g = 0 is above the first row, the last one below the last row). */
export function flowGaps(rects: Record<string, Rect>, edges: FlowEdge[]): number[] {
  const { ways: list, rows } = ways(rects, edges)
  return gaps(list, rows.n).map(({ segs }, g) => {
    const t = segs.length ? Math.max(...tracks(segs)) + 1 : 0
    const outer = g === 0 || g === rows.n
    return outer ? (t ? 18 + TRACK * t : 0) : FLOW_GAP + TRACK * Math.max(0, t - 1)
  })
}

/**
 * The places of a run's blocks, those that only come later too. The layout
 * leaves them here, so an arrow goes round a block before it has appeared and
 * keeps its way when it does.
 */
const places = new WeakMap<Structure, Record<string, Rect>>()
export const keepPlaces = (s: Structure, rects: Record<string, Rect>) => void places.set(s, rects)
export function allPlaces(s: Structure, now: Record<string, Rect>): Record<string, Rect> {
  const all = places.get(s)
  const [first] = Object.keys(now)
  if (!all || !first || !all[first]) return now
  const [dx, dy] = [now[first].x - all[first].x, now[first].y - all[first].y]
  // While blocks move, or on a stage of another width, only what is there counts.
  if (Object.entries(now).some(([id, r]) => !all[id] || Math.abs(r.x - all[id].x - dx) > 0.5 || Math.abs(r.y - all[id].y - dy) > 0.5)) return now
  return Object.fromEntries(Object.entries(all).map(([id, r]) => [id, { x: r.x + dx, y: r.y + dy, w: r.w, h: r.h }]))
}

const seen = new Map<string, Map<string, Path>>()

/** The path of every arrow, by link id. The same rectangles give the same paths, so a run at rest works them out once. */
export function flowPaths(rects: Record<string, Rect>, edges: FlowEdge[]): Map<string, Path> {
  const key = JSON.stringify([edges, Object.entries(rects).map(([id, r]) => [id, r.x, r.y, r.w, r.h].map((v) => (typeof v === 'number' ? Math.round(v * 10) : v)))])
  const hit = seen.get(key)
  if (hit) return hit
  const { ways: list, rows } = ways(rects, edges)
  const y = new Map<string, number>()
  gaps(list, rows.n).forEach(({ segs, of }, g) => {
    const at = tracks(segs)
    const n = Math.max(0, ...at) + 1
    const y0 = g ? rows.bottom[g - 1] : rows.top[0] - (18 + TRACK * n)
    const y1 = g < rows.n ? rows.top[g] : rows.bottom[rows.n - 1] + 18 + TRACK * n
    // More room below the last track than above the first: the head needs it.
    const [a, b] = g === rows.n ? [y0 + 14, y1 - 4] : [y0 + (g ? 14 : 4), y1 - 18]
    of.forEach(([w, k], i) => y.set(`${w.e[2]} ${k}`, n > 1 ? a + ((b - a) * at[i]) / (n - 1) : g === 0 || g === rows.n ? (a + b) / 2 : a + (b - a) * 0.5))
  })
  const out = new Map<string, Path>()
  for (const w of list) {
    const p0: Pt = [w.out, rects[w.e[0]].y + rects[w.e[0]].h]
    const p1: Pt = [w.in, rects[w.e[1]].y - 1.5]
    const pts: Pt[] = [p0]
    const run = (k: string, x0: number, x1: number) => {
      const at = y.get(`${w.e[2]} ${k}`)
      if (at !== undefined) pts.push([x0, at], [x1, at])
    }
    if (w.lane === null) run('only', w.out, w.in)
    else {
      run('out', w.out, w.lane)
      run('in', w.lane, w.in)
    }
    pts.push(p1)
    out.set(w.e[2], orthoPath(pts))
  }
  if (seen.size > 60) seen.clear()
  seen.set(key, out)
  return out
}
