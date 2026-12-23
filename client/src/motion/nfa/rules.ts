/*
  Nexora Motion, NFA chapter: the constructions themselves, with no drawing.
  Subset construction, products, minimisation by rounds, the shortest string
  that separates two things, and machines that write output. The figures, the
  "build it yourself" checks and the tests all use this file.

  Shared with Node (the notes build and the tests): erasable syntax only.
*/
import { closure, difference, EPS, targets, trace, type Machine, type MachineState } from '../automata/machine.ts'

/** A set of states written as a name: the states side by side, ∅ for none. */
export const setName = (qs: string[]) => qs.join('') || '∅'
/** The same set in braces, for a sentence. */
export const braces = (qs: string[]) => (qs.length ? `{${qs.join(', ')}}` : 'no state')

const inOrder = (m: Machine, qs: Iterable<string>) => {
  const has = new Set(qs)
  return m.states.map((s) => s.id).filter((q) => has.has(q))
}
/** One symbol from a set of states, before any ε. */
export const move = (m: Machine, qs: string[], c: string) => inOrder(m, qs.flatMap((q) => targets(m, q, c)))
export const step = (m: Machine, qs: string[], c: string) => closure(m, move(m, qs, c))

const bare = (ids: string[]): MachineState[] => ids.map((id, i) => ({ id, at: [i, 0], ...(id === '∅' ? { dead: true } : {}) }))

/** The subset construction: reachable sets in the order they are met, and the DFA on their names. */
export function subsets(m: Machine): { sets: string[][]; machine: Machine } {
  const sets = [closure(m, [m.start])]
  const delta: Machine['delta'] = {}
  for (let i = 0; i < sets.length; i++) {
    const row: Record<string, string> = {}
    for (const c of m.alphabet) {
      const t = step(m, sets[i], c)
      if (!sets.some((s) => s.join() === t.join())) sets.push(t)
      row[c] = setName(t)
    }
    delta[setName(sets[i])] = row
  }
  const ids = sets.map(setName)
  return { sets, machine: { alphabet: m.alphabet, start: ids[0], accept: ids.filter((_, i) => sets[i].some((q) => m.accept.includes(q))), states: bare(ids), delta } }
}

export type Op = 'and' | 'or' | 'minus'
export const keeps = (op: Op, x: boolean, y: boolean) => (op === 'and' ? x && y : op === 'or' ? x || y : x && !y)
export const pairName = (p: string, q: string) => `${p},${q}`

/** The product of two complete DFAs, pairs in the order they are met, with a string that reaches each. */
export function productOf(a: Machine, b: Machine, op: Op): { pairs: { p: string; q: string; word: string }[]; machine: Machine } {
  const pairs = [{ p: a.start, q: b.start, word: '' }]
  const delta: Machine['delta'] = {}
  for (let i = 0; i < pairs.length; i++) {
    const { p, q, word } = pairs[i]
    const row: Record<string, string> = {}
    for (const c of a.alphabet) {
      const [x, y] = [targets(a, p, c)[0], targets(b, q, c)[0]]
      if (!pairs.some((t) => t.p === x && t.q === y)) pairs.push({ p: x, q: y, word: word + c })
      row[c] = pairName(x, y)
    }
    delta[pairName(p, q)] = row
  }
  return {
    pairs,
    machine: {
      alphabet: a.alphabet,
      start: pairName(a.start, b.start),
      accept: pairs.filter((t) => keeps(op, a.accept.includes(t.p), b.accept.includes(t.q))).map((t) => pairName(t.p, t.q)),
      states: bare(pairs.map((t) => pairName(t.p, t.q))),
      delta,
    },
  }
}

export function reachable(m: Machine): string[] {
  const out = [m.start]
  for (let i = 0; i < out.length; i++) for (const c of m.alphabet) for (const t of targets(m, out[i], c)) if (!out.includes(t)) out.push(t)
  return inOrder(m, out)
}

export interface Round {
  /** The groups after this round, in state order. */
  groups: string[][]
  /** Which group broke, and the symbol that broke it (the first round has none). */
  why: { group: string[]; symbol: string; parts: string[][] }[]
}

/** Moore's refinement on the reachable states of a complete DFA. `first` names the first split; accepting or not when left out. */
export function rounds(m: Machine, first: (q: string) => string = (q) => (m.accept.includes(q) ? 'accepts' : 'rejects')): Round[] {
  const names = reachable(m)
  const split = (qs: string[], key: (q: string) => string) => {
    const by = new Map<string, string[]>()
    for (const q of qs) by.set(key(q), [...(by.get(key(q)) ?? []), q])
    return [...by.values()]
  }
  const out: Round[] = [{ groups: split(names, first), why: [] }]
  for (;;) {
    const old = out[out.length - 1].groups
    const at = (q: string) => String(old.findIndex((g) => g.includes(q)))
    const why: Round['why'] = []
    const groups = old.flatMap((g) => {
      const parts = split(g, (q) => m.alphabet.map((c) => at(targets(m, q, c)[0])).join())
      if (parts.length > 1) why.push({ group: g, parts, symbol: m.alphabet.find((c) => new Set(g.map((q) => at(targets(m, q, c)[0]))).size > 1)! })
      return parts
    })
    if (groups.length === old.length) return out
    out.push({ groups, why })
  }
}

