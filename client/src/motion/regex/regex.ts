/*
  Nexora Motion, regular expressions: the rules. Read an expression in exam
  notation, print it, match it, take a string apart into the pieces each part
  made, turn it into a machine, and compare two expressions exactly. Pure and
  shared with Node (the notes build and the tests): erasable syntax only.

  Notation: + or | is union, side by side is concatenation, * is star, ^+ is
  one or more, ε (or e typed as "eps") is the empty string, ∅ the empty language.
*/
import { EPS, targets, type Machine } from '../automata/machine.ts'

export type Re =
  | { k: 'sym'; c: string; id: number }
  | { k: 'eps' }
  | { k: 'empty' }
  | { k: 'cat'; l: Re[] }
  | { k: 'alt'; l: Re[] }
  | { k: 'star'; x: Re }
  | { k: 'plus'; x: Re }

export const EPSILON: Re = { k: 'eps' }

/** Reads an expression; throws a sentence a student can act on. */
export function parse(text: string): Re {
  const s = text.replace(/\s|\./g, '').replace(/eps|λ/g, EPS).replace(/\^\+/g, '⁺')
  let at = 0
  let id = 0
  const more = () => at < s.length
  const alt = (): Re => {
    const l = [cat()]
    while (more() && '+|'.includes(s[at])) {
      at++
      l.push(cat())
    }
    return l.length === 1 ? l[0] : { k: 'alt', l }
  }
  const cat = (): Re => {
    const l: Re[] = []
    while (more() && !'+|)'.includes(s[at])) {
      const x = post()
      if (x.k === 'cat') l.push(...x.l)
      else l.push(x)
    }
    if (!l.length) throw new Error(more() && s[at] === ')' ? 'Something is missing before a closing bracket.' : 'A + needs something on both sides. For the empty string write ε.')
    return l.length === 1 ? l[0] : { k: 'cat', l }
  }
  const post = (): Re => {
    let x = atom()
    while (more() && '*⁺'.includes(s[at])) x = s[at++] === '*' ? { k: 'star', x } : { k: 'plus', x }
    return x
  }
  const atom = (): Re => {
    const c = s[at]
    if (c === '(') {
      at++
      const x = alt()
      if (s[at] !== ')') throw new Error('One bracket is never closed.')
      at++
      return x
    }
    if (c === '*' || c === '⁺') throw new Error('A star needs something before it.')
    at++
    if (c === EPS) return { k: 'eps' }
    if (c === '∅' || c === 'φ') return { k: 'empty' }
    if (!/[a-zA-Z0-9]/.test(c)) throw new Error(`${c} is not part of an expression here.`)
    return { k: 'sym', c, id: id++ }
  }
  if (!s) throw new Error('Write an expression first.')
  const out = alt()
  if (more()) throw new Error('There is one closing bracket too many.')
  return out
}

/** One printed character; a symbol also carries the id of its leaf. */
export interface Token {
  t: string
  leaf?: number
  /** A raised + (one or more). */
  sup?: boolean
}
const level = (r: Re) => (r.k === 'alt' ? 0 : r.k === 'cat' ? 1 : 2)

export function tokens(r: Re): Token[] {
  const inside = (x: Re, need: number): Token[] => (level(x) < need ? [{ t: '(' }, ...tokens(x), { t: ')' }] : tokens(x))
  switch (r.k) {
    case 'sym': return [{ t: r.c, leaf: r.id }]
    case 'eps': return [{ t: EPS }]
    case 'empty': return [{ t: '∅' }]
    case 'cat': return r.l.flatMap((x) => inside(x, 1))
    case 'alt': return r.l.flatMap((x, i) => (i ? [{ t: '+' }, ...tokens(x)] : tokens(x)))
    case 'star': return [...inside(r.x, 2), { t: '*' }]
    case 'plus': return [...inside(r.x, 2), { t: '+', sup: true }]
  }
}
export const print = (r: Re) => tokens(r).map((t) => (t.sup ? '⁺' : t.t)).join('')

