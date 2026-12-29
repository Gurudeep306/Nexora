/* When D may move around the edge of the clock: the flip-flop of memory.ts, asked in time. */
import { Clock } from './clock.ts'
import type { Bit } from './net.ts'
import { MEMORY_BOARDS } from './memory.ts'

/** The moment of the edge, and how long is watched, in gate times. */
export const EDGE = 8
export const LONG = 24
/** What this flip-flop asks for: D still for so long before the edge, and after it. */
export const NEEDS = { before: 2, after: 1 }
export type Line = [t: number, v: Bit][]
export interface Shot { lines: { name: string; h: Line }[]; /** What Q ends with, or null when it never comes to rest. */ got: Bit | null; /** When Q last moved, after the edge. */ after: number }

/** D changes to `v` so long before the edge (less than 0: after it) and goes back so long after it. */
export function shoot(v: Bit, before: number, after: number): Shot {
  const old: Bit = v ? 0 : 1
  const c = new Clock(MEMORY_BOARDS.shot, { D: old, CLK: 0 }, {}, null, { Q: old })
  const moves: [number, string, Bit][] = [[EDGE - before, 'D', v], [EDGE + after, 'D', old], [EDGE, 'CLK', 1]]
  if (before + after <= 0) moves.splice(0, 2)
  for (const [t, n, b] of moves.sort((a, b) => a[0] - b[0])) { c.run(t - c.now); c.set(n, b) }
  c.run(LONG + 40 - c.now)
  const f = c.top.inner.get('f')!
  const first = f.circuit.gates.find((x) => x.op === 'dlatch')!.out![0]
  const h = (net: string): Line => { const l = c.history(net); return [[0, l[0][1]], ...l.slice(1).filter(([t]) => t < LONG)] }
  const q = c.top.nets.get('Q')!.net
  return {
    lines: [{ name: 'D', h: h('D') }, { name: 'CLK', h: h('CLK') }, { name: 'first latch', h: h(f.nets.get(first)!.net) }, { name: 'Q', h: h(q) }],
    got: c.still ? c.value(q) : null, after: (h(q).at(-1)![0] || EDGE) - EDGE,
  }
}
/** Does D stay still while it must? */
export const calm = (before: number, after: number) => (before >= NEEDS.before && after >= NEEDS.after)

export interface EdgeSpec { kind: 'edge'; title: string; hint?: string }
export const edgeProblems = (v: unknown): string[] => Object.keys(v as object).filter((k) => !['kind', 'title', 'hint'].includes(k)).map((k) => `there is no field “${k}”`).concat((v as EdgeSpec).title ? [] : ['title is missing'])
