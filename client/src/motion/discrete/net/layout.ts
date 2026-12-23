/*
  Nexora Motion, discrete: places the nets of a run. One scale and one frame
  hold for every step, so only what the author moves is seen to move. No React
  and no DOM: the notes build runs it in Node.
*/
import type { NetEdge, NetNode, NetPicture } from './picture.ts'

export type Pt = [number, number]
const R = 15
const DOT = 5
const GAP = 6
/** The scale it takes when there is room: one unit in px. */
const UNIT = 86
const TALL = 400
const wide = (s: string, size = 13) => [...s].length * size * 0.61

/** Half width, half height, and whether it is round. */
export function sizeOf(n: NetNode): { hw: number; hh: number; round: boolean } {
  const t = n.label ?? n.id
  if (t === '') return { hw: DOT, hh: DOT, round: true }
  if ([...t].length <= 2) return { hw: R, hh: R, round: true }
  return { hw: wide(t) / 2 + 8, hh: 13, round: false }
}

const seg = (p: Pt, a: Pt, b: Pt) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const l = dx * dx + dy * dy
  const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)
}

/** Bends given by the author, and by the count of edges between the same two dots. */
export function bendsOf(edges: NetEdge[]): Map<string, number> {
  const same = new Map<string, NetEdge[]>()
  for (const e of edges) {
    const k = [e.a, e.b].sort().join('\u0000')
    same.set(k, [...(same.get(k) ?? []), e])
  }
  const out = new Map<string, number>()
  for (const es of same.values())
    es.forEach((e, i) => {
      const own = es.length > 1 ? (i - (es.length - 1) / 2) * 0.3 : 0
      // The side is counted from the smaller name, so that two edges in opposite directions part.
      out.set(e.id, e.bend ?? (e.a <= e.b ? own : -own))
    })
  return out
}

export interface NetFrame {
  w: number
  h: number
  /** px per unit, and where unit (0, 0) stands. */
  scale: number
  x0: number
  y0: number
  /** The narrowest stage on which nothing touches. */
  need: number
  /** Where each dot's tag stands, as a direction. */
  tags: Map<string, Pt>
}