export const leaves = (r: Re): { c: string; id: number }[] => (r.k === 'sym' ? [r] : 'l' in r ? r.l.flatMap(leaves) : 'x' in r ? leaves(r.x) : [])
export const alphabetOf = (...rs: Re[]) => [...new Set(rs.flatMap(leaves).map((l) => l.c))].sort()
export const nullable = (r: Re): boolean =>
  r.k === 'eps' || r.k === 'star' || (r.k === 'cat' ? r.l.every(nullable) : r.k === 'alt' ? r.l.some(nullable) : r.k === 'plus' ? nullable(r.x) : false)

/* ── Building expressions, with the tidying a teacher does without comment ── */
export const cat = (...xs: Re[]): Re => {
  const l = xs.flatMap((x) => (x.k === 'cat' ? x.l : x.k === 'eps' ? [] : [x]))
  return l.some((x) => x.k === 'empty') ? { k: 'empty' } : l.length === 0 ? EPSILON : l.length === 1 ? l[0] : { k: 'cat', l }
}
export const star = (x: Re | null): Re => (!x || x.k === 'eps' || x.k === 'empty' ? EPSILON : x.k === 'star' ? x : { k: 'star', x })
export const alt = (a: Re | null, b: Re | null): Re => {
  const l: Re[] = []
  for (const x of [a, b].flatMap((r) => (!r || r.k === 'empty' ? [] : r.k === 'alt' ? r.l : [r]))) if (!l.some((y) => print(y) === print(x))) l.push(x)
  return l.length === 0 ? { k: 'empty' } : l.length === 1 ? l[0] : { k: 'alt', l }
}
export const sym = (c: string): Re => (c === EPS ? EPSILON : { k: 'sym', c, id: -1 })

/* ── Reading a string with an expression ─────────────────────────────────── */

/** Which symbols can come first, last, and after each one (the position automaton). */
function positions(r: Re) {
  const follow = new Map<number, Set<number>>()
  const link = (from: number[], to: number[]) => from.forEach((f) => to.forEach((t) => follow.set(f, (follow.get(f) ?? new Set()).add(t))))
  const walk = (x: Re): { first: number[]; last: number[]; nul: boolean } => {
    if (x.k === 'sym') return { first: [x.id], last: [x.id], nul: false }
    if (x.k === 'eps' || x.k === 'empty') return { first: [], last: [], nul: x.k === 'eps' }
    if (x.k === 'star' || x.k === 'plus') {
      const a = walk(x.x)
      link(a.last, a.first)
      return { ...a, nul: x.k === 'star' || a.nul }
    }
    const parts = x.l.map(walk)
    if (x.k === 'alt') return { first: parts.flatMap((p) => p.first), last: parts.flatMap((p) => p.last), nul: parts.some((p) => p.nul) }
    return parts.reduce((a, b) => {
      link(a.last, b.first)
      return { first: a.nul ? [...a.first, ...b.first] : a.first, last: b.nul ? [...a.last, ...b.last] : b.last, nul: a.nul && b.nul }
    })
  }
  return { ...walk(r), follow }
}

/** Renumbers the leaves, for expressions put together from pieces. */
export const renumber = (r: Re): Re => parse(print(r))

/** The position automaton as a machine: state s, then one state per symbol of the expression. */
export function positionMachine(r: Re): Machine {
  const p = positions(r)
  const ls = leaves(r)
  const char = new Map(ls.map((l) => [l.id, l.c]))
  const row = (to: Iterable<number>) => {
    const out: Record<string, string[]> = {}
    for (const t of to) (out[char.get(t)!] ??= []).push(`p${t}`)
    return out
  }
  return {
    alphabet: alphabetOf(r),
    start: 's',
    accept: [...(p.nul ? ['s'] : []), ...new Set(p.last.map((l) => `p${l}`))],
    states: ['s', ...ls.map((l) => `p${l.id}`)].map((id, i) => ({ id, at: [i, 0] })),
    delta: Object.fromEntries([['s', row(p.first)], ...ls.map((l) => [`p${l.id}`, row(p.follow.get(l.id) ?? [])])]),
  }
}

