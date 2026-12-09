/*
  Seeded helpers for engine cores (CONTRACTS.md C1, RISKS.md R38): a random
  generator, a simulated clock and ids, all deterministic, so the same seed
  gives the same run in Node, Chromium, Firefox and WebKit.

  The generator is xoshiro128** 1.1 (Blackman and Vigna, public domain,
  https://prng.di.unimi.it/xoshiro128starstar.c), seeded through SplitMix32
  so any 32-bit seed (even 0) gives a full, non-zero state. It uses only
  32-bit integer operations (Math.imul, shifts, xor), which every engine
  computes exactly.
*/

/** A deterministic random source. */
export interface Rng {
  /** the next 32-bit unsigned integer */
  u32(): number
  /** a float in [0, 1) with 32 bits of randomness: u32() / 2^32, exact in every engine */
  float(): number
  /** an integer in [min, max], both inclusive, without modulo bias */
  int(min: number, max: number): number
  /** one item of a non-empty list */
  pick<T>(items: readonly T[]): T
  /** a copy of the generator's state, for tests and replays */
  state(): [number, number, number, number]
}

const rotl = (x: number, k: number): number => ((x << k) | (x >>> (32 - k))) >>> 0

/** SplitMix32: spreads one 32-bit seed into well-mixed words (the usual seeding for xoshiro). */
function splitmix32(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s + 0x9e3779b9) >>> 0
    let z = s
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0
    return (z ^ (z >>> 16)) >>> 0
  }
}

/** A xoshiro128** generator from a 32-bit seed. */
export function rng(seed: number): Rng {
  if (!Number.isInteger(seed)) throw new TypeError(`seed must be an integer, got ${seed}`)
  const mix = splitmix32(seed)
  return rngFromState([mix(), mix(), mix(), mix()])
}

/** A generator from a raw 128-bit state (four 32-bit words; not all zero). For tests against the reference sequence and for resuming. */
export function rngFromState(state: readonly [number, number, number, number]): Rng {
  let [s0, s1, s2, s3] = state.map((w) => w >>> 0)
  if ((s0 | s1 | s2 | s3) === 0) s0 = 1 // never the all-zero state

  const u32 = (): number => {
    const result = Math.imul(rotl(Math.imul(s1, 5) >>> 0, 7), 9) >>> 0
    const t = (s1 << 9) >>> 0
    s2 = (s2 ^ s0) >>> 0
    s3 = (s3 ^ s1) >>> 0
    s1 = (s1 ^ s2) >>> 0
    s0 = (s0 ^ s3) >>> 0
    s2 = (s2 ^ t) >>> 0
    s3 = rotl(s3, 11)
    return result
  }

  const int = (min: number, max: number): number => {
    if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) throw new RangeError(`int(${min}, ${max}): need integers with min ≤ max`)
    const span = max - min + 1
    if (span > 0x100000000) throw new RangeError('int(): the range is wider than 2^32')
    if (span === 0x100000000) return min + u32()
    // Rejection sampling: drop the top values that would bias the modulo.
    const limit = 0x100000000 - (0x100000000 % span)
    let x = u32()
    while (x >= limit) x = u32()
    return min + (x % span)
  }

  return {
    u32,
    float: () => u32() / 0x100000000,
    int,
    pick: <T>(items: readonly T[]): T => {
      if (items.length === 0) throw new RangeError('pick(): empty list')
      return items[int(0, items.length - 1)]
    },
    state: () => [s0, s1, s2, s3],
  }
}

/** Simulated time: an integer number of microseconds (CONTRACTS.md C1). */
export interface Clock {
  now(): number
  /** moves time forward by a whole number of microseconds */
  advance(us: number): number
  /** sets time to a later instant */
  to(us: number): number
}

export function clock(start = 0): Clock {
  if (!Number.isSafeInteger(start) || start < 0) throw new RangeError(`clock start must be a non-negative integer, got ${start}`)
  let t = start
  return {
    now: () => t,
    advance(us: number) {
      if (!Number.isSafeInteger(us) || us < 0) throw new RangeError(`advance(${us}): microseconds are non-negative integers`)
      t += us
      return t
    },
    to(us: number) {
      if (!Number.isSafeInteger(us) || us < t) throw new RangeError(`to(${us}): time never goes back (now ${t})`)
      t = us
      return t
    },
  }
}

/** Ids in order: 'order-1', 'order-2', …, or '1', '2', … without a prefix (as the Store contract numbers records). */
export function ids(prefix = ''): () => string {
  let n = 0
  return () => {
    n += 1
    return prefix ? `${prefix}-${n}` : String(n)
  }
}

/** A random-looking token from the generator (for idempotency keys, session ids and the like): lowercase hex. */
export function token(r: Rng, bytes = 16): string {
  let out = ''
  for (let i = 0; i < bytes; i += 4) {
    const w = r.u32()
    out += w.toString(16).padStart(8, '0')
  }
  return out.slice(0, bytes * 2)
}
