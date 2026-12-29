/*
  Query processing without any drawing: how many rows an operator gives, and how many blocks an algorithm reads and writes.
  Checked against _checks/dbms/_lib_cost.py, which counts by running the loops (tests/database-processing.test.js).

  Words of the course: n rows, b blocks, V distinct values, M frames of memory. One frame is always kept for the output.
*/
const up = (a: number, b: number) => Math.ceil(a / b - 1e-9)

/* ------------------------------------------------ estimates */

/** A range of whole numbers, both ends included, and a comparison with one of them: the share of values that pass. */
export interface Range { min: number; max: number; op: string; v: number }
export const values = (r: Pick<Range, 'min' | 'max'>) => r.max - r.min + 1
export function passes(op: string, x: number, v: number): boolean {
  switch (op) {
    case '=': return x === v
    case '≠': return x !== v
    case '<': return x < v
    case '≤': return x <= v
    case '>': return x > v
    case '≥': return x >= v
  }
  throw new Error(`There is no comparison “${op}”.`)
}
/** How many of the values pass. */
export function kept(r: Range): number {
  let n = 0
  for (let x = r.min; x <= r.max; x++) if (passes(r.op, x, r.v)) n++
  return n
}
export const share = (r: Range) => kept(r) / values(r)
export const both = (p: number, q: number) => p * q
export const either = (p: number, q: number) => p + q - p * q

/** Rows of a join on one column, when the smaller set of values lies inside the larger one. */
export const joinRows = (nr: number, ns: number, vr: number, vs: number) => (nr * ns) / Math.max(vr, vs)

/* ------------------------------------------------ sorting */

/** Runs after each pass: the first number is what pass 0 leaves, the last is 1. */
export function runs(b: number, m: number): number[] {
  if (m < 3) throw new Error('Merging needs at least 3 frames: two for input, one for output.')
  const out = [up(b, m)]
  while (out[out.length - 1] > 1) out.push(up(out[out.length - 1], m - 1))
  return out
}
export const sortPasses = (b: number, m: number) => runs(b, m).length
/** Reads and writes, the sorted file written to the disk too. */
export const sortCost = (b: number, m: number) => 2 * b * sortPasses(b, m)

/** The records of a file, sorted: the runs after each pass. */
export function sortRuns(blocks: number[][], m: number): number[][][] {
  const flat = (bs: number[][]) => bs.flat().toSorted((a, b) => a - b)
  const group = <T>(xs: T[], n: number) => Array.from({ length: up(xs.length, n) }, (_, i) => xs.slice(i * n, (i + 1) * n))
  const out = [group(blocks, m).map(flat)]
  while (out[out.length - 1].length > 1) out.push(group(out[out.length - 1], m - 1).map(flat))
  return out
}

/* ------------------------------------------------ joins */

/** Rows, blocks. */
export interface Size { n: number; b: number }
/** Every row of the outer table reads the whole inner one. */
export const tupleLoop = (outer: Size, inner: Size) => outer.b + outer.n * inner.b
/** M − 2 blocks of the outer table at a time; with M = 3 it is one. */
export const blockLoop = (outer: Size, inner: Size, m = 3) => outer.b + up(outer.b, m - 2) * inner.b
/** `probe`: blocks read for one row of the outer table: down the index, and the rows it finds. */
export const indexLoop = (outer: Size, probe: number) => outer.b + outer.n * probe
/** Both files are sorted onto the disk first, unless they are sorted already. */
export const mergeJoin = (r: Size, s: Size, m: number, sorted: [boolean, boolean] = [false, false]) => (sorted[0] ? 0 : sortCost(r.b, m)) + (sorted[1] ? 0 : sortCost(s.b, m)) + r.b + s.b
/** How often both tables are split until each part of the smaller one fits into M − 2 frames. */
export function splits(b: number, m: number): number {
  let n = 0
  for (let part = b; part > m - 2; part = up(part, m - 1)) n++
  return n
}
/** The smaller table is the one that is built. */
export const hashJoin = (r: Size, s: Size, m: number) => (2 * splits(Math.min(r.b, s.b), m) + 1) * (r.b + s.b)

