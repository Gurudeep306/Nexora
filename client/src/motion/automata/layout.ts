/*
  Nexora Motion, automata: where everything goes. Authors give each state a
  grid place and nothing else. This file spaces the grid to the width (turning
  a long row on its side for a phone), then chooses every arrow's bend, every
  loop's side and every label's spot, by trying a fixed set of shapes and
  keeping the one that touches the least: no arrow through a state, as few
  crossings as possible, every label on clear ground.

  Deterministic and pure, so the tests measure the same picture the reader sees.
*/
import { arcsOf, type Machine } from './machine.ts'

export type Pt = [number, number]

export interface PlacedState {
  id: string
  x: number
  y: number
}
export interface PlacedEdge {
  /** "from>to" */
  id: string
  from: string
  to: string
  loop: boolean
  /** Quadratic (3 points) or, for a loop, cubic (4 points). */
  ctrl: Pt[]
  /** Points along the curve from start to end. */
  pts: Pt[]
  label: Pt
  /** Half the label's width at its fullest. */
  half: number
}
export interface MachineLayout {
  w: number
  h: number
  r: number
  states: PlacedState[]
  edges: PlacedEdge[]
  start: [Pt, Pt]
  /** The grid was turned on its side to fit. */
  turned: boolean
}

export const LABEL_SIZE = 13
const CHAR = 7.9
const LEAD = 34
const N = 16

const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]]
const len = (a: Pt) => Math.hypot(a[0], a[1])
const unit = (a: Pt): Pt => {
  const l = len(a) || 1
  return [a[0] / l, a[1] / l]
}
const along = (a: Pt, d: Pt, k: number): Pt => [a[0] + d[0] * k, a[1] + d[1] * k]

