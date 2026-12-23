/* Small input helpers shared by the Company rounds chapter's animations. */

/** Parses a whole number input, clamped to [lo, hi]. */
export function clampInt(v: unknown, lo: number, hi: number, name: string) {
  const n = Number(v)
  if (!Number.isFinite(n)) throw new Error(`${name} must be a number`)
  return Math.max(lo, Math.min(hi, Math.trunc(n)))
}

/** Checks an array input's length and values. */
export function checkArray(a: unknown, name: string, minLen: number, maxLen: number, lo = -99, hi = 99) {
  const arr = (a as number[]) ?? []
  if (arr.length < minLen) throw new Error(`${name} needs at least ${minLen} value${minLen > 1 ? 's' : ''}`)
  if (arr.length > maxLen) throw new Error(`${name} can have at most ${maxLen} values here`)
  if (arr.some((x) => !Number.isInteger(x))) throw new Error(`${name} must be whole numbers`)
  if (arr.some((x) => x < lo || x > hi)) throw new Error(`${name} values must be between ${lo} and ${hi}`)
  return arr
}