/** The one frame of a run at a stage width. */
export function frameNets(pics: NetPicture[], width: number): NetFrame {
  const all = pics.flatMap((p) => p.nodes)
  const [xs, ys] = [all.map((n) => n.at[0]), all.map((n) => n.at[1])]
  const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const extra = pics.some((p) => p.groups?.length) ? 12 : pics.some((p) => p.ring) ? 6 : 2
  const loops = pics.some((p) => p.edges.some((e) => e.a === e.b)) ? 22 : 0
  const tag = Math.max(0, ...all.map((n) => (n.tag ? wide(n.tag, 12) + 6 : 0)))
  const mx = Math.max(...all.map((n) => sizeOf(n).hw)) + extra + Math.max(tag, loops)
  const my = Math.max(...all.map((n) => sizeOf(n).hh)) + extra + Math.max(tag ? 20 : 0, loops)
  // The smallest scale at which no two dots touch and no edge runs over a dot that is not its end.
  let least = 0
  for (const p of pics) {
    const at = new Map(p.nodes.map((n) => [n.id, n.at]))
    p.nodes.forEach((a, i) => {
      const s = sizeOf(a)
      for (const b of p.nodes.slice(i + 1)) {
        const t = sizeOf(b)
        const [dx, dy] = [Math.abs(a.at[0] - b.at[0]), Math.abs(a.at[1] - b.at[1])]
        if (s.round && t.round) least = Math.max(least, (s.hw + t.hw + GAP) / Math.hypot(dx, dy))
        else least = Math.max(least, Math.min((s.hw + t.hw + GAP) / dx, (s.hh + t.hh + GAP) / dy))
      }
      for (const e of p.edges) if (!e.bend && e.a !== a.id && e.b !== a.id && e.a !== e.b && at.has(e.a) && at.has(e.b)) least = Math.max(least, (Math.min(s.hw, s.hh) + 2) / seg(a.at, at.get(e.a)!, at.get(e.b)!))
    })
  }
  const need = (x2 - x1) * least + 2 * mx
  const scale = Math.max(least, Math.min(UNIT, (width - 2 * mx) / (x2 - x1 || 1), TALL / (y2 - y1 || 1)))
  const w = Math.max((x2 - x1) * scale + 2 * mx, 40)
  // A tag stands where the fewest edges of the whole run leave its dot.
  const tags = new Map<string, Pt>()
  const mid: Pt = [(x1 + x2) / 2, (y1 + y2) / 2]
  for (const p of pics)
    for (const n of p.nodes) {
      if (!n.tag || tags.has(n.id)) continue
      const dirs: Pt[] = []
      for (const q of pics) {
        const at = new Map(q.nodes.map((m) => [m.id, m.at]))
        for (const e of q.edges) {
          const o = e.a === n.id ? e.b : e.b === n.id ? e.a : null
          const [u, v] = [at.get(n.id), o === null ? undefined : at.get(o)]
          if (u && v && o !== n.id) dirs.push([v[0] - u[0], v[1] - u[1]])
          // A loop stands outside its dot, away from the middle of the drawing; the tag goes elsewhere.
          if (u && o === n.id) dirs.push(Math.hypot(u[0] - mid[0], u[1] - mid[1]) ? [u[0] - mid[0], u[1] - mid[1]] : [0, -1])
        }
      }
      const out: Pt = [n.at[0] - mid[0], n.at[1] - mid[1]]
      const ang = (a: Pt, b: Pt) => Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1))))
      let best: [number, Pt] = [-Infinity, [0, -1]]
      for (let k = 0; k < 16; k++) {
        const d: Pt = [Math.cos((k * Math.PI) / 8), Math.sin((k * Math.PI) / 8)]
        const free = Math.min(Math.PI, ...dirs.map((x) => ang(d, x))) - 0.15 * (Math.hypot(...out) ? ang(d, out) : 0)
        if (free > best[0] + 1e-9) best = [free, d]
      }
      tags.set(n.id, best[1])
    }
  return { w: Math.ceil(w), h: Math.ceil((y2 - y1) * scale + 2 * my), scale, x0: mx - x1 * scale + (w - 2 * mx - (x2 - x1) * scale) / 2, y0: my - y1 * scale, need: Math.ceil(need), tags }
}

/** Where a line from the middle of a dot towards `to` leaves it, `off` px clear. */
export function leave(n: NetNode, at: Pt, to: Pt, off = 0): Pt {
  const { hw, hh, round } = sizeOf(n)
  const [dx, dy] = [to[0] - at[0], to[1] - at[1]]
  const l = Math.hypot(dx, dy) || 1
  const d = (round ? hw : Math.min(hw / (Math.abs(dx / l) || 1e-9), hh / (Math.abs(dy / l) || 1e-9))) + off
  return [at[0] + (dx / l) * d, at[1] + (dy / l) * d]
}

