/*
  Durations and choices drawn from the run's seeded generator, in whole
  microseconds. The exponential uses the engine's own ln (engines/core/math.ts),
  never Math.log or Math.exp, so every browser draws the same numbers.
*/
import { ln, pow } from '../../core/math.ts'
import type { Rng } from '../../core/seed.ts'

/** a duration: fixed, exponential with a mean, or uniform between two bounds (all in microseconds) */
export type Dist = { const: number } | { exp: number } | { uniform: [number, number] }

export function draw(d: Dist, r: Rng): number {
  if ('const' in d) return Math.max(0, Math.round(d.const))
  if ('exp' in d) {
    // inverse transform: −mean · ln(1 − U), U in [0, 1)
    const u = r.float()
    return Math.round(-d.exp * ln(1 - u))
  }
  const [a, b] = d.uniform
  return r.int(Math.round(a), Math.round(b))
}

export const mean = (d: Dist): number => ('const' in d ? d.const : 'exp' in d ? d.exp : (d.uniform[0] + d.uniform[1]) / 2)

/** true with probability p (exactly: U < p) */
export const chance = (p: number, r: Rng): boolean => p > 0 && r.float() < p

/** a key from 0..n−1: uniform, or Zipf with exponent s (inverse of the cumulative weights, computed once) */
export function keyPicker(n: number, s: number | undefined, r: Rng): () => number {
  if (!s) return () => r.int(0, n - 1)
  const cum: number[] = []
  let total = 0
  for (let k = 1; k <= n; k++) {
    // weight 1 / k^s, with the engine's deterministic pow
    total += 1 / pow(k, s)
    cum.push(total)
  }
  return () => {
    const u = r.float() * total
    let lo = 0
    let hi = n - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (cum[mid] > u) hi = mid
      else lo = mid + 1
    }
    return lo
  }
}

/** the p-th percentile (0–100) of sorted values, nearest-rank method */
export function percentile(sorted: number[], p: number): number {
  if (!sorted.length) return 0
  const rank = Math.ceil((p / 100) * sorted.length)
  return sorted[Math.min(sorted.length, Math.max(1, rank)) - 1]
}