/** The smallest DFA, its states named after the groups they come from. */
export function smallest(m: Machine): Machine {
  const groups = rounds(m).pop()!.groups
  const home = (q: string) => setName(groups.find((g) => g.includes(q))!)
  const ids = groups.map(setName)
  const trap = (g: string[]) => !m.accept.includes(g[0]) && m.alphabet.every((c) => home(targets(m, g[0], c)[0]) === setName(g)) && !(ids.length === 1)
  return {
    alphabet: m.alphabet,
    start: home(m.start),
    accept: groups.filter((g) => m.accept.includes(g[0])).map(setName),
    states: groups.map((g, i) => ({ id: ids[i], at: [i, 0], ...(trap(g) ? { dead: true } : {}) })),
    delta: Object.fromEntries(groups.map((g, i) => [ids[i], Object.fromEntries(m.alphabet.map((c) => [c, home(targets(m, g[0], c)[0])]))])),
  }
}
export const smallestSize = (m: Machine) => rounds(subsets(m).machine).pop()!.groups.length

/** Every missing arrow sent to one dead state; the machine itself when none is missing. */
export function completed(m: Machine, dead = 'dead', at: [number, number] = [0, 1]): Machine {
  if (m.states.every((s) => m.alphabet.every((c) => targets(m, s.id, c).length))) return m
  const delta = Object.fromEntries([...m.states.map((s) => s.id), dead].map((q) => [q, Object.fromEntries(m.alphabet.map((c) => [c, targets(m, q, c)[0] ?? dead]))]))
  return { ...m, states: [...m.states, { id: dead, at, dead: true }], delta }
}
export const swapped = (m: Machine): Machine => ({ ...m, accept: m.states.map((s) => s.id).filter((q) => !m.accept.includes(q)) })

/** The shortest string two machines (DFA or NFA) disagree on, or null. */
export const tellApart = (a: Machine, b: Machine) => difference(subsets(a).machine, subsets(b).machine)

/** The pairs met while two states of one DFA read the same strings, up to the first pair with one accepting state. */
export function separate(m: Machine, p: string, q: string): { word: string | null; pairs: { p: string; q: string; word: string }[] } {
  const pairs = [{ p, q, word: '' }]
  for (let i = 0; i < pairs.length; i++) {
    const t = pairs[i]
    if (m.accept.includes(t.p) !== m.accept.includes(t.q)) return { word: t.word, pairs: pairs.slice(0, i + 1) }
    for (const c of m.alphabet) {
      const [x, y] = [targets(m, t.p, c)[0], targets(m, t.q, c)[0]]
      if (x !== y && !pairs.some((s) => (s.p === x && s.q === y) || (s.p === y && s.q === x))) pairs.push({ p: x, q: y, word: t.word + c })
    }
  }
  return { word: null, pairs }
}

/** The same machine with no ε-arrows and no new states: close, move, close becomes one arrow. */
export function withoutEps(m: Machine): Machine {
  const homes = m.states.map((s) => ({ q: s.id, near: closure(m, [s.id]) }))
  return {
    ...m,
    accept: homes.filter((h) => h.near.some((q) => m.accept.includes(q))).map((h) => h.q),
    delta: Object.fromEntries(homes.map((h) => [h.q, Object.fromEntries(m.alphabet.map((c): [string, string[]] => [c, step(m, h.near, c)]).filter(([, to]) => to.length))])),
  }
}

/** The machine read backwards: arrows turned round, start and rings changed over. Several rings need a new start S. */
export function reversed(m: Machine): Machine {
  const one = m.accept.length === 1
  const wide = Math.max(...m.states.map((s) => s.at[0]))
  const shift = one ? 0 : 1.2
  const states: MachineState[] = m.states.map((s) => ({ ...s, at: [wide - s.at[0] + shift, s.at[1]] }))
  const low = Math.max(...m.states.map((s) => s.at[1]))
  const delta: Record<string, Record<string, string[]>> = Object.fromEntries(states.map((s) => [s.id, {}]))
  for (const { id } of m.states) for (const c of [EPS, ...m.alphabet]) for (const t of targets(m, id, c)) delta[t][c] = [...(delta[t][c] ?? []), id]
  if (!one) delta.S = { [EPS]: [...m.accept] }
  return { alphabet: m.alphabet, start: one ? m.accept[0] : 'S', accept: [m.start], states: one ? states : [{ id: 'S', at: [0, low / 2] }, ...states], delta }
}

