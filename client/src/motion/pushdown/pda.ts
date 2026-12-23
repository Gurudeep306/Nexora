/*
  Nexora Motion, pushdown: the machine itself. Pure rules, no drawing: run a
  string, follow every branch of a nondeterministic machine at once, test
  determinism, compare a machine with a language on every short string, unfold
  a stack with a limit, and walk a grammar as a machine. The figures, the
  "build it yourself" checker and the tests all use this file.

  A stack is a string with its top first: "XXZ" has X on top and Z at the
  bottom. Shared with Node (the notes build and the tests): keep it
  dependency-free, erasable syntax only.
*/

/** In state `from`, read `read` ('' reads nothing) with `pop` on top ('' looks at nothing); go to `to`, putting `push` in its place. */
export type Move = [from: string, read: string, pop: string, to: string, push: string]

export interface PdaState {
  id: string
  /** Written in the circle; the id when left out. */
  label?: string
  /** What the machine is doing here, as a short phrase. */
  means?: string
}

export interface Pda {
  alphabet: string[]
  /** In the order they are drawn, left to right. */
  states: PdaState[]
  start: string
  /** The stack before the first letter. */
  bottom: string
  /** Accept in one of these states, or by emptying the stack. */
  accept: string[]
  by: 'final' | 'empty'
  moves: Move[]
}

/** State, letters read, stack. */
export interface Conf {
  q: string
  i: number
  st: string
}

const keyOf = (c: Conf) => `${c.q}|${c.i}|${c.st}`
export const accepting = (m: Pda, c: Conf, w: string) => c.i === w.length && (m.by === 'empty' ? c.st === '' : m.accept.includes(c.q))

export function next(m: Pda, c: Conf, w: string): { k: number; c: Conf }[] {
  const out: { k: number; c: Conf }[] = []
  m.moves.forEach(([p, a, x, q, y], k) => {
    if (p === c.q && c.st.startsWith(x) && (!a || w[c.i] === a)) out.push({ k, c: { q, i: c.i + a.length, st: y + c.st.slice(x.length) } })
  })
  return out
}

const LIMIT = 40000

export interface Found {
  /** The run to show: an accepting one, or the one that read the most before it stuck. */
  path: { k: number; c: Conf }[]
  ok: boolean
  /** How many runs ended without accepting (counted only when the string is rejected). */
  stuck: number
}

export const first = (m: Pda): Conf => ({ q: m.start, i: 0, st: m.bottom })

/** Breadth-first over configurations; the stack may not outgrow what the string could ever empty. */
export function search(m: Pda, w: string, height = 3 * w.length + 6): Found {
  const c0 = first(m)
  const came = new Map<string, { k: number; c: Conf; prev: string | null }>([[keyOf(c0), { k: -1, c: c0, prev: null }]])
  const todo = [c0]
  let best = c0
  let ok = false
  let stuck = 0
  for (let n = 0; n < todo.length && n < LIMIT; n++) {
    const c = todo[n]
    if (accepting(m, c, w)) {
      best = c
      ok = true
      break
    }
    const nx = next(m, c, w).filter((x) => x.c.st.length <= height)
    if (!nx.length) stuck++
    // The run that read the most; on a tie, the later one, which has also made its moves without a letter.
    if (c.i >= best.i) best = c
    for (const x of nx) {
      const key = keyOf(x.c)
      if (came.has(key)) continue
      came.set(key, { ...x, prev: keyOf(c) })
      todo.push(x.c)
    }
  }
  const path: { k: number; c: Conf }[] = []
  for (let at = came.get(keyOf(best))!; at.prev !== null; at = came.get(at.prev)!) path.unshift({ k: at.k, c: at.c })
  return { path, ok, stuck }
}

export const accepts = (m: Pda, w: string) => search(m, w).ok

/** Two moves that can both be open in one configuration, or null: then the machine is deterministic. */
export function clash(m: Pda): [Move, Move] | null {
  for (let i = 0; i < m.moves.length; i++)
    for (let j = i + 1; j < m.moves.length; j++) {
      const [p, a, x] = m.moves[i]
      const [q, b, y] = m.moves[j]
      if (p === q && (a === b || !a || !b) && (x.startsWith(y) || y.startsWith(x))) return [m.moves[i], m.moves[j]]
    }
  return null
}

export function* words(alphabet: string[], max: number): Generator<string> {
  let layer = ['']
  for (let n = 0; n <= max; n++) {
    yield* layer
    if (n < max) layer = layer.flatMap((w) => alphabet.map((c) => w + c))
  }
}

/** The shortest string up to `max` letters on which two machines disagree, or null. */
export function disagree(a: Pda, b: Pda, max: number): string | null {
  for (const w of words(a.alphabet, max)) if (accepts(a, w) !== accepts(b, w)) return w
  return null
}

export const isSymbol = (s: string) => s.length === 1

