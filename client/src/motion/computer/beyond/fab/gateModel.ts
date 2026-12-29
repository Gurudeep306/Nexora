/*
  Three shapes of a transistor as surfaces: how long the gate is and how much of the front is cut away are free. The rules
  are in ../rules/fab.ts, the live picture in ../../live/works/Gate.ts. x across the gate, y up, z along the current (the
  source is in front).
*/
import type { Shape } from '../rules/fab.ts'

type V3 = [number, number, number]
type P2 = [x: number, y: number]
/** What a surface is made of. */
export const S = { ground: 0, channel: 1, glass: 2, skin: 3, metal: 4, spacer: 5, grown: 6 }

const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }

/** Corners with position, normal and stuff, three for each triangle. */
class Mesh {
  data: number[] = []
  tri(a: V3, na: V3, b: V3, nb: V3, c: V3, nc: V3, s: number) { this.data.push(...a, ...na, s, ...b, ...nb, s, ...c, ...nc, s) }
  quad(a: V3, na: V3, b: V3, nb: V3, c: V3, nc: V3, d: V3, nd: V3, s: number) { this.tri(a, na, b, nb, c, nc, s); this.tri(a, na, c, nc, d, nd, s) }
  /** A convex outline (against the clock) pulled from z0 to z1, its edges rounded by r. */
  rod(outline: P2[], z0: number, z1: number, s: number, r = 0.04) {
    const n = outline.length
    const ring: { p: P2; n: P2 }[] = []
    const ARC = 3
    for (let i = 0; i < n; i++) {
      const [p, q, t] = [outline[(i + n - 1) % n], outline[i], outline[(i + 1) % n]]
      const out = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] }
      const [u, v] = [out(p, q), out(q, t)]
      const mid: P2 = [q[0] - (r * (u[0] + v[0])) / (1 + u[0] * v[0] + u[1] * v[1]), q[1] - (r * (u[1] + v[1])) / (1 + u[0] * v[0] + u[1] * v[1])]
      for (let k = 0; k <= ARC; k++) {
        const w = unit([u[0] + ((v[0] - u[0]) * k) / ARC, u[1] + ((v[1] - u[1]) * k) / ARC, 0])
        ring.push({ p: [mid[0] + r * w[0], mid[1] + r * w[1]], n: [w[0], w[1]] })
      }
    }
    const c = Math.min(r, (z1 - z0) / 4)
    const inner = ring.map(({ p, n: m }): P2 => [p[0] - m[0] * c, p[1] - m[1] * c])
    const [cx, cy] = [outline.reduce((a, p) => a + p[0], 0) / n, outline.reduce((a, p) => a + p[1], 0) / n]
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length
      const [a, b] = [ring[i], ring[j]]
      const [na, nb]: V3[] = [[a.n[0], a.n[1], 0], [b.n[0], b.n[1], 0]]
      this.quad([a.p[0], a.p[1], z0 + c], na, [b.p[0], b.p[1], z0 + c], nb, [b.p[0], b.p[1], z1 - c], nb, [a.p[0], a.p[1], z1 - c], na, s)
      for (const [z, edge, up] of [[z0, z0 + c, -1], [z1, z1 - c, 1]]) {
        const f: V3 = [0, 0, up]
        this.quad([a.p[0], a.p[1], edge], na, [b.p[0], b.p[1], edge], nb, [...inner[j], z], f, [...inner[i], z], f, s)
        this.tri([cx, cy, z], f, [...inner[i], z], f, [...inner[j], z], f, s)
      }
    }
  }
  box(x: number, y: number, z0: number, z1: number, w: number, h: number, s: number, r = 0.03) {
    this.rod([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]], z0, z1, s, r)
  }
}

/** Half the length of the silicon, and how wide it is. */
export const [HALF, WIDE] = [3.1, 5]
/** Nanometres to units: a gate of 20 nm is 1.5 units long. */
const NM = 0.075
export const FINS = [-0.75, 0.75]
export const LAYERS = [0.62, 1.17, 1.72]

