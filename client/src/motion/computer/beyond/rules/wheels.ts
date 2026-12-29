/*
  Computer Organisation, beyond: number wheels that carry by themselves (13-01). Under each wheel sits a finger. While
  the wheel goes from 9 to 0 the finger pushes a star of six teeth over exactly one tooth, and a pinion on the star's
  axle turns the next wheel one place. No drawing here; the model is scripts/coa/parts/works.py.
*/

/** Between two wheels, from the axle of a wheel to the tip of its finger, and from the axle of a star to its tips. */
export const [GAP, REACH, STAR] = [5.2, 1.75, 1.08]
const RAD = Math.PI / 180

/** How far the star has gone over its tooth (0 to 1) when the wheel is `s` of the way from 9 to 0. */
export function pushed(s: number): number {
  if (s <= 0 || s >= 1) return Math.min(1, Math.max(0, s))
  const a = (-18 + 36 * s) * RAD
  return Math.min(1, Math.max(0, Math.atan2(REACH * Math.sin(a), GAP / 2 - REACH * Math.cos(a)) / RAD / 60 + 0.5))
}

/** Where the wheels stand, in places from 0, ones first: wheel k is `s` of the way to its next place, and carries what it has to. */
export function stand(total: number, k = 0, s = 0, wheels = 3): number[] {
  const at = Array.from({ length: wheels }, (_, i) => Math.floor(total / 10 ** i))
  for (let i = k, go = s; i < wheels && go > 0; i++) {
    const nine = at[i] % 10 === 9
    at[i] += go
    go = nine ? pushed(go) : 0
  }
  return at
}