/** Why a machine cannot be drawn or run ([] when it can). */
export function pdaProblems(m: Pda): string[] {
  const out: string[] = []
  const ids = new Set(m.states?.map((s) => s.id))
  if (!m.states?.length || !m.moves || !m.alphabet?.length) return ['a machine needs alphabet, states and moves']
  if (ids.size !== m.states.length) out.push('two states share an id')
  if (!m.alphabet.every(isSymbol)) out.push('every input symbol is one character')
  if (!ids.has(m.start)) out.push(`the start state ${m.start} does not exist`)
  if (m.by !== 'final' && m.by !== 'empty') out.push('by must be final | empty')
  for (const a of m.accept) if (!ids.has(a)) out.push(`the accepting state ${a} does not exist`)
  for (const mv of m.moves) {
    const [p, a, x, q, y] = mv
    if (mv.length !== 5 || !ids.has(p) || !ids.has(q) || (a && !m.alphabet.includes(a)) || x.length > 1 || y.length > 6) out.push(`bad move ${JSON.stringify(mv)}`)
  }
  return out
}

/* ── Every branch at once ─────────────────────────────────────────────── */

export interface Lane {
  id: number
  q: string
  st: string
  /** live: still running · stuck: died on this letter · dead: died earlier · yes: accepted the whole string. */
  is: 'live' | 'stuck' | 'dead' | 'yes'
  /** Letters read when this branch split off. */
  born: number
}

const couldRead = (m: Pda, c: Conf) => m.moves.some(([p, a, x]) => p === c.q && a && c.st.startsWith(x))

/**
 * The branches after each letter. A branch keeps its place from birth to
 * death, so a reader can follow it. A branch that could read no letter at all
 * is left out until the string ends, since it only finishes the run.
 */
export function branches(m: Pda, w: string, height = 3 * w.length + 6): Lane[][] {
  let n = 0
  const spread = (lanes: Lane[], i: number) => {
    // After the last letter a new guess has nothing left to read; the end step looks at every way to finish.
    if (i === w.length) return lanes
    const seen = new Set(lanes.filter((l) => l.is === 'live').map((l) => `${l.q}|${l.st}`))
    for (let k = 0; k < lanes.length; k++) {
      const l = lanes[k]
      if (l.is !== 'live') continue
      const kids: Lane[] = []
      const todo: Conf[] = [{ q: l.q, i, st: l.st }]
      while (todo.length) {
        for (const x of next(m, todo.pop()!, w)) {
          if (x.c.i !== i || x.c.st.length > height || seen.has(`${x.c.q}|${x.c.st}`)) continue
          seen.add(`${x.c.q}|${x.c.st}`)
          todo.push(x.c)
          if (couldRead(m, x.c)) kids.push({ id: n++, q: x.c.q, st: x.c.st, is: 'live', born: i })
        }
      }
      lanes.splice(k + 1, 0, ...kids)
      k += kids.length
    }
    return lanes
  }
  const out = [spread([{ id: n++, q: m.start, st: m.bottom, is: 'live', born: 0 }], 0)]
  for (let i = 0; i < w.length; i++) {
    const seen = new Set<string>()
    const row = out[i].flatMap((l): Lane[] => {
      if (l.is !== 'live') return [{ ...l, is: 'dead' }]
      const nx = next(m, { q: l.q, i, st: l.st }, w).filter((x) => x.c.i === i + 1 && !seen.has(`${x.c.q}|${x.c.st}`) && seen.add(`${x.c.q}|${x.c.st}`))
      if (!nx.length) return [{ ...l, is: 'stuck' }]
      return nx.map((x, k) => ({ id: k ? n++ : l.id, q: x.c.q, st: x.c.st, is: 'live', born: k ? i + 1 : l.born }))
    })
    out.push(spread(row, i + 1))
  }
  // The end: which branches reach acceptance with moves that read nothing.
  out.push(
    out[w.length].map((l) => {
      if (l.is !== 'live') return { ...l, is: 'dead' }
      const sub = { ...m, start: l.q, bottom: l.st }
      return { ...l, is: search(sub, '', height).ok ? 'yes' : 'stuck' }
    }),
  )
  return out
}

/* ── Grammars ─────────────────────────────────────────────────────────── */

/** One rule: a capital letter and what it turns into ('' for ε). */
export type Rule = [string, string]
export const isVar = (c: string) => c >= 'A' && c <= 'Z'

/** "S → aSb | ε" lines (also with ->, and lines split by ; or a new line) into rules; throws a plain sentence. */
export function parseGrammar(text: string): Rule[] {
  const out: Rule[] = []
  for (const line of text.split(/[;\n]/).map((s) => s.replace(/\s/g, '')).filter(Boolean)) {
    const m = /^([A-Z])(?:→|->|=>)(.*)$/.exec(line)
    if (!m) throw new Error('Write each rule like S → aSb | ab, and separate variables with a semicolon.')
    for (const r of m[2].split('|')) {
      const body = r === 'ε' || r === '' ? '' : r
      if (!/^[A-Za-z0-9()+*]*$/.test(body)) throw new Error('Use capital letters for variables and small letters, digits, ( ) + * for terminals.')
      if (body.length > 6) throw new Error('Keep each right side to 6 symbols.')
      out.push([m[1], body])
    }
  }
  if (!out.length) throw new Error('Write at least one rule.')
  if (out.length > 8) throw new Error('Use at most 8 rules.')
  for (const [, r] of out) for (const c of r) if (isVar(c) && !out.some(([v]) => v === c)) throw new Error(`${c} has no rule.`)
  return out
}