/** For every pair of reachable states, the round that marks it (0: one accepts and the other does not), or null when nothing ever does. */
export function marks(m: Machine): { p: string; q: string; round: number | null }[] {
  const rs = rounds(m)
  const names = reachable(m)
  return names.flatMap((p, i) =>
    names.slice(i + 1).map((q) => {
      const at = rs.findIndex((r) => !r.groups.some((g) => g.includes(p) && g.includes(q)))
      return { p, q, round: at < 0 ? null : at }
    }),
  )
}

export function* strings(alphabet: string[], max: number) {
  let layer = ['']
  for (let n = 0; n <= max; n++) {
    yield* layer
    layer = layer.flatMap((w) => alphabet.map((c) => w + c))
  }
}

/** The shortest input that takes every state in `from` to one single state (the given one, if any), or null. */
export function merging(m: Machine, goal?: string): string | null {
  const start = m.states.map((s) => s.id)
  const seen = new Set([start.join()])
  const todo: [string[], string][] = [[start, '']]
  for (let i = 0; i < todo.length; i++) {
    const [qs, w] = todo[i]
    if (qs.length === 1 && (!goal || qs[0] === goal)) return w
    for (const c of m.alphabet) {
      const t = move(m, qs, c)
      if (!seen.has(t.join())) {
        seen.add(t.join())
        todo.push([t, w + c])
      }
    }
  }
  return null
}

/** A machine that writes: next state and output for every state and symbol. */
export interface Writer {
  alphabet: string[]
  states: MachineState[]
  start: string
  next: Record<string, Record<string, string>>
  /** Mealy: an output on every arrow. */
  out: Record<string, Record<string, string>>
}
/** The Writer as something the stage can draw: "0/1" on an arrow reads 0 and writes 1. */
export const drawWriter = (w: Writer): Machine => {
  const alphabet = [...new Set(w.alphabet.flatMap((c) => w.states.map((s) => `${c}/${w.out[s.id][c]}`)))]
  return { alphabet, states: w.states, start: w.start, accept: [], delta: Object.fromEntries(w.states.map((s) => [s.id, Object.fromEntries(w.alphabet.map((c) => [`${c}/${w.out[s.id][c]}`, w.next[s.id][c]]))])) }
}
export function write(w: Writer, input: string, from = w.start): { states: string[]; out: string } {
  const states = [from]
  let out = ''
  for (const c of input) {
    const q = states[states.length - 1]
    out += w.out[q][c]
    states.push(w.next[q][c])
  }
  return { states, out }
}

/** The shortest input on which two machines write different outputs, or null. */
export function writersDiffer(a: Writer, b: Writer): string | null {
  const seen = new Set([`${a.start} ${b.start}`])
  const todo: [string, string, string][] = [[a.start, b.start, '']]
  for (let i = 0; i < todo.length; i++) {
    const [p, q, w] = todo[i]
    for (const c of a.alphabet) {
      if (a.out[p][c] !== b.out[q][c]) return w + c
      const [x, y] = [a.next[p][c], b.next[q][c]]
      if (!seen.has(`${x} ${y}`)) {
        seen.add(`${x} ${y}`)
        todo.push([x, y, w + c])
      }
    }
  }
  return null
}

/** Moore's kind: the output sits in the state. Every Mealy state becomes one state per output on its incoming arrows. */
export function toMoore(w: Writer): { machine: Machine; lamp: Record<string, string>; parts: Record<string, string[]> } {
  const outs = (q: string) => [...new Set(w.states.flatMap((s) => w.alphabet.filter((c) => w.next[s.id][c] === q).map((c) => w.out[s.id][c])))].sort()
  const parts = Object.fromEntries(w.states.map((s) => [s.id, outs(s.id).length ? outs(s.id) : ['0']]))
  const id = (q: string, o: string) => `${q}/${o}`
  const states = w.states.flatMap((s) => parts[s.id].map((o, i) => ({ id: id(s.id, o), at: [s.at[0], s.at[1] + i * 1.3] as [number, number] })))
  return {
    parts,
    lamp: Object.fromEntries(states.map((s) => [s.id, s.id.split('/')[1]])),
    machine: { alphabet: w.alphabet, start: id(w.start, parts[w.start][0]), accept: [], states, delta: Object.fromEntries(states.map((s) => [s.id, Object.fromEntries(w.alphabet.map((c) => [c, id(w.next[s.id.split('/')[0]][c], w.out[s.id.split('/')[0]][c])]))])) },
  }
}

export { closure, EPS, targets, trace }