/** `front`: everything nearer to the reader than this is taken away; 0 is the middle of the gate, HALF leaves all. */
export function model(shape: Shape, length: number, front: number = HALF): Float32Array {
  const m = new Mesh()
  const g = (length * NM) / 2
  const face = Math.min(front, g)
  const side = 0.24
  /** Only what lies behind the cut. */
  const upTo = (list: [number, number][]) => list.filter(([a]) => a < front - 0.02).map(([a, b]): [number, number] => [a, Math.min(b, front - 0.001)])
  const pads = upTo([[-HALF + 0.25, -g - side], [g + side, HALF - 0.25]])
  const spacers = upTo([[-g - side, -g], [g, g + side]])
  const wide = 2.8
  m.box(0, -1, -HALF, front, WIDE, 1, S.ground, 0.03)
  for (const x of [-1, 1]) m.box((x * (WIDE + wide)) / 4, 0, -HALF, front, (WIDE - wide) / 2, 0.34, S.glass, 0.015)
  if (shape === 'flat') {
    m.box(0, 0, -HALF, front, wide, 0.34, S.channel, 0.01)
    m.box(0, 0.345, -g, face, WIDE, 0.09, S.skin, 0.01)
    m.box(0, 0.435, -g, face, WIDE, 1.75, S.metal, 0.05)
    for (const [a, b] of spacers) m.box(0, 0.345, a, b, WIDE, 1.72, S.spacer, 0.04)
    for (const [a, b] of pads) m.box(0, 0.3, a, b, wide - 0.25, 0.5, S.grown, 0.12)
  } else if (shape === 'fin') {
    m.box(0, 0, -HALF, front - 0.004, wide, 0.32, S.glass, 0.01)
    for (const x of FINS) {
      const fin = (d: number, up: number): P2[] => [[x - 0.23 - d, up], [x + 0.23 + d, up], [x + 0.17 + d, 1.75 + d], [x - 0.17 - d, 1.75 + d]]
      m.rod(fin(0, 0), -HALF, front, S.channel, 0.06)
      m.rod(fin(0.09, 0.32), -g - 0.02, face - 0.003, S.skin, 0.08)
      for (const [a, b] of pads) m.rod([[x, 0.36], [x + 0.68, 1.12], [x, 1.98], [x - 0.68, 1.12]], a, b, S.grown, 0.07)
    }
    m.box(0, 0.33, -g, face - 0.006, WIDE, 1.95, S.metal, 0.05)
    for (const [a, b] of spacers) m.box(0, 0.33, a, b, WIDE, 1.84, S.spacer, 0.04)
  } else {
    m.box(0, 0, -HALF, front - 0.004, wide, 0.32, S.glass, 0.01)
    for (const y of LAYERS) {
      m.box(0, y, -g - side, Math.min(front, g + side), 2, 0.2, S.channel, 0.07)
      m.box(0, y - 0.085, -g - 0.02, face - 0.003, 2.17, 0.37, S.skin, 0.12)
    }
    m.box(0, 0.33, -g, face - 0.006, WIDE, 1.95, S.metal, 0.05)
    for (const [a, b] of spacers) m.box(0, 0.33, a, b, WIDE, 1.84, S.spacer, 0.04)
    for (const [a, b] of pads) m.box(0, 0.33, a, b, 2.3, 1.75, S.grown, 0.2)
  }
  return new Float32Array(m.data)
}

/* ------------------------------------------------------------- the electrons */

/** Where an electron crosses the gate: `t` and `u` choose its place, `bad` one as far from the gate as it can be. */
export function lane(shape: Shape, t: number, u: number, bad: boolean): P2 {
  if (shape === 'flat') return [(t - 0.5) * 2.5, bad ? 0.03 + u * 0.09 : 0.27 + u * 0.05]
  if (shape === 'fin') {
    const x = FINS[t < 0.5 ? 0 : 1]
    if (bad) return [x + (u - 0.5) * 0.1, 0.4 + ((t * 2) % 1) * 0.5]
    return [x + (u < 0.5 ? -1 : 1) * 0.15, 0.45 + ((t * 2) % 1) * 1.2]
  }
  const y = LAYERS[Math.min(2, Math.floor(t * 3))]
  return [(u - 0.5) * 1.7, y + (bad ? 0.1 : 0.04 + ((t * 3) % 1) * 0.12)]
}