export const terminalsOf = (rules: Rule[]) => [...new Set(rules.flatMap(([, r]) => [...r].filter((c) => !isVar(c))))].sort()

/** The shortest string each variable can make (Infinity when it makes none). */
function least(rules: Rule[]): Record<string, number> {
  const best: Record<string, number> = Object.fromEntries(rules.map(([v]) => [v, Infinity]))
  for (let round = 0; round <= rules.length; round++) for (const [v, r] of rules) best[v] = Math.min(best[v], [...r].reduce((n, c) => n + (isVar(c) ? best[c] : 1), 0))
  return best
}

/** Expand the variable on top, match the letter on top, one state, empty stack. */
export function machineOfGrammar(rules: Rule[]): Pda {
  const alphabet = terminalsOf(rules)
  return {
    alphabet,
    states: [{ id: 'q', label: 'work' }],
    start: 'q',
    bottom: rules[0][0],
    accept: [],
    by: 'empty',
    moves: [...rules.map(([v, r]): Move => ['q', '', v, 'q', r]), ...alphabet.map((c): Move => ['q', c, c, 'q', ''])],
  }
}

/** The grammar's machine on a string: its moves when it accepts, null when no leftmost derivation gives the string. */
export function derive(rules: Rule[], w: string): { k: number; c: Conf }[] | null {
  const m = machineOfGrammar(rules)
  const min = least(rules)
  const need = (st: string) => [...st].reduce((n, c) => n + (isVar(c) ? min[c] : 1), 0)
  const c0 = first(m)
  const came = new Map<string, { k: number; c: Conf; prev: string | null }>([[keyOf(c0), { k: -1, c: c0, prev: null }]])
  const todo = [c0]
  for (let n = 0; n < todo.length && n < LIMIT; n++) {
    const c = todo[n]
    if (accepting(m, c, w)) {
      const path: { k: number; c: Conf }[] = []
      for (let at = came.get(keyOf(c))!; at.prev !== null; at = came.get(at.prev)!) path.unshift({ k: at.k, c: at.c })
      return path
    }
    for (const x of next(m, c, w)) {
      const key = keyOf(x.c)
      if (came.has(key) || need(x.c.st) > w.length - x.c.i || x.c.st.length > 2 * w.length + 6) continue
      came.set(key, { ...x, prev: keyOf(c) })
      todo.push(x.c)
    }
  }
  return null
}

/* ── A run cut into variables [p, X, q] ───────────────────────────────── */

export interface Brick {
  /** The symbol, the state it was uncovered in, and the state in which it was gone. */
  x: string
  p: string
  q: string
  /** Its life, in moves: on top first at `from`, gone after `to`. */
  from: number
  to: number
  /** Its place above the bottom of the stack. */
  level: number
  /** The letter read by its first move, and the bricks that replaced it, top first. */
  read: string
  kids: number[]
  /** What it generates: the letters read during its life. */
  word: string
}

/** The life of every stack symbol in an accepting run that empties the stack one symbol at a time, outermost first. */
export function bricks(m: Pda, w: string): { path: { k: number; c: Conf }[]; list: Brick[] } | null {
  const { path, ok } = search(m, w)
  if (!ok) return null
  const at = [first(m), ...path.map((s) => s.c)]
  const list: Brick[] = []
  const walk = (level: number, t: number): number => {
    const [, read, x, , push] = m.moves[path[t].k]
    const me = list.push({ x, p: at[t].q, q: '', from: t, to: 0, level, read, kids: [], word: '' }) - 1
    let end = t + 1
    for (let j = 0; j < push.length; j++) {
      list[me].kids.push(list.length)
      end = walk(level + 1, end)
    }
    list[me].to = end
    list[me].q = at[end].q
    list[me].word = w.slice(at[t].i, at[end].i)
    return end
  }
  walk(0, 0)
  return { path, list }
}

/* ── A stack with a limit ─────────────────────────────────────────────── */

/** Every state and stack a machine can reach when the stack holds at most `limit` symbols, and the moves between them. */
export function unfold(m: Pda, limit: number): { confs: Conf[]; arrows: { from: number; k: number; to: number }[]; blocked: { from: number; k: number }[] } {
  const confs = [first(m)]
  const arrows: { from: number; k: number; to: number }[] = []
  const blocked: { from: number; k: number }[] = []
  for (let n = 0; n < confs.length && n < 200; n++)
    m.moves.forEach(([p, , x, q, y], k) => {
      if (p !== confs[n].q || !confs[n].st.startsWith(x)) return
      const st = y + confs[n].st.slice(x.length)
      if (st.length > limit) return void blocked.push({ from: n, k })
      let to = confs.findIndex((c) => c.q === q && c.st === st)
      if (to < 0) to = confs.push({ q, i: 0, st }) - 1
      arrows.push({ from: n, k, to })
    })
  return { confs, arrows, blocked }
}