export interface DrawnEdge {
  d: string
  /** The arrowhead, for a directed edge. */
  tip?: string
  label: Pt
}
const f1 = (n: number) => n.toFixed(1)
export function drawEdge(e: NetEdge, a: NetNode, b: NetNode, pa: Pt, pb: Pt, bend: number, middle: Pt): DrawnEdge {
  const head = (tip: Pt, from: Pt) => {
    const l = Math.hypot(tip[0] - from[0], tip[1] - from[1]) || 1
    const [ux, uy] = [(tip[0] - from[0]) / l, (tip[1] - from[1]) / l]
    const [bx, by] = [tip[0] - ux * 9, tip[1] - uy * 9]
    return { d: `M${f1(tip[0])} ${f1(tip[1])}L${f1(bx - uy * 4)} ${f1(by + ux * 4)}L${f1(bx + uy * 4)} ${f1(by - ux * 4)}Z`, back: [bx, by] as Pt }
  }
  if (e.a === e.b) {
    // A loop stands on the side away from the middle of the drawing.
    const out: Pt = Math.hypot(pa[0] - middle[0], pa[1] - middle[1]) < 1 ? [0, -1] : [pa[0] - middle[0], pa[1] - middle[1]]
    const l = Math.hypot(...out)
    const [ux, uy] = [out[0] / l, out[1] / l]
    const { hw, hh } = sizeOf(a)
    const r = Math.min(hw, hh)
    const p = (t: number): Pt => [pa[0] + (ux * Math.cos(t) - uy * Math.sin(t)) * r, pa[1] + (ux * Math.sin(t) + uy * Math.cos(t)) * r]
    const [s, t] = [p(-0.6), p(0.6)]
    const c = (q: Pt): Pt => [q[0] + (q[0] - pa[0]) * 1.5 + ux * 6, q[1] + (q[1] - pa[1]) * 1.5 + uy * 6]
    const [c1, c2] = [c(s), c(t)]
    const h = e.directed ? head(t, c2) : null
    const end = h?.back ?? t
    return { d: `M${f1(s[0])} ${f1(s[1])}C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(end[0])} ${f1(end[1])}`, tip: h?.d, label: [pa[0] + ux * (r + 30), pa[1] + uy * (r + 30)] }
  }
  // The side of a bend is fixed by the two names, not by the direction.
  const [p, q] = e.a <= e.b ? [pa, pb] : [pb, pa]
  const n: Pt = [-(q[1] - p[1]), q[0] - p[0]]
  const side = e.a <= e.b ? bend : -bend
  const c: Pt = [(pa[0] + pb[0]) / 2 + n[0] * side * 2, (pa[1] + pb[1]) / 2 + n[1] * side * 2]
  const s = leave(a, pa, bend ? c : pb)
  const t = leave(b, pb, bend ? c : pa, e.directed ? 1 : 0)
  const h = e.directed ? head(t, bend ? c : s) : null
  const end = h?.back ?? t
  const k = e.labelAt ?? 0.5
  const mid = ([0, 1] as const).map((i) => (bend ? (1 - k) ** 2 * pa[i] + 2 * k * (1 - k) * c[i] + k * k * pb[i] : s[i] + (t[i] - s[i]) * k)) as Pt
  return { d: `M${f1(s[0])} ${f1(s[1])}${bend ? `Q${f1(c[0])} ${f1(c[1])} ` : 'L'}${f1(end[0])} ${f1(end[1])}`, tip: h?.d, label: mid }
}

/** The outline of a set of points (Andrew's chain); a group is this outline drawn with a wide round pen. */
export function hull(pts: Pt[]): Pt[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  if (p.length < 3) return p
  const half = (q: Pt[]) => {
    const out: Pt[] = []
    for (const z of q) {
      while (out.length > 1 && (out[out.length - 1][0] - out[out.length - 2][0]) * (z[1] - out[out.length - 2][1]) - (out[out.length - 1][1] - out[out.length - 2][1]) * (z[0] - out[out.length - 2][0]) <= 0) out.pop()
      out.push(z)
    }
    return out.slice(0, -1)
  }
  return [...half(p), ...half([...p].reverse())]
}

/** Pairs of straight edges that cross in a picture (none in a plane drawing). */
export function crossings(p: NetPicture): [string, string][] {
  const at = new Map(p.nodes.map((n) => [n.id, n.at]))
  const side = (a: Pt, b: Pt, c: Pt) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]))
  const es = p.edges.filter((e) => e.a !== e.b && !e.bend)
  return es.flatMap((e, i) =>
    es.slice(i + 1).flatMap((f): [string, string][] => {
      if ([f.a, f.b].some((v) => v === e.a || v === e.b)) return []
      const [a, b, c, d] = [e.a, e.b, f.a, f.b].map((v) => at.get(v)!)
      return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0 ? [[e.id, f.id]] : []
    }),
  )
}

