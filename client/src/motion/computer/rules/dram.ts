/*
  A few cells of a DRAM (08-01, memory/DramLab.tsx): each keeps its bit as charge, and the charge leaks. An opened row is
  poured out, judged at the half mark, and written back full or empty, right or wrong.
*/
import { charge } from './memory.ts'

export const GRID = { rows: 4, cols: 6 }
/** As in the figure of the leak: half of the charge is gone after 100 ms. Every row gets its turn within 64 ms. */
export const HALF_MS = 100
export const PERIOD_MS = 64
/** So one row is refreshed every 16 ms. */
export const EVERY_MS = PERIOD_MS / GRID.rows
export interface Cells { full: number[][]; /** What was written there. */ meant: number[][]; /** ms gone by. */ time: number }

export const fresh = (bits: number[][]): Cells => ({ full: bits.map((r) => [...r]), meant: bits.map((r) => [...r]), time: 0 })
export const judge = (full: number) => (full > 0.5 ? 1 : 0)
export function leak(c: Cells, ms: number): Cells {
  const k = charge(ms, HALF_MS)
  return { ...c, full: c.full.map((r) => r.map((v) => v * k)), time: c.time + ms }
}
/** Opens a row: what the amplifiers say goes back into the cells. `write` replaces some of the bits, and is what is meant from now on. */
export function open(c: Cells, row: number, write: Record<number, number> = {}): { cells: Cells; bits: number[] } {
  const bits = c.full[row].map((v, i) => write[i] ?? judge(v))
  const put = (g: number[][], line: (was: number, i: number) => number) => g.map((r, k) => (k === row ? r.map(line) : r))
  return { bits, cells: { ...c, full: put(c.full, (_, i) => bits[i]), meant: put(c.meant, (was, i) => write[i] ?? was) } }
}
/** Bits that were written and would now be read wrong. */
export const lost = (c: Cells) => c.full.flatMap((r, i) => r.flatMap((v, k) => (judge(v) !== c.meant[i][k] ? [[i, k] as const] : [])))
/** The row whose turn comes at this time, or null between two turns. */
export const turnOf = (before: number, after: number) => { const n = Math.floor(after / EVERY_MS); return n > Math.floor(before / EVERY_MS) ? (n - 1) % GRID.rows : null }
/** Time goes by. With `refresh` every row gets its turn. */
export function pass(c: Cells, ms: number, refresh: boolean): Cells {
  if (!refresh) return leak(c, ms)
  const end = c.time + ms
  let now = c
  while (now.time < end - 1e-9) {
    const next = Math.min(end, (Math.floor(now.time / EVERY_MS + 1e-9) + 1) * EVERY_MS)
    const row = turnOf(now.time, next + 1e-9)
    now = leak(now, next - now.time)
    if (row !== null) now = open(now, row).cells
  }
  return now
}