export interface Way { name: string; cost: number }
/** Every way to join on equality with M frames, the cheapest first. `probe` when the inner table has an index. */
export function ways(r: Size, s: Size, m: number, probe?: { outer: 'r' | 's'; cost: number }): Way[] {
  const out: Way[] = [
    { name: 'block nested loop', cost: Math.min(blockLoop(r, s, m), blockLoop(s, r, m)) },
    { name: 'sort-merge', cost: mergeJoin(r, s, m) },
    { name: 'hash', cost: hashJoin(r, s, m) },
  ]
  if (probe) out.push({ name: 'index nested loop', cost: indexLoop(probe.outer === 'r' ? r : s, probe.cost) })
  return out.toSorted((a, b) => a.cost - b.cost)
}

/* ------------------------------------------------ join orders */

/** Tables with their rows, and for each pair that has a condition the share of row pairs that pass. */
export interface JoinGraph { rows: Record<string, number>; share: Record<string, number> }
const pair = (a: string, b: string) => [a, b].toSorted().join('')
/** Rows of the join of a set of tables: it does not depend on the order. */
export function rowsOf(set: string[], g: JoinGraph): number {
  let n = set.reduce((x, t) => x * g.rows[t], 1)
  set.forEach((a, i) => set.slice(i + 1).forEach((b) => { n *= g.share[pair(a, b)] ?? 1 }))
  return Math.round(n * 1e6) / 1e6
}
export interface Order { tree: string; middle: number }
/** The best tree for every set of tables, smallest sets first: cost is the number of rows in the middle results. */
export function bestOrders(g: JoinGraph): { set: string[]; rows: number; best: Order; tried: Order[] }[] {
  const names = Object.keys(g.rows)
  const table = new Map<string, { set: string[]; rows: number; best: Order; tried: Order[] }>()
  const k = (s: string[]) => s.join('')
  const masks = Array.from({ length: 2 ** names.length - 1 }, (_, i) => names.filter((_n, j) => (i + 1) & (1 << j))).toSorted((a, b) => a.length - b.length)
  for (const set of masks) {
    const rows = rowsOf(set, g)
    if (set.length === 1) {
      table.set(k(set), { set, rows, best: { tree: set[0], middle: 0 }, tried: [] })
      continue
    }
    const tried: Order[] = []
    // Each way to cut the set in two; the part with the first table is the left one.
    for (let i = 1; i < 2 ** set.length - 1; i += 2) {
      const left = set.filter((_n, j) => i & (1 << j))
      const right = set.filter((n) => !left.includes(n))
      const [a, b] = [table.get(k(left))!, table.get(k(right))!]
      const mid = (x: typeof a) => x.best.middle + (x.set.length > 1 ? x.rows : 0)
      const word = (x: typeof a) => (x.set.length > 1 ? `(${x.best.tree})` : x.best.tree)
      tried.push({ tree: a.set.length >= b.set.length ? `${word(a)} ⋈ ${word(b)}` : `${word(b)} ⋈ ${word(a)}`, middle: mid(a) + mid(b) })
    }
    tried.sort((a, b) => a.middle - b.middle)
    table.set(k(set), { set, rows, best: tried[0], tried })
  }
  return [...table.values()]
}
/** Trees that join n tables, left and right counted apart: (2(n−1))! / (n−1)!. */
export const treesOf = (n: number) => { let x = 1; for (let i = n; i <= 2 * (n - 1); i++) x *= i; return x }
export const leftDeep = (n: number) => { let x = 1; for (let i = 2; i <= n; i++) x *= i; return x }

/* ------------------------------------------------ one query, all its choices */

/** σ (r) ⋈ s: the condition is on r and keeps one row of `values`. */
export interface Choice { values: number; push: boolean; outer: 'r' | 's'; way: 'loop' | 'index'; m: number }
export interface Bill { first: number; again: number; total: number; /** Rows and blocks of r that go into the join. */ kept: Size; joined: number }
/**
 * Blocks read by one plan. `first`: the outer table, read once. `again`: everything that is read for the inner one.
 * Rows that pass the condition stay in memory, packed into as few blocks as they need. A condition on the inner table of a
 * loop saves no reads: the table runs past in full.
 */
export function bill(r: Size, s: Size, probe: { r: number; s: number }, c: Choice): Bill {
  const kept = c.push ? { n: up(r.n, c.values), b: up(r.b, c.values) } : r
  const joined = c.push ? up(s.n, c.values) : s.n
  const [first, again] = c.outer === 'r'
    ? [r.b, c.way === 'index' ? kept.n * probe.s : up(kept.b, c.m - 2) * s.b]
    : [s.b, c.way === 'index' ? s.n * probe.r : up(s.b, c.m - 2) * r.b]
  return { first, again, total: first + again, kept, joined }
}
