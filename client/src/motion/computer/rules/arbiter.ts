/*
  Who may use the bus: what the arbiters do, without any drawing. The second engine is
  content/gate-notes/_checks/coa/_arbiter.py; tests/computer-arbiter.test.js compares both.
*/

export type Order = 'fixed' | 'turn'
/** Who gets the bus. fixed: the first in the row that asks. turn: the first that asks after the one served last. −1: nobody. */
export function choose(asks: boolean[], order: Order, last = -1): number {
  const n = asks.length
  for (let i = 0; i < n; i++) {
    const k = order === 'fixed' ? i : (last + 1 + i) % n
    if (asks[k]) return k
  }
  return -1
}

export interface Ride { who: number; from: number; to: number }
/** The bus over time. `every[i]`: master i wants the bus again so long after a ride (0: at once); each ride takes `long`. */
export function rides(every: number[], long: number, until: number, order: Order): { runs: Ride[]; longest: number[] } {
  const next = every.map(() => 0)
  const longest = every.map(() => 0)
  const runs: Ride[] = []
  let last = -1
  for (let t = 0; t + long <= until;) {
    const k = choose(next.map((x) => x <= t), order, last)
    if (k < 0) { t++; continue }
    longest[k] = Math.max(longest[k], t - next[k])
    runs.push({ who: k, from: t, to: t + long })
    t += long
    next[k] = t + every[k]
    last = k
  }
  // Who is still waiting at the end has waited until now.
  next.forEach((x, k) => { if (x < until) longest[k] = Math.max(longest[k], until - x) })
  return { runs, longest }
}

export interface Look { lines: string; drives: { bits: string; out: boolean }[] }
/**
 * Every master puts its own number on shared wires; a wire is 1 if anybody drives a 1. Whoever sees a 1 where it has a 0
 * takes back this bit and all below it. Repeated until nothing changes: the wires then show the largest number.
 */
export function contest(ids: number[], bits: number): Look[] {
  const own = ids.map((v) => [...v.toString(2).padStart(bits, '0')])
  let drives = own.map((b) => [...b])
  const all: Look[] = []
  for (;;) {
    const lines = Array.from({ length: bits }, (_, i) => (drives.some((d) => d[i] === '1') ? '1' : '0'))
    const cut = own.map((b) => { const i = b.findIndex((v, k) => v === '0' && lines[k] === '1'); return i < 0 ? bits : i })
    all.push({ lines: lines.join(''), drives: drives.map((d, i) => ({ bits: d.join(''), out: cut[i] < bits })) })
    const next = own.map((b, i) => b.map((v, k) => (k < cut[i] ? v : '0')))
    if (next.every((d, i) => d.join('') === drives[i].join(''))) return all
    drives = next
  }
}

/** Wires for n masters: a chain (request, grant, busy), a counter (its bits, request, busy), a pair for each (and busy). */
export const wiresFor = (n: number) => ({ chain: 3, poll: 2 + Math.ceil(Math.log2(n)), own: 2 * n + 1 })

/** Cycles of a block: the address, waiting for memory, then a word in every cycle. */
export const blockCycles = (words: number, wait: number) => 1 + wait + words
