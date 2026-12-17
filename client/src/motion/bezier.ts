/*
  Nexora Motion: cubic-bezier easing without a dependency (docs/redesign/03
  §G5). The same curve as CSS `cubic-bezier(x1, y1, x2, y2)`: solve x(s) = t
  for s with Newton's method, falling back to bisection, then return y(s).
  Method as in WebKit's UnitBezier (BSD licence), written fresh here.
*/

export type Ease = (t: number) => number

export function bezier(x1: number, y1: number, x2: number, y2: number): Ease {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  const x = (s: number) => ((ax * s + bx) * s + cx) * s
  const y = (s: number) => ((ay * s + by) * s + cy) * s
  const dx = (s: number) => (3 * ax * s + 2 * bx) * s + cx
  const solve = (t: number) => {
    let s = t
    for (let i = 0; i < 8; i++) {
      const e = x(s) - t
      if (Math.abs(e) < 1e-6) return s
      const d = dx(s)
      if (Math.abs(d) < 1e-6) break
      s -= e / d
    }
    let lo = 0
    let hi = 1
    s = t
    for (let i = 0; i < 40 && hi - lo > 1e-7; i++) {
      if (x(s) < t) lo = s
      else hi = s
      s = (lo + hi) / 2
    }
    return s
  }
  return (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : y(solve(t)))
}

/** Carbon's expressive standard curve: pointer slides, swaps, structure changes. */
export const easeExpressive = bezier(0.4, 0.14, 0.3, 1)
/** Carbon's entrance curve: a block appears, a value cross-fades in. */
export const easeEnter = bezier(0, 0, 0.3, 1)
/** Carbon's exit curve: a block leaves. */
export const easeExit = bezier(0.4, 0.14, 1, 1)
