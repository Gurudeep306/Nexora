/*
  Nexora Motion, compiler: grammars as a parser sees them. FIRST and FOLLOW, the
  LL(1) table, item sets and the LR(0), SLR(1), LALR(1) and LR(1) tables. Pure:
  no drawing. The lessons' check scripts use the same engine in Python
  (content/gate-notes/_checks/cd/cdlib.py); tests/compiler-figures.test.js holds
  the two together.

  Trees and derivations of one-letter grammars live in ../grammars/grammar.ts.
*/
export const EPS = 'ε'
export const END = '$'
const WORDS = ['id', 'num', 'int', 'float', 'if', 'then', 'else']

export interface Rule {
  lhs: string
  rhs: string[]
}
export interface Grammar {
  start: string
  vars: string[]
  terminals: string[]
  rules: Rule[]
  nullable: Set<string>
  first: Record<string, Set<string>>
  follow: Record<string, Set<string>>
}
/** n: the rule (0 is S′ → S, then 1, 2, … as printed) · dot: symbols before the dot · look: the lookahead of an LR(1) item. */
export interface Item {
  n: number
  dot: number
  look?: string
}
export type Method = 'lr0' | 'slr' | 'lalr' | 'lr1'
/** 'shift', 'accept', or the number of the rule to reduce by. */
export type Action = 'shift' | 'accept' | number

/** The symbols of a right side: cut at spaces, or without spaces into known names and single characters. */
export function cut(text: string, names: string[] = []): string[] {
  const s = text.trim()
  if (!s || /^(ε|eps|epsilon)$/.test(s)) return []
  if (/\s/.test(s)) return s.split(/\s+/)
  const known = [...new Set([...names, ...WORDS])].sort((a, b) => b.length - a.length || (a < b ? -1 : 1))
  const out: string[] = []
  for (let r = s; r; ) {
    const w = known.find((k) => r.startsWith(k)) ?? [...r][0]
    out.push(w)
    r = r.slice(w.length)
  }
  return out
}

