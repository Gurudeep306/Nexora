/*
  Nexora Motion, automata: the machine itself. Pure rules, no drawing: run a
  string, count accepted strings, compare two machines, find the smallest
  one. The lesson figures, the "build it yourself" checker and the tests all
  use this file, so a picture can never disagree with an answer.

  A transition may lead to one state or to several, and may be labelled ε, so
  the same runner serves DFAs and NFAs. Shared with Node (the notes build and
  the tests): keep it dependency-free, erasable syntax only.
*/

export const EPS = 'ε'

export interface MachineState {
  id: string
  /** Written inside the circle: what the state remembers. Defaults to the id. */
  label?: string
  /** Place in grid units (column, row). */
  at: [number, number]
  /** What being here means, as a short phrase: "ends in 0". */
  means?: string
  /** A state no string escapes from and that never accepts. */
  dead?: boolean
}

export interface Machine {
  alphabet: string[]
  states: MachineState[]
  start: string
  accept: string[]
  /** delta[state][symbol] = the next state, or several for an NFA. */
  delta: Record<string, Record<string, string | string[]>>
}

export const targets = (m: Machine, q: string, c: string): string[] => {
  const t = m.delta[q]?.[c]
  return t === undefined ? [] : Array.isArray(t) ? t : [t]
}

export const labelOf = (m: Machine, id: string) => m.states.find((s) => s.id === id)?.label ?? id

/** One arc per (from, symbol, to), keyed "from|symbol|to". */
export function arcsOf(m: Machine): { key: string; from: string; sym: string; to: string }[] {
  const out: { key: string; from: string; sym: string; to: string }[] = []
  for (const s of m.states)
    for (const c of [...m.alphabet, EPS]) for (const to of targets(m, s.id, c)) out.push({ key: `${s.id}|${c}|${to}`, from: s.id, sym: c, to })
  return out
}

/** Why this is not a complete DFA ([] when it is). */
export function dfaProblems(m: Machine): string[] {
  const ids = new Set(m.states.map((s) => s.id))
  const out: string[] = []
  if (ids.size !== m.states.length) out.push('two states share an id')
  if (!ids.has(m.start)) out.push(`the start state ${m.start} does not exist`)
  for (const a of m.accept) if (!ids.has(a)) out.push(`the accepting state ${a} does not exist`)
  for (const s of m.states)
    for (const c of m.alphabet) {
      const t = targets(m, s.id, c)
      if (t.length !== 1) out.push(`${s.id} has ${t.length} arrows on ${c}, a DFA needs exactly one`)
      for (const x of t) if (!ids.has(x)) out.push(`${s.id} on ${c} goes to ${x}, which does not exist`)
    }
  for (const s of m.states) if (targets(m, s.id, EPS).length) out.push(`${s.id} has an ε move`)
  return out
}

/** Every state reachable by ε moves alone, in state order. */
export function closure(m: Machine, from: string[]): string[] {
  const seen = new Set(from)
  const todo = [...from]
  while (todo.length)
    for (const t of targets(m, todo.pop()!, EPS)) {
      if (seen.has(t)) continue
      seen.add(t)
      todo.push(t)
    }
  return m.states.map((s) => s.id).filter((id) => seen.has(id))
}

/** The states the machine is in after each prefix of the string (one state per step for a DFA). */
export function trace(m: Machine, input: string): string[][] {
  const out = [closure(m, [m.start])]
  for (const c of input) out.push(closure(m, [...new Set(out[out.length - 1].flatMap((q) => targets(m, q, c)))]))
  return out
}

export const accepts = (m: Machine, input: string) => trace(m, input).pop()!.some((q) => m.accept.includes(q))

/** How many strings of each length 0..n end in each state (DFA). */
export function countTable(m: Machine, n: number): Record<string, number>[] {
  const zero = () => Object.fromEntries(m.states.map((s) => [s.id, 0]))
  const rows = [{ ...zero(), [m.start]: 1 } as Record<string, number>]
  for (let k = 0; k < n; k++) {
    const next = zero()
    for (const s of m.states) for (const c of m.alphabet) for (const t of targets(m, s.id, c)) next[t] += rows[k][s.id]
    rows.push(next)
  }
  return rows
}

/** The shortest string that exactly one of two DFAs over the same alphabet accepts, or null when they agree on every string. */
export function difference(a: Machine, b: Machine): string | null {
  const seen = new Set([`${a.start}\n${b.start}`])
  const todo: [string, string, string][] = [[a.start, b.start, '']]
  for (let i = 0; i < todo.length; i++) {
    const [p, q, w] = todo[i]
    if (a.accept.includes(p) !== b.accept.includes(q)) return w
    for (const c of a.alphabet) {
      const x = targets(a, p, c)[0]
      const y = targets(b, q, c)[0]
      const key = `${x}\n${y}`
      if (seen.has(key)) continue
      seen.add(key)
      todo.push([x, y, w + c])
    }
  }
  return null
}

/** The number of states in the smallest DFA for the same language (Moore's refinement over reachable states). */
export function minimalSize(m: Machine): number {
  const reach = [m.start]
  for (let i = 0; i < reach.length; i++) for (const c of m.alphabet) for (const t of targets(m, reach[i], c)) if (!reach.includes(t)) reach.push(t)
  let cls = new Map(reach.map((q) => [q, m.accept.includes(q) ? 1 : 0]))
  for (;;) {
    const names = new Map<string, number>()
    const next = new Map<string, number>()
    for (const q of reach) {
      const sig = [cls.get(q), ...m.alphabet.map((c) => cls.get(targets(m, q, c)[0]))].join(',')
      if (!names.has(sig)) names.set(sig, names.size)
      next.set(q, names.get(sig)!)
    }
    if (names.size === new Set(cls.values()).size) return names.size
    cls = next
  }
}
