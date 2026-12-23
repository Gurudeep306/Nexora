/*
  Nexora Motion, regular expressions: straight to the smallest DFA. A state is
  what may still come. Reading a symbol turns that into a new expression, and
  two expressions that make the same strings are one state, so the result is
  the smallest DFA and never needs merging.
*/
import { difference, type Machine } from '../automata/machine.ts'
import { layoutMachine, layoutProblems } from '../automata/layout.ts'
import { alt, cat, dfaOf, EPSILON, nullable, print, renumber, star, type Re } from './regex.ts'
import { shorten } from './simplify.ts'

/** What may still come once c has been read. */
export function after(r: Re, c: string): Re {
  switch (r.k) {
    case 'sym': return r.c === c ? EPSILON : { k: 'empty' }
    case 'eps':
    case 'empty': return { k: 'empty' }
    case 'alt': return r.l.map((x) => after(x, c)).reduce((a, b) => alt(a, b))
    case 'star':
    case 'plus': return cat(after(r.x, c), star(r.x))
    case 'cat': {
      const [head, ...tail] = r.l
      const rest = cat(...tail)
      const first = cat(after(head, c), rest)
      return nullable(head) ? alt(first, after(rest, c)) : first
    }
  }
}

export interface Future {
  id: string
  still: Re
  accepts: boolean
  dead: boolean
}
export interface Move {
  to: string
  /** What the symbol left, as it came out. */
  still: string
  fresh: boolean
}
export const MOST_STATES = 6

export function direct(r: Re, alphabet: string[]): { futures: Future[]; moves: Record<string, Record<string, Move>>; machine: Machine } {
  const futures: Future[] = []
  const machines: Machine[] = []
  const add = (still: Re): { id: string; fresh: boolean } => {
    const m = dfaOf(renumber(still), alphabet)
    const same = machines.findIndex((x) => difference(x, m) === null)
    if (same >= 0) return { id: futures[same].id, fresh: false }
    if (futures.length === MOST_STATES) throw new Error(`Its smallest DFA has more than ${MOST_STATES} states, too many to draw here.`)
    const id = String.fromCharCode(65 + futures.length)
    machines.push(m)
    futures.push({ id, still, accepts: nullable(still), dead: !m.accept.length })
    return { id, fresh: true }
  }
  add(r)
  const moves: Record<string, Record<string, Move>> = {}
  for (const f of futures) {
    moves[f.id] = {}
    for (const c of alphabet) {
      const left = after(f.still, c)
      const still = shorten(left).pop()?.re ?? left
      const { id, fresh } = add(still)
      moves[f.id][c] = { to: id, still: print(still), fresh }
    }
  }
  const machine: Machine = {
    alphabet,
    start: 'A',
    accept: futures.filter((f) => f.accepts).map((f) => f.id),
    states: futures.map((f, i) => ({ id: f.id, at: [i * 1.4, 0] as [number, number], ...(f.dead ? { dead: true } : {}) })),
    delta: Object.fromEntries(futures.map((f) => [f.id, Object.fromEntries(alphabet.map((c) => [c, moves[f.id][c].to]))])),
  }
  return { futures, moves, machine: place(machine) }
}

/** Tries a few arrangements and keeps the first whose arrows and labels are all clear of each other. */
function place(m: Machine): Machine {
  const n = m.states.length
  const depth = new Map([[m.start, 0]])
  for (const [q, d] of depth) for (const t of Object.values(m.delta[q])) if (!depth.has(t as string)) depth.set(t as string, d + 1)
  const row = new Map<number, number>()
  const tries: [number, number][][] = [m.states.map((_, i) => [i * 1.4, 0])]
  tries.push(m.states.map((s) => {
    const d = depth.get(s.id)!
    const y = row.get(d) ?? 0
    row.set(d, y + 1)
    return [d * 1.5, y * 1.5]
  }))
  // Two rows, filled in every order of the states behind the start.
  const cols = Math.ceil(n / 2)
  const cells = Array.from({ length: cols * 2 }, (_, i): [number, number] => [(i % cols) * 1.5, Math.floor(i / cols) * 1.5])
  const orders = (left: number[], k: number): number[][] => (k ? left.flatMap((x) => orders(left.filter((y) => y !== x), k - 1).map((o) => [x, ...o])) : [[]])
  for (const o of orders(cells.map((_, i) => i).slice(1), n - 1)) tries.push([cells[0], ...o.map((i) => cells[i])])
  let best = { m, bad: Infinity }
  for (const at of tries.slice(0, 160)) {
    const placed = { ...m, states: m.states.map((s, i) => ({ ...s, at: at[i] })) }
    const bad = [292, 640].reduce((sum, w) => sum + layoutProblems(layoutMachine(placed, w), w).length, 0)
    if (bad < best.bad) best = { m: placed, bad }
    if (!bad) break
  }
  return best.m
}
