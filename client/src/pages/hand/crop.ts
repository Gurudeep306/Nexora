/*
  Snap's crop and straighten (docs/redesign/05-social-live-ai.md §27): the
  student drags four corners onto the page in a photo, and the page is
  drawn flat as a rectangle. This is the perspective maths only: a
  homography (a 3×3 projective map) found from the four corner pairs by
  solving the standard 8×8 linear system, its inverse for sampling, the
  output size, and corner order. No canvas here; tests/snap-crop.test.js.
*/

export type Pt = { x: number; y: number }
/** Top-left, top-right, bottom-right, bottom-left. */
export type Quad = [Pt, Pt, Pt, Pt]
/** Row-major 3×3, with the last entry 1. */
export type Homography = [number, number, number, number, number, number, number, number, number]

/** Solves A x = b (n×n) by Gaussian elimination with partial pivoting; null if singular. */
function solve(A: number[][], b: number[]): number[] | null {
  const n = b.length
  const M = A.map((row, i) => [...row, b[i]])
  for (let c = 0; c < n; c++) {
    let p = c
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r
    if (Math.abs(M[p][c]) < 1e-12) return null
    ;[M[c], M[p]] = [M[p], M[c]]
    for (let r = 0; r < n; r++) {
      if (r === c) continue
      const f = M[r][c] / M[c][c]
      if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]
    }
  }
  return M.map((row, i) => row[n] / row[i])
}

/** The homography that sends each `from[i]` to `to[i]`; null for a degenerate quad. */
export function homography(from: Quad, to: Quad): Homography | null {
  const A: number[][] = []
  const b: number[] = []
  for (let i = 0; i < 4; i++) {
    const { x, y } = from[i]
    const { x: u, y: v } = to[i]
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y])
    b.push(u)
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y])
    b.push(v)
  }
  const h = solve(A, b)
  if (!h || !h.every(Number.isFinite)) return null
  return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1]
}

/** Where `H` sends a point. */
export function apply(H: Homography, p: Pt): Pt {
  const w = H[6] * p.x + H[7] * p.y + H[8]
  return { x: (H[0] * p.x + H[1] * p.y + H[2]) / w, y: (H[3] * p.x + H[4] * p.y + H[5]) / w }
}

/** The inverse map (normalised so the last entry is 1); null if not invertible. */
export function invert(H: Homography): Homography | null {
  const [a, b, c, d, e, f, g, h, i] = H
  const A = e * i - f * h
  const B = -(d * i - f * g)
  const C = d * h - e * g
  const det = a * A + b * B + c * C
  if (Math.abs(det) < 1e-12) return null
  const inv = [A, -(b * i - c * h), b * f - c * e, B, a * i - c * g, -(a * f - c * d), C, -(a * h - b * g), a * e - b * d].map((x) => x / det)
  const k = inv[8]
  if (Math.abs(k) < 1e-12) return null
  return inv.map((x) => x / k) as Homography
}

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)

/**
 * The flat page's size: the longer of each pair of opposite edges, so
 * nothing is squeezed, scaled down to fit `max` pixels on the long side.
 */
export function flatSize(q: Quad, max = 2400): { w: number; h: number } {
  const w = Math.max(dist(q[0], q[1]), dist(q[3], q[2]))
  const h = Math.max(dist(q[0], q[3]), dist(q[1], q[2]))
  const k = Math.min(1, max / Math.max(w, h, 1))
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) }
}

/**
 * Four tapped points in any order → top-left, top-right, bottom-right,
 * bottom-left (by angle around their centre, starting from the top-left).
 */
export function orderCorners(pts: readonly Pt[]): Quad {
  if (pts.length !== 4) throw new Error('A page has four corners.')
  const cx = pts.reduce((s, p) => s + p.x, 0) / 4
  const cy = pts.reduce((s, p) => s + p.y, 0) / 4
  // Clockwise on screen (y grows downward) from the left.
  const byAngle = [...pts].sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx))
  // Start at the point with the smallest x + y (top-left).
  let start = 0
  for (let i = 1; i < 4; i++) if (byAngle[i].x + byAngle[i].y < byAngle[start].x + byAngle[start].y) start = i
  return [0, 1, 2, 3].map((k) => byAngle[(start + k) % 4]) as Quad
}

/** Is the quad a real page outline: convex, not crossed, and not too small? */
export function isUsable(q: Quad, minSide = 40): boolean {
  let sign = 0
  for (let i = 0; i < 4; i++) {
    const a = q[i]
    const b = q[(i + 1) % 4]
    const c = q[(i + 2) % 4]
    const z = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x)
    if (Math.abs(z) < 1e-9) return false
    const s = Math.sign(z)
    if (sign && s !== sign) return false
    sign = s
  }
  return [0, 1, 2, 3].every((i) => dist(q[i], q[(i + 1) % 4]) >= minSide)
}

/** The corners a crop starts with: the photo inset by `inset` of its size. */
export function startQuad(w: number, h: number, inset = 0.06): Quad {
  const dx = w * inset
  const dy = h * inset
  return [
    { x: dx, y: dy },
    { x: w - dx, y: dy },
    { x: w - dx, y: h - dy },
    { x: dx, y: h - dy },
  ]
}

/**
 * The map from the flat page (w × h) back into the photo, for sampling:
 * a pixel (x, y) of the flat page takes its colour from `apply(map, {x, y})`.
 */
export function sampler(q: Quad, size = flatSize(q)): Homography | null {
  const rect: Quad = [
    { x: 0, y: 0 },
    { x: size.w, y: 0 },
    { x: size.w, y: size.h },
    { x: 0, y: size.h },
  ]
  return homography(rect, q)
}
