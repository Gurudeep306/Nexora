/*
  Nexora Motion, NFA chapter: a grid place for the states of a machine that was
  worked out (a subset construction, a product, a smallest DFA), so nobody has to
  place it by hand. A few plain shapes are tried and the cleanest picture wins, at
  phone and at desktop width. Deterministic; the result is remembered.
*/
import { layoutMachine, layoutProblems, type MachineLayout } from '../automata/layout.ts'
import type { Machine } from '../automata/machine.ts'

type Grid = [number, number][]
const G = 1.3
const row = (n: number): Grid => Array.from({ length: n }, (_, i) => [i * G, 0])
const rows = (n: number, per: number): Grid => Array.from({ length: n }, (_, i) => [(i % per) * G, Math.floor(i / per) * G])
const SHAPES: Record<number, Grid[]> = {
  3: [[[0, 0], [G, 0], [G / 2, G]], [[0, 0], [G, -0.6], [G, 0.6]]],
  4: [[[0, 0.65], [G, 0], [G, G], [2 * G, 0.65]], [[0, 0], [G, 0], [2 * G, 0], [G, G]]],
  5: [[[0, 0], [G, 0], [2 * G, 0], [0.5 * G, G], [1.5 * G, G]], [[0, 0.65], [G, 0], [G, G], [2 * G, 0], [2 * G, G]], [[0, 0], [G, 0], [2 * G, 0], [G, G], [2 * G, G]]],
  6: [[[0, 0], [G, 0], [2 * G, 0], [0, G], [G, G], [2 * G, G]]],
}
const roughness = (l: MachineLayout) => l.edges.reduce((n, e) => n + (e.loop ? 0 : Math.abs((e.ctrl[1][0] - (e.ctrl[0][0] + e.ctrl[2][0]) / 2) + (e.ctrl[1][1] - (e.ctrl[0][1] + e.ctrl[2][1]) / 2))), 0)

const memo = new Map<string, Machine>()

/** The same machine with every state given a place. */
export function place(m: Machine, widths = [254, 292, 560]): Machine {
  const key = JSON.stringify([m, widths])
  const known = memo.get(key)
  if (known) return known
  const n = m.states.length
  const grids = [row(n), ...(SHAPES[n] ?? []), ...(n > 3 ? [rows(n, Math.ceil(n / 2)), rows(n, 3)] : [])]
  const on = (g: Grid, order: number[]): Machine => ({ ...m, states: m.states.map((s, i) => ({ ...s, at: g[order[i]] })) })
  const score = (x: Machine) => widths.reduce((sum, w) => {
    const l = layoutMachine(x, w)
    return sum + layoutProblems(l, w).length * 1000 + roughness(l) + l.h * 0.2
  }, 0)
  let best = { m: on(grids[0], [...Array(n).keys()]), s: Infinity }
  for (const g of grids) {
    let order = [...Array(n).keys()]
    let low = score(on(g, order))
    // Swap two places while that helps; the start state stays first.
    for (let again = low >= 1000 && n <= 8; again; ) {
      again = false
      for (let i = 1; i < n && low >= 1000; i++)
        for (let j = i + 1; j < n && low >= 1000; j++) {
          const next = order.slice()
          ;[next[i], next[j]] = [next[j], next[i]]
          const s = score(on(g, next))
          if (s < low - 1) {
            low = s
            order = next
            again = low >= 1000
          }
        }
    }
    if (low < best.s) best = { m: on(g, order), s: low }
  }
  memo.set(key, best.m)
  return best.m
}