/** Read "E → E + T | T" lines, the start first; the variables are the left sides. Throws a plain sentence when it cannot. */
export function readGrammar(lines: string[]): Grammar {
  const parts = lines.filter((l) => l.trim()).map((l) => l.split(/→|->/))
  if (!parts.length) throw new Error('Write at least one rule.')
  for (const p of parts) if (p.length !== 2 || !p[0].trim() || /\s/.test(p[0].trim())) throw new Error(`Write each line as S -> a S b | ε. This one is different: ${p.join('→').trim()}`)
  const vars = [...new Set(parts.map((p) => p[0].trim()))]
  const rules: Rule[] = []
  for (const [l, r] of parts)
    for (const alt of r.split('|')) {
      if (!alt.trim()) throw new Error(`One choice for ${l.trim()} is empty. Write ε if you mean the empty string.`)
      const rule = { lhs: l.trim(), rhs: cut(alt, vars) }
      if (rule.rhs.includes(END)) throw new Error('$ marks the end of the input, so a rule cannot use it.')
      if (!rules.some((x) => ruleText(x) === ruleText(rule))) rules.push(rule)
    }
  for (const r of rules) for (const s of r.rhs) if (/^[A-Z]['′]?$/.test(s) && !vars.includes(s)) throw new Error(`${s} is used but has no rule.`)
  const g: Grammar = { start: vars[0], vars, terminals: [...new Set(rules.flatMap((r) => r.rhs.filter((s) => !vars.includes(s))))].sort(), rules, nullable: new Set(), first: {}, follow: {} }
  for (const v of vars) [g.first[v], g.follow[v]] = [new Set(), new Set()]
  g.follow[g.start].add(END)
  for (let more = true; more; ) {
    more = false
    for (const { lhs, rhs } of rules) {
      if (!g.nullable.has(lhs) && vanishes(g, rhs)) more = !!g.nullable.add(lhs)
      if (addAll(g.first[lhs], starts(g, rhs))) more = true
    }
  }
  for (let more = true; more; ) {
    more = false
    for (const { lhs, rhs } of rules)
      rhs.forEach((b, i) => {
        if (!vars.includes(b)) return
        const rest = rhs.slice(i + 1)
        if (addAll(g.follow[b], starts(g, rest)) || (vanishes(g, rest) && addAll(g.follow[b], g.follow[lhs]))) more = true
      })
  }
  return g
}

function addAll(to: Set<string>, from: Iterable<string>): boolean {
  const n = to.size
  for (const x of [...from]) to.add(x)
  return to.size > n
}

export const ruleText = (r: Rule) => `${r.lhs} → ${r.rhs.join(' ') || EPS}`
/** Can every one of these symbols become ε? */
export const vanishes = (g: Grammar, symbols: string[]) => symbols.every((s) => g.nullable.has(s))
/** The terminals a string made from these symbols can start with (ε is not listed; ask `vanishes`). */
export function starts(g: Grammar, symbols: string[]): Set<string> {
  const out = new Set<string>()
  for (const s of symbols) {
    addAll(out, g.first[s] ?? [s])
    if (!g.nullable.has(s)) break
  }
  return out
}
/** The terminals in whose columns rule n goes: FIRST of its right side, and FOLLOW of its left side when that can vanish. */
export function columnsOf(g: Grammar, r: Rule): Set<string> {
  const out = starts(g, r.rhs)
  if (vanishes(g, r.rhs)) addAll(out, g.follow[r.lhs])
  return out
}
/** "A a" → the rule numbers (from 1) in that cell; two of them are a conflict. */
export function ll1Table(g: Grammar): Map<string, number[]> {
  const out = new Map<string, number[]>()
  g.rules.forEach((r, i) => {
    for (const t of columnsOf(g, r)) out.set(`${r.lhs} ${t}`, [...(out.get(`${r.lhs} ${t}`) ?? []), i + 1])
  })
  return out
}

/* ---------------------------------------------------------------- items */

export const ruleOf = (g: Grammar, n: number): Rule => (n ? g.rules[n - 1] : { lhs: `${g.start}′`, rhs: [g.start] })
export const itemKey = (i: Item) => `${i.n}.${i.dot}${i.look ? ` ${i.look}` : ''}`
export const coreKey = (s: Item[]) => [...new Set(s.map((i) => `${i.n}.${i.dot}`))].sort().join()
const setKey = (s: Item[]) => s.map(itemKey).sort().join()
export function itemText(g: Grammar, i: Item): string {
  const { lhs, rhs } = ruleOf(g, i.n)
  return `${lhs} → ${[...rhs.slice(0, i.dot), '•', ...rhs.slice(i.dot)].join(' ')}${i.look ? `, ${i.look}` : ''}`
}
export const afterDot = (g: Grammar, i: Item): string | undefined => ruleOf(g, i.n).rhs[i.dot]

/** The closure, in the order the items join. */
export function closure(g: Grammar, items: Item[]): Item[] {
  const out = [...items]
  const seen = new Set(out.map(itemKey))
  for (let k = 0; k < out.length; k++) {
    const it = out[k]
    const x = afterDot(g, it)
    if (!x || !g.vars.includes(x)) continue
    let looks: (string | undefined)[] = [undefined]
    if (it.look) {
      const rest = ruleOf(g, it.n).rhs.slice(it.dot + 1)
      const a = starts(g, rest)
      if (vanishes(g, rest)) a.add(it.look)
      looks = [...a]
    }
    g.rules.forEach((r, i) => {
      if (r.lhs !== x) return
      for (const look of looks) {
        const item: Item = look ? { n: i + 1, dot: 0, look } : { n: i + 1, dot: 0 }
        if (seen.has(itemKey(item))) continue
        seen.add(itemKey(item))
        out.push(item)
      }
    })
  }
  return out
}
export const goto = (g: Grammar, state: Item[], x: string): Item[] => closure(g, state.filter((i) => afterDot(g, i) === x).map((i) => ({ ...i, dot: i.dot + 1 })))

export interface Automaton {
  method: Method
  states: Item[][]
  edges: { from: number; on: string; to: number }[]
  /** lalr: the LR(1) states that were united into each state. */
  parts?: number[][]
}

/** The item sets of a method (SLR uses the LR(0) ones), state 0 first, and the moves between them. */
export function automaton(g: Grammar, method: Method, cap = 400): Automaton {
  if (method === 'lalr') {
    const full = automaton(g, 'lr1', cap)
    const cores = [...new Set(full.states.map(coreKey))]
    const at = full.states.map((s) => cores.indexOf(coreKey(s)))
    const states: Item[][] = cores.map(() => [])
    full.states.forEach((s, i) => {
      for (const it of s) if (!states[at[i]].some((x) => itemKey(x) === itemKey(it))) states[at[i]].push(it)
    })
    const seen = new Set<string>()
    const edges = full.edges.map((e) => ({ from: at[e.from], on: e.on, to: at[e.to] })).filter((e) => !seen.has(`${e.from} ${e.on}`) && seen.add(`${e.from} ${e.on}`))
    return { method, states, edges, parts: cores.map((_, c) => at.flatMap((x, i) => (x === c ? [i] : []))) }
  }
  const states = [closure(g, [method === 'lr1' ? { n: 0, dot: 0, look: END } : { n: 0, dot: 0 }])]
  const keys = new Map([[setKey(states[0]), 0]])
  const edges: Automaton['edges'] = []
  for (let i = 0; i < states.length; i++)
    for (const on of new Set(states[i].map((it) => afterDot(g, it)).filter((x): x is string => !!x))) {
      const to = goto(g, states[i], on)
      const k = setKey(to)
      if (!keys.has(k)) {
        if (states.length >= cap) throw new Error(`This grammar needs more than ${cap} states.`)
        keys.set(k, states.length)
        states.push(to)
      }
      edges.push({ from: i, on, to: keys.get(k)! })
    }
  return { method, states, edges }
}

/** What a state does on each terminal; more than one action in a cell is a conflict. */
export function actionsOf(g: Grammar, state: Item[], method: Method): Map<string, Action[]> {
  const out = new Map<string, Action[]>()
  const add = (t: string, a: Action) => {
    const has = out.get(t) ?? []
    if (!has.includes(a)) out.set(t, [...has, a])
  }
  for (const it of state) {
    const x = afterDot(g, it)
    if (x) {
      if (!g.vars.includes(x)) add(x, 'shift')
    } else if (!it.n) add(END, 'accept')
    else for (const t of it.look ? [it.look] : method === 'slr' ? g.follow[ruleOf(g, it.n).lhs] : [...g.terminals, END]) add(t, it.n)
  }
  return out
}

export interface Conflict {
  state: number
  on: string
  /** A cell with a shift and two reduces is listed twice, once for each kind. */
  kind: 'shift-reduce' | 'reduce-reduce'
  actions: Action[]
}
export function conflicts(g: Grammar, a: Automaton): Conflict[] {
  return a.states.flatMap((s, state) =>
    [...actionsOf(g, s, a.method)]
      .sort(([x], [y]) => (x < y ? -1 : 1))
      .flatMap(([on, actions]) => {
        const reduces = actions.filter((x) => x !== 'shift')
        const out: Conflict[] = []
        if (reduces.length && actions.length > reduces.length) out.push({ state, on, kind: 'shift-reduce', actions })
        if (reduces.length > 1) out.push({ state, on, kind: 'reduce-reduce', actions })
        return out
      }),
  )
}
export const isA = (g: Grammar, m: Method | 'll1'): boolean => (m === 'll1' ? [...ll1Table(g).values()].every((r) => r.length === 1) : conflicts(g, automaton(g, m)).length === 0)

/* ---------------------------------------------------------------- runs */

export interface LlRow {
  /** Top first. */
  stack: string[]
  rest: string[]
  action: 'match' | 'accept' | 'error' | number
}
/** The predictive parser; where a cell holds two rules it takes the first. */
export function llRun(g: Grammar, word: string[], cap = 200): LlRow[] {
  const table = ll1Table(g)
  const rows: LlRow[] = []
  let stack = [g.start, END]
  let rest = [...word, END]
  while (stack.length && rows.length < cap) {
    const [top] = stack
    const [t] = rest
    const isVar = g.vars.includes(top)
    const action = isVar ? (table.get(`${top} ${t}`)?.[0] ?? 'error') : top !== t ? 'error' : t === END ? 'accept' : 'match'
    rows.push({ stack, rest, action })
    if (action === 'error' || action === 'accept') break
    if (typeof action === 'number') stack = [...g.rules[action - 1].rhs, ...stack.slice(1)]
    else [stack, rest] = [stack.slice(1), rest.slice(1)]
  }
  return rows
}

export interface LrRow {
  /** Bottom first; states has one more entry than symbols. */
  states: number[]
  symbols: string[]
  rest: string[]
  action: Action | 'error'
}
/** The shift-reduce parser; in a conflict it shifts, or reduces by the first rule, as Yacc does. */
export function lrRun(g: Grammar, a: Automaton, word: string[], cap = 200): LrRow[] {
  const move = new Map(a.edges.map((e) => [`${e.from} ${e.on}`, e.to]))
  const rows: LrRow[] = []
  let [states, symbols, rest] = [[0], [] as string[], [...word, END]]
  while (rows.length < cap) {
    const acts = actionsOf(g, a.states[states[states.length - 1]], a.method).get(rest[0]) ?? []
    const action: LrRow['action'] = acts.includes('shift') ? 'shift' : acts.includes('accept') ? 'accept' : acts.length ? Math.min(...(acts as number[])) : 'error'
    rows.push({ states, symbols, rest, action })
    if (action === 'accept' || action === 'error') break
    const [x, pop] = action === 'shift' ? [rest[0], 0] : [g.rules[action - 1].lhs, g.rules[action - 1].rhs.length]
    states = states.slice(0, states.length - pop)
    symbols = [...symbols.slice(0, symbols.length - pop), x]
    states = [...states, move.get(`${states[states.length - 1]} ${x}`)!]
    if (action === 'shift') rest = rest.slice(1)
  }
  return rows
}