/** A point on a quadratic or cubic curve. */
export function curveAt(c: Pt[], t: number): Pt {
  let p = c
  while (p.length > 1) p = p.slice(1).map((q, i) => [p[i][0] + (q[0] - p[i][0]) * t, p[i][1] + (q[1] - p[i][1]) * t] as Pt)
  return p[0]
}
const sample = (c: Pt[]) => Array.from({ length: N + 1 }, (_, i) => curveAt(c, i / N))
export const curvePath = (c: Pt[]) => {
  const p = c.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`)
  return c.length === 3 ? `M${p[0]} Q${p[1]} ${p[2]}` : `M${p[0]} C${p[1]} ${p[2]} ${p[3]}`
}

/** Loop directions in degrees, 0 = right, −90 = up; and what each costs to choose. */
const LOOPS: [number, number][] = [[-90, 0], [90, 5], [0, 9], [180, 9], [-45, 13], [-135, 13], [45, 14], [135, 14]]
const BENDS = [0, 16, -16, 28, -28, 42, -42, 58, -58, 78, -78, 102, -102, 130, -130]

const cross = (a: Pt, b: Pt, c: Pt) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
const hit = (a: Pt, b: Pt, c: Pt, d: Pt) => cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0

function crossings(a: Pt[], b: Pt[]) {
  let n = 0
  for (let i = 0; i < N; i += 2) for (let j = 0; j < N; j += 2) if (hit(a[i], a[i + 2], b[j], b[j + 2])) n++
  return n
}

interface Shape {
  ctrl: Pt[]
  pts: Pt[]
  own: number
  side: number
}

function solve(m: Machine, at: Record<string, Pt>, r: number, start: [Pt, Pt]): PlacedEdge[] {
  const groups = new Map<string, { from: string; to: string; syms: string[] }>()
  for (const a of arcsOf(m)) {
    const id = `${a.from}>${a.to}`
    const g = groups.get(id) ?? { from: a.from, to: a.to, syms: [] }
    g.syms.push(a.sym)
    groups.set(id, g)
  }
  const ids = [...groups.keys()]
  const all = Object.values(at)
  const mid: Pt = [all.reduce((s, p) => s + p[0], 0) / all.length, all.reduce((s, p) => s + p[1], 0) / all.length]
  const flat = Math.max(...all.map((p) => p[1])) - Math.min(...all.map((p) => p[1])) < 8
  const startPts: Pt[] = [0, 0.25, 0.5, 0.75].map((t) => [start[0][0] + (start[1][0] - start[0][0]) * t, start[0][1] + (start[1][1] - start[0][1]) * t])

  const shapes = ids.map((id): Shape[] => {
    const { from, to } = groups.get(id)!
    const a = at[from]
    const b = at[to]
    if (from === to) {
      const out = Math.atan2(a[1] - mid[1], a[0] - mid[0])
      const off = len(sub(a, mid))
      return LOOPS.map(([deg, cost]) => {
        const th = (deg * Math.PI) / 180
        const p = (d: number, k: number): Pt => [a[0] + Math.cos(th + d) * k, a[1] + Math.sin(th + d) * k]
        const ctrl = [p(-0.42, r), p(-0.5, r * 2.75), p(0.5, r * 2.75), p(0.42, r + 1.5)]
        return { ctrl, pts: sample(ctrl), own: cost + (flat || off < 20 ? 0 : 14 * (1 - Math.cos(th - out))), side: 1 }
      })
    }
    const twoWay = groups.has(`${to}>${from}`)
    const d = unit(sub(b, a))
    const nrm: Pt = [d[1], -d[0]]
    return BENDS.map((k) => {
      const c = along([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], nrm, 2 * k)
      const ctrl = [along(a, unit(sub(c, a)), r), c, along(b, unit(sub(c, b)), r + 1.5)]
      return { ctrl, pts: sample(ctrl), own: Math.abs(k) * 0.3 + (twoWay && k === 0 ? 400 : 0) + (twoWay && k < 0 ? 6 : 0), side: k < 0 ? -1 : 1 }
    })
  })

  // What a shape costs by itself: running over a state or the start arrow.
  shapes.forEach((ss, i) => {
    const { from, to } = groups.get(ids[i])!
    for (const s of ss)
      for (const p of s.pts) {
        for (const [q, c] of Object.entries(at)) if (q !== from && q !== to && len(sub(p, c)) < r + 9) s.own += 90
        if (len(sub(p, at[from])) < r - 1 || len(sub(p, at[to])) < r - 1) s.own += 60
        for (const c of startPts) if (len(sub(p, c)) < 9) s.own += 60
      }
  })
  const near = (x: Shape, y: Shape) => {
    let n = 0
    for (let i = 3; i <= N - 3; i++) for (let j = 3; j <= N - 3; j++) if (Math.abs(x.pts[i][0] - y.pts[j][0]) < 9 && Math.abs(x.pts[i][1] - y.pts[j][1]) < 9) n++
    return n
  }
  const memo = new Map<number, number>()
  const pair = (i: number, a: number, j: number, b: number) => {
    const key = i < j ? ((i * 64 + a) * 64 + j) * 64 + b : ((j * 64 + b) * 64 + i) * 64 + a
    let v = memo.get(key)
    if (v === undefined) {
      const x = shapes[i][a]
      const y = shapes[j][b]
      v = crossings(x.pts, y.pts) * 34 + near(x, y) * 5
      memo.set(key, v)
    }
    return v
  }
  const pick = ids.map((_, i) => shapes[i].reduce((best, s, k) => (s.own < shapes[i][best].own ? k : best), 0))
  for (let round = 0; round < 5; round++) {
    let moved = false
    for (let i = 0; i < ids.length; i++) {
      let best = pick[i]
      let low = Infinity
      for (let k = 0; k < shapes[i].length; k++) {
        let c = shapes[i][k].own
        for (let j = 0; j < ids.length && c < low; j++) if (j !== i) c += pair(i, k, j, pick[j])
        if (c < low - 1e-6) {
          low = c
          best = k
        }
      }
      if (best !== pick[i]) {
        pick[i] = best
        moved = true
      }
    }
    if (!moved) break
  }

  // Labels: beside the curve, on the emptiest stretch.
  const halves = ids.map((id) => (groups.get(id)!.syms.join(', ').length * CHAR) / 2)
  const spotsOf = (i: number, k: number) => {
    const s = shapes[i][k]
    const { from, to } = groups.get(ids[i])!
    const half = halves[i]
    const out: { p: Pt; c: number }[] = []
    if (from === to) {
      const top = curveAt(s.ctrl, 0.5)
      const d = unit(sub(top, at[from]))
      out.push({ p: along(top, d, 9 + Math.abs(d[0]) * (half - 2)), c: 0 })
      for (const sgn of [-1, 1]) out.push({ p: along(top, [-d[1] * sgn, d[0] * sgn], 13 + Math.abs(d[1]) * half), c: 8 })
      return out
    }
    for (const t of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82]) {
      const p = curveAt(s.ctrl, t)
      const d = unit(sub(curveAt(s.ctrl, t + 0.02), curveAt(s.ctrl, t - 0.02)))
      for (const side of [s.side, -s.side]) {
        const nrm: Pt = [d[1] * side, -d[0] * side]
        out.push({ p: along(p, nrm, 10.5 + Math.abs(nrm[0]) * (half - 3)), c: Math.abs(t - 0.5) * 30 + (side === s.side ? 0 : 5) })
      }
    }
    return out
  }
  const box = (p: Pt, half: number, q: Pt, pad: number) => Math.abs(p[0] - q[0]) < half + pad && Math.abs(p[1] - q[1]) < 5.5 + pad
  const fine = shapes.map((ss) => ss.map((s) => Array.from({ length: 2 * N + 1 }, (_, i) => curveAt(s.ctrl, i / (2 * N)))))
  const spotMemo = new Map<number, { p: Pt; c: number }[]>()
  /** The label spots of a shape, each charged for the states and the start arrow under it. */
  const charged = (i: number, k: number) => {
    let v = spotMemo.get(i * 64 + k)
    if (!v) {
      v = spotsOf(i, k).map(({ p, c }) => {
        let cost = c
        for (const q of all) if (Math.hypot(Math.max(0, Math.abs(p[0] - q[0]) - halves[i]), Math.max(0, Math.abs(p[1] - q[1]) - 6)) < r + 3) cost += 200
        for (const q of startPts) if (box(p, halves[i], q, 2)) cost += 60
        return { p, c: cost }
      })
      spotMemo.set(i * 64 + k, v)
    }
    return v
  }
  /** Places every label for a choice of shapes; the cost and the edge each poor label is in trouble with. */
  const place = (chosen: number[]) => {
    const spots = ids.map((_, i) => charged(i, chosen[i]))
    const fixed = spots.map((ss, i) => ss.map(({ p, c }) => ids.reduce((n, _, j) => n + (fine[j][chosen[j]].some((q) => box(p, halves[i], q, 1.5)) ? 60 : 0), c)))
    const where = fixed.map((f) => f.indexOf(Math.min(...f)))
    const costOf = (i: number, k: number) => {
      let c = fixed[i][k]
      for (let j = 0; j < ids.length; j++)
        if (j !== i) {
          const p = spots[i][k].p
          const q = spots[j][where[j]].p
          if (Math.abs(p[0] - q[0]) < halves[i] + halves[j] + 4 && Math.abs(p[1] - q[1]) < 15) c += 160
        }
      return c
    }
    for (let round = 0; round < 3; round++) for (let i = 0; i < ids.length; i++) where[i] = spots[i].reduce((best, _, k) => (costOf(i, k) < costOf(i, best) ? k : best), where[i])
    const each = ids.map((_, i) => costOf(i, where[i]))
    return { at: where.map((k, i) => spots[i][k].p), each, sum: each.reduce((x, y) => x + y, 0) }
  }
  const shapeCost = (chosen: number[]) => chosen.reduce((n, a, i) => n + shapes[i][a].own + chosen.slice(i + 1).reduce((x, b, j) => x + pair(i, a, i + 1 + j, b), 0), 0)
  let labels = place(pick)
  let total = shapeCost(pick) + labels.sum
  // A label with no clear ground: bend its arrow, or one near it, another way.
  for (let round = 0; round < 6 && labels.each.some((c) => c >= 60); round++) {
    let best: { i: number; k: number; total: number } | null = null
    for (let i = 0; i < ids.length; i++)
      for (let k = 0; k < shapes[i].length; k++) {
        if (k === pick[i] || shapes[i][k].own > 120) continue
        const next = pick.slice()
        next[i] = k
        const sc = shapeCost(next)
        if (sc >= (best?.total ?? total)) continue
        const c = sc + place(next).sum
        if (c < (best?.total ?? total) - 1e-6) best = { i, k, total: c }
      }
    if (!best) break
    pick[best.i] = best.k
    total = best.total
    labels = place(pick)
  }
  return ids.map((id, i) => {
    const g = groups.get(id)!
    const s = shapes[i][pick[i]]
    return { id, from: g.from, to: g.to, loop: g.from === g.to, ctrl: s.ctrl, pts: s.pts, label: labels.at[i], half: halves[i] }
  })
}

export function layoutMachine(m: Machine, width: number): MachineLayout {
  const phone = width < 480
  const side = phone ? 18 : 30
  const spanOf = (k: 0 | 1) => Math.max(...m.states.map((s) => s.at[k])) - Math.min(...m.states.map((s) => s.at[k]))
  const lo: Pt = [Math.min(...m.states.map((s) => s.at[0])), Math.min(...m.states.map((s) => s.at[1]))]
  // Room between two states for the widest label on an arrow; a long row uses smaller circles first.
  const syms = new Map<string, number>()
  for (const a of arcsOf(m)) if (a.from !== a.to) syms.set(`${a.from}>${a.to}`, (syms.get(`${a.from}>${a.to}`) ?? -2) + a.sym.length + 2)
  const room = Math.max(30, Math.max(0, ...syms.values()) * CHAR + 8)
  const r = phone ? 21 : (width - 48 - LEAD - 2 * side) / (spanOf(0) || 1) < 48 + room ? 20 : 24
  const least = 2 * r + room
  const fit = (span: number) => (span ? (width - 2 * r - LEAD - 2 * side) / span : Infinity)
  const turned = fit(spanOf(0)) < least && spanOf(1) < spanOf(0)
  const span = spanOf(turned ? 1 : 0)
  const u = Math.max(least, Math.min(phone ? 104 : 124, fit(span)))
  const at: Record<string, Pt> = {}
  for (const s of m.states) {
    const p: Pt = [(s.at[0] - lo[0]) * u, (s.at[1] - lo[1]) * u]
    at[s.id] = turned ? [p[1], p[0]] : p
  }
  const s0 = at[m.start]
  // The start arrow comes from before the state; from behind it when a neighbour stands before it and none behind.
  const ax = turned ? 1 : 0
  const beside = (way: 1 | -1) => m.states.some((s) => s.id !== m.start && Math.abs(at[s.id][1 - ax] - s0[1 - ax]) < r && (at[s.id][ax] - s0[ax]) * way > 0)
  const way = beside(-1) && !beside(1) ? 1 : -1
  const lead = (d: number): Pt => (turned ? [s0[0], s0[1] + way * d] : [s0[0] + way * d, s0[1]])
  const from: [Pt, Pt] = [lead(r + LEAD - 4), lead(r + 2)]
  const edges = solve(m, at, r, from)

  // Trim the canvas to what is drawn.
  const xs: number[] = [from[0][0]]
  const ys: number[] = [from[0][1]]
  for (const p of Object.values(at)) {
    xs.push(p[0] - r, p[0] + r)
    ys.push(p[1] - r, p[1] + r)
  }
  for (const e of edges) {
    for (const p of e.pts) {
      xs.push(p[0])
      ys.push(p[1])
    }
    xs.push(e.label[0] - e.half, e.label[0] + e.half)
    ys.push(e.label[1] - 8, e.label[1] + 8)
  }
  const pad = 6
  const dx = pad - Math.min(...xs)
  const dy = pad - Math.min(...ys)
  const mv = (p: Pt): Pt => [p[0] + dx, p[1] + dy]
  return {
    w: Math.ceil(Math.max(...xs) + dx + pad),
    h: Math.ceil(Math.max(...ys) + dy + pad),
    r,
    turned,
    start: [mv(from[0]), mv(from[1])],
    states: m.states.map((s) => ({ id: s.id, x: mv(at[s.id])[0], y: mv(at[s.id])[1] })),
    edges: edges.map((e) => ({ ...e, ctrl: e.ctrl.map(mv), pts: e.pts.map(mv), label: mv(e.label) })),
  }
}

/** What a reader would see go wrong ([] for a clean picture). */
export function layoutProblems(l: MachineLayout, width: number): string[] {
  const out: string[] = []
  if (l.w > width * (LABEL_SIZE / 11)) out.push(`${l.w} wide in ${width}: the text would shrink below 11 px`)
  for (let i = 0; i < l.states.length; i++)
    for (let j = i + 1; j < l.states.length; j++) if (Math.hypot(l.states[i].x - l.states[j].x, l.states[i].y - l.states[j].y) < 2 * l.r + 12) out.push(`${l.states[i].id} and ${l.states[j].id} are too close`)
  for (const e of l.edges) {
    for (const s of l.states) {
      if (s.id !== e.from && s.id !== e.to && e.pts.some((p) => Math.hypot(p[0] - s.x, p[1] - s.y) < l.r + 3)) out.push(`the arrow ${e.id} runs over ${s.id}`)
      if (Math.hypot(Math.max(0, Math.abs(e.label[0] - s.x) - e.half), Math.max(0, Math.abs(e.label[1] - s.y) - 5)) < l.r) out.push(`the label of ${e.id} is on ${s.id}`)
    }
    for (const o of l.edges) {
      if (o.id > e.id && Math.abs(e.label[0] - o.label[0]) < e.half + o.half && Math.abs(e.label[1] - o.label[1]) < 12) out.push(`the labels of ${e.id} and ${o.id} overlap`)
      if (o.pts.slice(1).some((p, i) => [0, 0.5].some((t) => Math.abs(p[0] + (o.pts[i][0] - p[0]) * t - e.label[0]) < e.half - 1 && Math.abs(p[1] + (o.pts[i][1] - p[1]) * t - e.label[1]) < 4.5))) out.push(`the label of ${e.id} is on the arrow ${o.id}`)
    }
  }
  return out
}
