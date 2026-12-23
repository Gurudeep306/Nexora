/*
  Nexora Motion, discrete: the numbers and the lists of the counting chapter.
  Every formula a figure shows stands beside a list made here; the Python twin
  is content/gate-notes/_checks/dm/_lib08.py, and tests/discrete-counting.test.js
  compares the two.
*/
export const range = (n: number, from = 0) => Array.from({ length: n }, (_, i) => i + from)
export const product = (v: number[]) => v.reduce((a, b) => a * b, 1)
export const sum = (v: number[]) => v.reduce((a, b) => a + b, 0)
export const fact = (n: number) => product(range(n, 1))
/** n · (n − 1) · … with r factors. */
export const falling = (n: number, r: number) => product(range(r).map((i) => Math.max(0, n - i)))
export const choose = (n: number, k: number): number => (k < 0 || k > n ? 0 : range(k, 1).reduce((x, i) => (x * (n - k + i)) / i, 1))
export const catalan = (n: number) => choose(2 * n, n) / (n + 1)

/** Every way to take one from each list, the last place changing fastest. */
export const every = <T>(lists: T[][]): T[][] => lists.reduce<T[][]>((all, l) => all.flatMap((a) => l.map((x) => [...a, x])), [[]])
/** Every ordered choice of r of them. */
export const picks = <T>(from: T[], r = from.length): T[][] => (r === 0 ? [[]] : from.flatMap((x, i) => picks([...from.slice(0, i), ...from.slice(i + 1)], r - 1).map((p) => [x, ...p])))
/** Every choice of r of them, in their own order. */
export const subsets = <T>(from: T[], r: number): T[][] => (r === 0 ? [[]] : from.flatMap((x, i) => subsets(from.slice(i + 1), r - 1).map((p) => [x, ...p])))
/** Every way to share n alike balls among k boxes with names. */
export const shares = (n: number, k: number): number[][] => (k === 1 ? [[n]] : range(n + 1).flatMap((x) => shares(n - x, k - 1).map((s) => [x, ...s])))
/** Every way to write n as at most k positive parts that never grow. */
export const partitions = (n: number, k: number, most = n): number[][] =>
  n === 0 ? [[]] : k === 0 ? [] : range(Math.min(n, most), 1).reverse().flatMap((x) => partitions(n - x, k - 1, x).map((p) => [x, ...p]))
/** Every way to put named things into k groups without names, none empty. */
export const groupings = (names: string[], k: number): string[][] => {
  if (!names.length) return k === 0 ? [[]] : []
  if (k < 1) return []
  const last = names[names.length - 1]
  const rest = names.slice(0, -1)
  return [...groupings(rest, k - 1).map((g) => [...g, last]), ...groupings(rest, k).flatMap((g) => g.map((_, i) => g.map((x, j) => (i === j ? x + last : x))))]
}
export const stirling = (n: number, k: number): number => (n === 0 ? Number(k === 0) : k === 0 ? 0 : stirling(n - 1, k - 1) + k * stirling(n - 1, k))

/** 360 = [[2, 3], [3, 2], [5, 1]]. */
export function factorise(n: number): [prime: number, power: number][] {
  const out: [number, number][] = []
  for (let p = 2; n > 1; p++) {
    let e = 0
    for (; n % p === 0; n /= p) e++
    if (e) out.push([p, e])
  }
  return out
}
/** The power of the prime p in n!, one term for each power of p. */
export const layers = (n: number, p: number): number[] => (n < p ? [] : [Math.floor(n / p), ...layers(Math.floor(n / p), p)])

const UP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
export const sup = (n: number) => [...String(n)].map((c) => UP[+c]).join('')
const SUB = '₀₁₂₃₄₅₆₇₈₉'
export const sub = (n: number) => [...String(n)].map((c) => SUB[+c]).join('')
export const times = (v: (number | string)[]) => v.join(' × ')
/** 1,234,567 the way GATE papers print it is plain; long numbers get thin gaps. */
export const big = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ')
export const many = (n: number, one: string, more = `${one}s`) => `${big(n)} ${n === 1 ? one : more}`