/** Subset construction, reachable sets only; a complete DFA over the alphabet. */
export function determinise(m: Machine, alphabet = m.alphabet): Machine {
  const close = (from: string[]) => {
    const seen = new Set(from)
    for (const q of seen) for (const t of targets(m, q, EPS)) seen.add(t)
    return [...seen].sort()
  }
  const sets = [close([m.start])]
  const name = new Map([[sets[0].join(), 'D0']])
  const delta: Machine['delta'] = {}
  for (let i = 0; i < sets.length; i++) {
    delta[`D${i}`] = {}
    for (const c of alphabet) {
      const next = close(sets[i].flatMap((q) => targets(m, q, c)))
      if (!name.has(next.join())) {
        name.set(next.join(), `D${sets.length}`)
        sets.push(next)
      }
      delta[`D${i}`][c] = name.get(next.join())!
    }
  }
  return { alphabet, start: 'D0', delta, states: sets.map((_, i) => ({ id: `D${i}`, at: [i, 0] })), accept: sets.flatMap((s, i) => (s.some((q) => m.accept.includes(q)) ? [`D${i}`] : [])) }
}
export const dfaOf = (r: Re, alphabet: string[]) => determinise(positionMachine(r), alphabet)

/** The symbols of the expression that can have made the latest symbol, after each prefix; empty once it is stuck. */
export function trail(r: Re, w: string): number[][] {
  const p = positions(r)
  const char = new Map(leaves(r).map((l) => [l.id, l.c]))
  let live = p.first
  return [...w].map((c) => {
    const now = [...new Set(live)].filter((l) => char.get(l) === c)
    live = now.flatMap((l) => [...(p.follow.get(l) ?? [])])
    return now
  })
}
export function matches(r: Re, w: string): boolean {
  if (!w) return nullable(r)
  const last = new Set(positions(r).last)
  return trail(r, w).pop()!.some((l) => last.has(l))
}

/** How a string is made: cat has one kid per factor, star and plus one per round, alt the one side used. */
export interface Made {
  re: Re
  w: string
  kids: Made[]
}
export function derive(r: Re, w: string): Made | null {
  const memo = new Map<Re, Map<string, Made | null>>()
  const go = (x: Re, i: number, j: number): Made | null => {
    const m = memo.get(x) ?? memo.set(x, new Map()).get(x)!
    const key = `${i},${j}`
    if (!m.has(key)) m.set(key, work(x, i, j))
    return m.get(key)!
  }
  const parts = (l: Re[], n: number, i: number, j: number): Made[] | null => {
    if (n === l.length) return i === j ? [] : null
    for (let e = j; e >= i; e--) {
      const head = go(l[n], i, e)
      const rest = head && parts(l, n + 1, e, j)
      if (head && rest) return [head, ...rest]
    }
    return null
  }
  const rounds = (x: Re, i: number, j: number): Made[] | null => {
    if (i === j) return []
    for (let e = i + 1; e <= j; e++) {
      const head = go(x, i, e)
      const rest = head && rounds(x, e, j)
      if (head && rest) return [head, ...rest]
    }
    return null
  }
  const work = (x: Re, i: number, j: number): Made | null => {
    const made = (kids: Made[] | null): Made | null => kids && { re: x, w: w.slice(i, j), kids }
    if (x.k === 'sym') return j === i + 1 && w[i] === x.c ? made([]) : null
    if (x.k === 'eps') return i === j ? made([]) : null
    if (x.k === 'empty') return null
    if (x.k === 'cat') return made(parts(x.l, 0, i, j))
    if (x.k === 'alt') {
      for (const s of x.l) {
        const k = go(s, i, j)
        if (k) return made([k])
      }
      return null
    }
    const rs = rounds(x.x, i, j)
    return rs && (x.k === 'star' || rs.length || nullable(x.x)) ? made(rs) : null
  }
  return go(r, 0, w.length)
}
export const usedLeaves = (d: Made): number[] => (d.re.k === 'sym' ? [d.re.id] : d.kids.flatMap(usedLeaves))

export function* words(alphabet: string[], upTo: number, from = 0): Generator<string> {
  let layer = ['']
  for (let n = 0; n <= upTo; n++) {
    if (n >= from) yield* layer
    layer = layer.flatMap((w) => alphabet.map((c) => w + c))
  }
}