/** Where everything of one picture stands: dots, tags and edges in px. */
export function placeNet(p: NetPicture, f: NetFrame, bends = bendsOf(p.edges), at?: Map<string, Pt>) {
  const px = new Map(p.nodes.map((n) => [n.id, at?.get(n.id) ?? toPx(f, n.at)]))
  const by = new Map(p.nodes.map((n) => [n.id, n]))
  const middle: Pt = [f.w / 2, f.h / 2]
  const edges = p.edges.map((e) => ({ e, ...drawEdge(e, by.get(e.a)!, by.get(e.b)!, px.get(e.a)!, px.get(e.b)!, bends.get(e.id) ?? 0, middle) }))
  const tags = new Map(
    p.nodes.flatMap((n): [string, Pt][] => {
      const d = f.tags.get(n.id)
      if (!n.tag || !d) return []
      const { hw, hh } = sizeOf(n)
      const [x, y] = px.get(n.id)!
      return [[n.id, [x + d[0] * (hw + 5 + wide(n.tag, 12) / 2), y + d[1] * (hh + 12)]]]
    }),
  )
  return { px, edges, tags }
}
export const toPx = (f: NetFrame, [x, y]: Pt): Pt => [f.x0 + x * f.scale, f.y0 + y * f.scale]

/** Words that touch another word or a dot at a stage width. */
export function wordProblems(pics: NetPicture[], width: number): string[] {
  const f = frameNets(pics, width)
  const out = new Set<string>()
  for (const p of pics) {
    const { px, edges, tags } = placeNet(p, f)
    const box = (t: string, [x, y]: Pt, size = 12) => ({ t, x: x - wide(t, size) / 2, y: y - 7, w: wide(t, size), h: 14 })
    const words = [...p.nodes.filter((n) => n.tag).map((n) => ({ ...box(n.tag!, tags.get(n.id)!), of: n.id })), ...edges.filter((x) => x.e.label).map((x) => ({ ...box(x.e.label!, x.label), of: '' }))]
    const dots = p.nodes.map((n) => {
      const { hw, hh } = sizeOf(n)
      const [x, y] = px.get(n.id)!
      return { t: n.label || n.id, x: x - hw * 0.9, y: y - hh * 0.9, w: hw * 1.8, h: hh * 1.8 }
    })
    const hit = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1
    words.forEach((a, i) => {
      for (const b of [...words.slice(i + 1), ...dots]) if (hit(a, b)) out.add(`the word “${a.t}” touches “${b.t}” on a ${width} px stage`)
      if (a.x < 0 || a.x + a.w > f.w || a.y < 0 || a.y + a.h > f.h) out.add(`the word “${a.t}” leaves the drawing on a ${width} px stage`)
    })
  }
  return [...out]
}

/** What is wrong with the nets of a run at any width ([] when nothing is). */
export function netProblems(pics: NetPicture[]): string[] {
  const out: string[] = []
  pics.forEach((p, i) => {
    const say = (m: string) => out.push(`step ${i + 1}: ${m}`)
    const ids = new Set(p.nodes.map((n) => n.id))
    if (!p.nodes.length) say('there is nothing to draw')
    if (ids.size !== p.nodes.length) say('two dots have the same id')
    if (new Set(p.edges.map((e) => e.id)).size !== p.edges.length) say('two edges have the same id')
    for (const v of [...p.edges.flatMap((e) => [e.a, e.b]), ...(p.groups ?? []).flatMap((g) => g.nodes), ...(p.faces ?? []).flatMap((f) => f.corners), ...(p.ring ? [p.ring] : [])]) if (!ids.has(v)) say(`“${v}” is not in the drawing`)
    const at = new Map(p.nodes.map((n) => [n.id, n.at]))
    for (const e of p.edges)
      for (const n of p.nodes) if (!e.bend && e.a !== e.b && n.id !== e.a && n.id !== e.b && at.has(e.a) && at.has(e.b) && seg(n.at, at.get(e.a)!, at.get(e.b)!) < 1e-6) say(`the edge ${e.a}–${e.b} runs through ${n.id}; move a dot or give the edge a bend`)
    p.nodes.forEach((n, k) => p.nodes.slice(k + 1).forEach((o) => Math.hypot(n.at[0] - o.at[0], n.at[1] - o.at[1]) < 1e-6 && say(`${n.id} and ${o.id} stand on the same place`)))
  })
  return [...new Set(out)]
}
