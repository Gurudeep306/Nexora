/* Tables as rows: which pair of rows breaks a dependency, cutting a table into columns and joining the pieces, multivalued dependencies. */
import type { Value } from '../picture.ts'
import type { Fd } from './fd.ts'

export interface Rows { cols: string[]; rows: Value[][] }
const pick = (t: Rows, r: Value[], cols: string[]) => cols.map((c) => r[t.cols.indexOf(c)])
const word = (v: Value[]) => JSON.stringify(v)

/** The first two rows that agree on the left side and differ on the right one. */
export function broken(t: Rows, f: Fd): [number, number] | undefined {
  for (let i = 0; i < t.rows.length; i++) for (let k = i + 1; k < t.rows.length; k++) {
    const [a, b] = [t.rows[i], t.rows[k]]
    if (word(pick(t, a, f.left)) === word(pick(t, b, f.left)) && word(pick(t, a, f.right)) !== word(pick(t, b, f.right))) return [i, k]
  }
  return undefined
}
/** The rows with the same left side, as lists of row numbers, in the order of the table. */
export function groups(t: Rows, cols: string[]): number[][] {
  const out = new Map<string, number[]>()
  t.rows.forEach((r, i) => { const w = word(pick(t, r, cols)); out.set(w, [...(out.get(w) ?? []), i]) })
  return [...out.values()]
}
/** The columns of a part, every row once; `of` names the rows of the table that it stands for. */
export function cut(t: Rows, cols: string[]): Rows & { of: number[][] } {
  const g = groups(t, cols)
  return { cols, rows: g.map((of) => pick(t, t.rows[of[0]], cols)), of: g }
}
/** The natural join; `of` names the two rows that met. */
export function join(a: Rows, b: Rows): Rows & { of: [number, number][] } {
  const common = a.cols.filter((c) => b.cols.includes(c))
  const more = b.cols.filter((c) => !a.cols.includes(c))
  const rows: Value[][] = []
  const of: [number, number][] = []
  a.rows.forEach((r, i) => b.rows.forEach((s, k) => {
    if (word(pick(a, r, common)) !== word(pick(b, s, common))) return
    rows.push([...r, ...pick(b, s, more)])
    of.push([i, k])
  }))
  return { cols: [...a.cols, ...more], rows, of }
}
export const holds = (t: Rows, r: Rows, i: number) => t.rows.some((x) => word(x) === word(pick(r, r.rows[i], t.cols)))
/** Cells that another row and a dependency already tell: their value is a copy. */
export function copies(t: Rows, fs: Fd[]): [row: number, col: string, by: number, told: number][] {
  const out: [number, string, number, number][] = []
  t.rows.forEach((r, i) => fs.forEach((f, n) => {
    const twin = t.rows.findIndex((o, k) => k < i && word(pick(t, o, f.left)) === word(pick(t, r, f.left)))
    if (twin >= 0) for (const c of f.right) if (!f.left.includes(c) && !out.some(([x, y]) => x === i && y === c)) out.push([i, c, n, twin])
  }))
  return out
}
/** Two rows that agree in X, and the row with their halves swapped that X →→ Y asks for: is it there? */
export function swaps(t: Rows, x: string[], y: string[]): { a: number; b: number; row: Value[]; at: number }[] {
  const out: { a: number; b: number; row: Value[]; at: number }[] = []
  t.rows.forEach((a, i) => t.rows.forEach((b, k) => {
    if (i === k || word(pick(t, a, x)) !== word(pick(t, b, x))) return
    const row = t.cols.map((c, n) => (y.includes(c) || x.includes(c) ? a[n] : b[n]))
    if (word(row) === word(a) || word(row) === word(b)) return
    out.push({ a: i, b: k, row, at: t.rows.findIndex((r) => word(r) === word(row)) })
  }))
  return out
}
