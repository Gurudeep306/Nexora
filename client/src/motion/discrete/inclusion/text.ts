/* Nexora Motion, discrete, chapters 9 and 10: small numbers and small words. The Python twin is _checks/dm/_lib09.py. */
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b
export const choose = (n: number, r: number): number => {
  if (r < 0 || r > n) return 0
  let x = 1
  for (let i = 1; i <= r; i++) x = (x * (n - r + i)) / i
  return Math.round(x)
}
export const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1))
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
export const range = (n: number, from = 0) => Array.from({ length: n }, (_, i) => i + from)
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
/** "2, 3 and 5" */
export const list = (xs: (string | number)[], word = 'and') => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${word} ${xs.at(-1)}`)
export const minus = (n: number) => String(n).replace('-', '−')
/** " + 5" or " − 5", for the middle of a sum. */
export const signed = (n: number) => (n < 0 ? ` − ${-n}` : ` + ${n}`)
export const sup = (t: number | string) => String(t).replace(/[-−0-9nk]/g, (c) => ({ '-': '⁻', '−': '⁻', n: 'ⁿ', k: 'ᵏ' })[c] ?? '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])
export const sub = (t: number | string) => String(t).replace(/[0-9]/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)])

/** A fraction in lowest terms. */
export type Frac = [top: number, bottom: number]
export const frac = (p: number, q = 1): Frac => {
  const g = gcd(p, q) || 1
  return q < 0 ? [-p / g, -q / g] : [p / g, q / g]
}
export const add = ([a, b]: Frac, [c, d]: Frac): Frac => frac(a * d + b * c, b * d)
export const times = ([a, b]: Frac, [c, d]: Frac): Frac => frac(a * c, b * d)
export const over = (a: Frac, [c, d]: Frac): Frac => times(a, [d, c])
export const neg = ([a, b]: Frac): Frac => [-a, b]
export const fracText = ([p, q]: Frac) => minus(p) + (q === 1 ? '' : `/${q}`)

/** Whole numbers a reader typed, each from `min` to `max`. */
export function whole(text: string, min: number, max: number): number[] {
  const parts = text.split(/[\s,;]+/).filter(Boolean)
  return parts.map((p) => {
    const n = Number(p.replace('−', '-'))
    if (!Number.isInteger(n)) throw new Error(`“${p}” is not a whole number.`)
    if (n < min || n > max) throw new Error(`Use numbers from ${min} to ${max}; ${n} is outside.`)
    return n
  })
}
/** "500: 3 5 7": a bound and the numbers it is about. */
export function boundAnd(text: string, most: number, count: number, high = 99): [number, number[]] {
  const [a, b, c] = text.split(':')
  if (b === undefined || c !== undefined) throw new Error('Write a bound, a colon and the divisors, such as 30: 2 3 5.')
  const [n, ...more] = whole(a, 1, most)
  const ds = whole(b, 2, high)
  if (n === undefined || more.length) throw new Error('Write one number before the colon.')
  if (!ds.length || ds.length > count || new Set(ds).size < ds.length) throw new Error(`Write one to ${count} different divisors after the colon.`)
  return [n, ds]
}
export const primesOf = (n: number): number[] => {
  const out: number[] = []
  for (let p = 2, x = n; x > 1; p++) if (x % p === 0) for (out.push(p); x % p === 0; ) x /= p
  return out
}
export const phi = (n: number) => primesOf(n).reduce((x, p) => (x / p) * (p - 1), n)
