/* Functions from 0 … m − 1 to 0 … n − 1: f[x] is where x goes. */
export const clash = (f: number[]): [number, number] | null => { for (let b = 1; b < f.length; b++) { const a = f.indexOf(f[b]); if (a < b) return [a, b] } return null }
export const missed = (f: number[], n: number) => Array.from({ length: n }, (_, y) => y).filter((y) => !f.includes(y))
export const oneToOne = (f: number[]) => !clash(f)
export const onto = (f: number[], n: number) => !missed(f, n).length
export const after = (f: number[], g: number[]) => f.map((y) => g[y])
export const image = (f: number[], e: number[]) => [...new Set(e.map((x) => f[x]))].sort((a, b) => a - b)
export const back = (f: number[], y: number[]) => f.flatMap((v, x) => (y.includes(v) ? [x] : []))
export type Kind = 'all' | 'one' | 'onto' | 'up' | 'both'
export const fits = (f: number[], n: number, kind: Kind) => kind === 'all' || (kind === 'one' ? oneToOne(f) : kind === 'onto' ? onto(f, n) : kind === 'up' ? f.every((y, x) => !x || f[x - 1] < y) : oneToOne(f) && onto(f, n))
/** All functions of a kind, in the order of an odometer. For small m and n. */
export function list(m: number, n: number, kind: Kind): number[][] {
  let all: number[][] = [[]]
  for (let i = 0; i < m; i++) all = all.flatMap((f) => Array.from({ length: n }, (_, y) => [...f, y]).filter((g) => kind === 'all' || kind === 'onto' || fits(g, n, kind === 'both' ? 'one' : kind)))
  return all.filter((f) => fits(f, n, kind))
}
export const choose = (n: number, k: number) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return k > n ? 0 : Math.round(r) }
export function amount(m: number, n: number, kind: Kind): { count: number; how: string } {
  const falling = Array.from({ length: m }, (_, i) => n - i)
  if (kind === 'all') return { count: n ** m, how: `${Array(m).fill(n).join(' × ')}` }
  if (kind === 'one') return { count: m > n ? 0 : falling.reduce((a, b) => a * b, 1), how: falling.map((x) => Math.max(x, 0)).join(' × ') }
  if (kind === 'both') return m !== n ? { count: 0, how: 'the sizes differ' } : { count: falling.reduce((a, b) => a * b, 1), how: falling.join(' × ') }
  if (kind === 'up') return { count: choose(n, m), how: `choose ${m} of ${n}` }
  const terms = Array.from({ length: n }, (_, i) => choose(n, i) * (n - i) ** m)
  return { count: terms.reduce((a, t, i) => a + (i % 2 ? -t : t), 0), how: terms.map((t, i) => (i ? (i % 2 ? ' − ' : ' + ') : '') + t).join('') }
}
