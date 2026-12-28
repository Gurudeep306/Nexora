/*
  Data on many machines and in other shapes, without any drawing. Checked against _checks/dbms/_lib_beyond.py
  (tests/database-processing.test.js).
*/

/* ------------------------------------------------ on which machine? */

/** Ranges by their upper ends: 100, 200 means up to 100, up to 200, and the rest. */
export const byRange = (key: number, ends: number[]) => { const i = ends.findIndex((e) => key <= e); return i < 0 ? ends.length : i }
export const byMod = (key: number, machines: number) => key % machines
export interface Spot { id: string; at: number }
/** The first machine at or after the key's position, clockwise. */
export function byRing(at: number, ring: Spot[]): string {
  const sorted = ring.toSorted((a, b) => a.at - b.at)
  return (sorted.find((m) => m.at >= at) ?? sorted[0]).id
}
/** How many keys live somewhere else afterwards. */
export const moved = (before: (string | number)[], after: (string | number)[]) => before.filter((m, i) => m !== after[i]).length

/* ------------------------------------------------ copies */

/** Do every read set and every write set share a copy? And how many copies may be down for each? */
export const quorum = (n: number, r: number, w: number) => ({ fresh: r + w > n, oneWriter: 2 * w > n, readsSurvive: n - r, writesSurvive: n - w })
/** The worst case: the write went to the first w copies, the read asks the last r. Their overlap. */
export const overlap = (n: number, r: number, w: number) => Array.from({ length: n }, (_, i) => i).filter((i) => i < w && i >= n - r)

/* ------------------------------------------------ two-phase commit */

export type Crash = 'none' | 'no' | 'before' | 'coordinator' | 'after'
/** The end of the transaction, and who has to wait. `votes` in the order of the machines. */
export function commit2(votes: boolean[], crash: Crash): { end: 'commit' | 'abort' | 'open'; blocked: number[] } {
  if (crash === 'before' || votes.includes(false)) return { end: 'abort', blocked: [] }
  // The coordinator is gone after the votes: whoever voted yes may not decide alone. Its log decides when it is back.
  if (crash === 'coordinator') return { end: 'open', blocked: votes.map((_, i) => i) }
  return { end: 'commit', blocked: [] }
}
export const messages2 = (machines: number) => 4 * machines

/* ------------------------------------------------ LSM trees */

export interface Lsm { memory: [number, string][]; levels: [number, string][][][]; flushes: number; merges: number; written: number }
/** Writes (key, value) one after another. `size`: entries in memory; `files`: that many files in level 0 are merged into level 1. */
export function lsm(writes: [number, string][], size: number, files: number): { at: Lsm; did: 'write' | 'flush' | 'merge' }[] {
  const out: { at: Lsm; did: 'write' | 'flush' | 'merge' }[] = []
  const s: Lsm = { memory: [], levels: [[], []], flushes: 0, merges: 0, written: 0 }
  const say = (did: 'write' | 'flush' | 'merge') => out.push({ at: structuredClone(s), did })
  for (const [k, v] of writes) {
    s.memory = [...s.memory.filter(([x]) => x !== k), [k, v] as [number, string]].toSorted((a, b) => a[0] - b[0])
    say('write')
    if (s.memory.length < size) continue
    s.levels[0] = [s.memory, ...s.levels[0]]
    s.written += s.memory.length
    s.memory = []
    s.flushes++
    say('flush')
    if (s.levels[0].length < files) continue
    // Newest first, so the first entry of a key is the one that counts.
    const all = new Map<number, string>()
    for (const f of [...s.levels[0], ...s.levels[1]]) for (const [x, y] of f) if (!all.has(x)) all.set(x, y)
    const merged = [...all].filter(([, y]) => y !== '×').toSorted((a, b) => a[0] - b[0])
    s.levels = [[], [merged]]
    s.written += merged.length
    s.merges++
    say('merge')
  }
  return out
}
/** Looks for a key: memory, then files from the newest to the oldest. The files opened, and what was found. */
export function find(s: Lsm, key: number): { opened: number; value?: string } {
  const here = s.memory.find(([k]) => k === key)
  if (here) return { opened: 0, value: here[1] }
  let opened = 0
  for (const f of s.levels.flat()) {
    opened++
    const hit = f.find(([k]) => k === key)
    if (hit) return { opened, value: hit[1] }
  }
  return { opened }
}

/* ------------------------------------------------ rows or columns */

/** Blocks read for some columns of all rows: a row store reads everything, a column store the columns that are asked for. */
export const rowBlocks = (rows: number, widths: number[], block: number) => Math.ceil(rows / Math.floor(block / widths.reduce((a, b) => a + b, 0)))
export const columnBlocks = (rows: number, widths: number[], block: number) => widths.reduce((a, w) => a + Math.ceil(rows / Math.floor(block / w)), 0)
/** Runs of equal neighbours: value and how often. */
export const runLength = (xs: string[]) => xs.reduce<[string, number][]>((out, x) => { const l = out.at(-1); if (l?.[0] === x) l[1]++; else out.push([x, 1]); return out }, [])

/* ------------------------------------------------ cubes */

/** Facts: one value of each dimension, and a number. */
export type Fact = [string[], number]
export function sums(facts: Fact[], dims: number[]): Map<string, number> {
  const out = new Map<string, number>()
  for (const [d, n] of facts) { const k = dims.map((i) => d[i]).join('|'); out.set(k, (out.get(k) ?? 0) + n) }
  return out
}
/** Rows of all groupings together when every combination occurs: a dimension with v values also has “all”. */
export const cubeRows = (sizes: number[]) => sizes.reduce((a, v) => a * (v + 1), 1)
