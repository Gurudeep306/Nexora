/* Four drives that work as one: where each byte lies, what is left when drives die, and how it is worked out again. */
export type Level = '0' | '10' | '4' | '5' | '6'
export const DRIVES = 4
export const ROWS = 4
/** data: byte `i`. copy: the same byte once more. p: XOR of the row. q: the second sum of RAID 6. */
export interface Cell { row: number; drive: number; kind: 'data' | 'copy' | 'p' | 'q'; i: number }
export function layout(level: Level): Cell[] {
  let i = 0
  return Array.from({ length: ROWS }, (_, row) => {
    const p = level === '4' ? 3 : level === '5' || level === '6' ? 3 - row : -1
    const q = level === '6' ? (p + 1) % DRIVES : -1
    return Array.from({ length: DRIVES }, (_, drive): Cell => {
      if (level === '10') return drive % 2 ? { row, drive, kind: 'copy', i: i - 1 } : { row, drive, kind: 'data', i: i++ }
      return drive === p ? { row, drive, kind: 'p', i: row } : drive === q ? { row, drive, kind: 'q', i: row } : { row, drive, kind: 'data', i: i++ }
    })
  }).flat()
}
/** A byte times 2, over and over, as RAID 6 counts: x^8 + x^4 + x^3 + x^2 + 1. */
const twice = (a: number, n: number): number => (n ? twice(a & 128 ? ((a << 1) ^ 0x11d) & 255 : a << 1, n - 1) : a)
export const fill = (cells: Cell[], data: number[]): number[] =>
  cells.map((c) => {
    if (c.kind === 'data' || c.kind === 'copy') return data[c.i]
    const row = cells.filter((x) => x.row === c.row && x.kind === 'data')
    return row.reduce((a, x, k) => a ^ (c.kind === 'q' ? twice(data[x.i], k) : data[x.i]), 0)
  })
/** What can be known of every cell without the dead drives; null: lost. */
export function known(cells: Cell[], bytes: number[], dead: number[]): (number | null)[] {
  const out = cells.map((c, k) => (dead.includes(c.drive) ? null : bytes[k]))
  const copy = cells.some((c) => c.kind === 'copy')
  const at = (row: number) => cells.map((c, k) => ({ c, k })).filter((x) => x.c.row === row)
  for (let row = 0; row < ROWS; row++) {
    const all = at(row)
    const miss = all.filter((x) => out[x.k] === null)
    if (!miss.length) continue
    if (copy) { for (const m of miss) out[m.k] = all.map((x) => (x.k !== m.k && x.c.i === m.c.i ? out[x.k] : null)).find((v) => v !== null) ?? null; continue }
    const [p, q] = [all.find((x) => x.c.kind === 'p'), all.find((x) => x.c.kind === 'q')]
    if (!p || miss.length > (q ? 2 : 1)) continue
    // The bytes that fit to everything that is left; one solution, tried and not solved.
    const data = all.filter((x) => x.c.kind === 'data')
    const open = data.filter((x) => out[x.k] === null)
    const fits = (v: number[]) => {
      const full = data.map((x) => out[x.k] ?? v[open.indexOf(x)])
      const [a, b] = [full.reduce((s, y) => s ^ y, 0), full.reduce((s, y, k) => s ^ twice(y, k), 0)]
      return (out[p.k] === null || out[p.k] === a) && (!q || out[q.k] === null || out[q.k] === b) ? { a, b } : null
    }
    for (let n = 0; n < 256 ** open.length; n++) {
      const v = [n & 255, n >> 8]
      const sum = fits(v)
      if (!sum) continue
      open.forEach((x, k) => { out[x.k] = v[k] })
      out[p.k] = sum.a
      if (q) out[q.k] = sum.b
      break
    }
  }
  return out
}
/** The trips for one small write: read the old bytes, write the new ones. */
export const trips = (level: Level) => ({ '0': [0, 1], '10': [0, 2], '4': [2, 2], '5': [2, 2], '6': [3, 3] })[level]
