/*
  Nexora Motion, matching: the rules behind the "context-free or not" figures.
  Pure and small: block languages with one counter, equal blocks and how their
  arcs sit, a one-stack checker, sets of lengths, pumping splits, and regions
  of exponent pairs. The figures, the build-it-yourself checks and the tests
  all use this file, so a picture can never disagree with an answer.

  Shared with Node (the notes build and the tests): keep it dependency-free,
  erasable syntax only.
*/

export type Op = '=' | '≠' | '>' | '<'
export const OPS: Op[] = ['=', '≠', '>', '<']

const compare: Record<Op, (x: number) => boolean> = { '=': (x) => x === 0, '≠': (x) => x !== 0, '>': (x) => x > 0, '<': (x) => x < 0 }

/* ── Blocks: strings of the form a…ab…bc…c ──────────────────────────────── */

/** How many of each symbol, when the blocks come in order; the index of the first symbol out of order otherwise. */
export function blocksOf(syms: string[], word: string): { exps: number[] } | { badAt: number } {
  const exps = syms.map(() => 0)
  let at = 0
  for (let i = 0; i < word.length; i++) {
    const k = syms.indexOf(word[i])
    if (k < at) return { badAt: i }
    at = k
    exps[k]++
  }
  return { exps }
}

export const wordOf = (syms: string[], exps: number[]) => syms.map((c, i) => c.repeat(exps[i])).join('')

/** Every list of block lengths with the given total, in dictionary order of the strings they spell. */
export function* splits(parts: number, total: number): Generator<number[]> {
  if (parts === 1) {
    yield [total]
    return
  }
  for (let first = total; first >= 0; first--) for (const rest of splits(parts - 1, total - first)) yield [first, ...rest]
}

/** The shortest string of blocks that `wrong` holds for, looking up to `max` symbols. */
export function shortestBlocks(syms: string[], wrong: (exps: number[]) => boolean, max: number): string | null {
  for (let n = 0; n <= max; n++) for (const e of splits(syms.length, n)) if (wrong(e)) return wordOf(syms, e)
  return null
}

/* ── One balance ────────────────────────────────────────────────────────── */

export interface Balance {
  syms: string[]
  /** What one symbol of each block adds to the counter. */
  weights: number[]
  op: Op
}

export const total = (weights: number[], exps: number[]) => exps.reduce((s, e, i) => s + e * weights[i], 0)
export const balanced = (b: Balance, exps: number[]) => compare[b.op](total(b.weights, exps))

export const EXP = ['i', 'j', 'k', 'ℓ']
const SUP = ['ⁱ', 'ʲ', 'ᵏ', 'ˡ']
export const blockName = (syms: string[]) => syms.map((c, i) => c + SUP[i]).join('')

/** The condition with every term on the side where it is positive: "i + k = 2j". */
export function condition(b: Balance): string {
  const side = (sign: 1 | -1) => {
    const terms = b.weights.flatMap((w, i) => (w * sign > 0 ? [`${Math.abs(w) > 1 ? Math.abs(w) : ''}${EXP[i]}`] : []))
    return terms.join(' + ') || '0'
  }
  return `${side(1)} ${b.op} ${side(-1)}`
}

/* ── Equal blocks: how the arcs sit ─────────────────────────────────────── */

export type Pair = [number, number]

/** Blocks joined by the pairs, directly or through each other; each class in order, singles included. */
export function classes(n: number, pairs: Pair[]): number[][] {
  const root = Array.from({ length: n }, (_, i) => i)
  const find = (i: number): number => (root[i] === i ? i : find(root[i]))
  for (const [a, b] of pairs) root[Math.max(find(a), find(b))] = Math.min(find(a), find(b))
  const out = new Map<number, number[]>()
  for (let i = 0; i < n; i++) out.set(find(i), [...(out.get(find(i)) ?? []), i])
  return [...out.values()]
}

export const crosses = ([a, b]: Pair, [c, d]: Pair) => (a < c && c < b && b < d) || (c < a && a < d && d < b)

export type Shape =
  | { kind: 'three'; blocks: number[] }
  | { kind: 'cross'; pairs: [Pair, Pair] }
  | { kind: 'nested' | 'side' | 'one' | 'free' }

/**
 * How the equal blocks sit. The blocks use different symbols, so the language is
 * context-free exactly when no class has three blocks and no two pairs cross
 * (Ginsburg's test for bounded languages).
 */
export function shapeOf(n: number, pairs: Pair[]): Shape {
  const groups = classes(n, pairs)
  const three = groups.find((g) => g.length > 2)
  if (three) return { kind: 'three', blocks: three }
  const two = groups.filter((g) => g.length === 2) as Pair[]
  for (const p of two) for (const q of two) if (p < q && crosses(p, q)) return { kind: 'cross', pairs: p[0] < q[0] ? [p, q] : [q, p] }
  if (!two.length) return { kind: 'free' }
  if (two.length === 1) return { kind: 'one' }
  return { kind: two.some((p) => two.some((q) => q[0] < p[0] && p[1] < q[1])) ? 'nested' : 'side' }
}

export const isContextFree = (s: Shape) => s.kind !== 'three' && s.kind !== 'cross'

/** Do these block lengths satisfy every pair? */
export const equalOn = (exps: number[], pairs: Pair[]) => pairs.every(([a, b]) => exps[a] === exps[b])

/* ── One stack, one job per block ───────────────────────────────────────── */

/** Accept when no pop meets an empty stack and the stack is empty at the end. */
export function stackAccepts(jobs: number[], exps: number[]): boolean {
  let h = 0
  for (let i = 0; i < exps.length; i++) {
    h += jobs[i] * exps[i]
    if (h < 0) return false
  }
  return h === 0
}

/** Strings this long tell apart any two such programs on three blocks (tests/matching.test.js). */
export const JOB_LOOK = 10

/* ── Copy and reverse ───────────────────────────────────────────────────── */

/** The first place where the two halves of an even string differ, or -1. */
export function firstDifference(word: string): number {
  const h = word.length / 2
  for (let i = 0; i < h; i++) if (word[i] !== word[h + i]) return i
  return -1
}

/* ── Lengths over one letter ────────────────────────────────────────────── */

export type LengthSet = 'primes' | 'squares' | 'powers' | 'steps'
export const LENGTH_SETS: LengthSet[] = ['primes', 'squares', 'powers', 'steps']

export function inSet(set: LengthSet, n: number): boolean {
  if (set === 'steps') return n >= 2 && n % 3 === 2
  if (set === 'squares') return Number.isInteger(Math.sqrt(n))
  if (set === 'powers') return n > 0 && (n & (n - 1)) === 0
  if (n < 2) return false
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false
  return true
}

/** The first length in the set whose jump by `step` leaves the set, or null when none is found up to `max`. */
export function brokenStep(set: LengthSet, step: number, from = 0, max = 200): number | null {
  for (let n = from; n <= max; n++) if (inSet(set, n) && !inSet(set, n + step)) return n
  return null
}

/* ── The pumping game ───────────────────────────────────────────────────── */

export type PumpId = 'ab' | 'abc' | 'cross' | 'copy' | 'atmost' | 'ratio' | 'climb' | 'square'

export interface PumpLanguage {
  id: PumpId
  name: string
  /** The string chosen for the pumping length `p`. */
  word: string
  p: number
  has: (w: string) => boolean
  contextFree: boolean
}

const run = (c: string, n: number) => c.repeat(n)
const shape = (w: string, re: RegExp) => re.exec(w)?.slice(1).map((x) => x.length)

export const PUMP: Record<PumpId, PumpLanguage> = {
  ab: { id: 'ab', name: 'aⁿbⁿ', p: 4, word: run('a', 4) + run('b', 4), contextFree: true, has: (w) => { const e = shape(w, /^(a*)(b*)$/); return !!e && e[0] === e[1] } },
  abc: { id: 'abc', name: 'aⁿbⁿcⁿ', p: 4, word: run('a', 4) + run('b', 4) + run('c', 4), contextFree: false, has: (w) => { const e = shape(w, /^(a*)(b*)(c*)$/); return !!e && e[0] === e[1] && e[1] === e[2] } },
  cross: { id: 'cross', name: 'aⁱbʲcⁱdʲ', p: 3, word: 'aaabbbcccddd', contextFree: false, has: (w) => { const e = shape(w, /^(a*)(b*)(c*)(d*)$/); return !!e && e[0] === e[2] && e[1] === e[3] } },
  atmost: { id: 'atmost', name: 'aⁿbⁿcᵐ, m ≤ n', p: 4, word: run('a', 4) + run('b', 4) + run('c', 4), contextFree: false, has: (w) => { const e = shape(w, /^(a*)(b*)(c*)$/); return !!e && e[0] === e[1] && e[2] <= e[0] } },
  ratio: { id: 'ratio', name: 'aⁿb²ⁿcⁿ', p: 3, word: 'aaabbbbbbccc', contextFree: false, has: (w) => { const e = shape(w, /^(a*)(b*)(c*)$/); return !!e && e[1] === 2 * e[0] && e[0] === e[2] } },
  climb: { id: 'climb', name: 'aⁱbʲcᵏ, i < j < k', p: 3, word: 'aaabbbbccccc', contextFree: false, has: (w) => { const e = shape(w, /^(a*)(b*)(c*)$/); return !!e && e[0] < e[1] && e[1] < e[2] } },
  square: { id: 'square', name: 'aⁿbᵐ, m = n²', p: 3, word: 'aaabbbbbbbbb', contextFree: false, has: (w) => { const e = shape(w, /^(a*)(b*)$/); return !!e && e[1] === e[0] ** 2 } },
  copy: { id: 'copy', name: 'ww', p: 3, word: 'aaabbbaaabbb', contextFree: false, has: (w) => w.length % 2 === 0 && firstDifference(w) < 0 },
}

export interface Split {
  /** Where the window starts, then the three lengths inside it. */
  at: number
  v: number
  x: number
  y: number
}

export const splitOk = (l: PumpLanguage, s: Split) => s.at >= 0 && s.v >= 0 && s.x >= 0 && s.y >= 0 && s.v + s.y > 0 && s.v + s.x + s.y <= l.p && s.at + s.v + s.x + s.y <= l.word.length

export function cut(word: string, s: Split): [string, string, string, string, string] {
  const [a, b, c] = [s.at + s.v, s.at + s.v + s.x, s.at + s.v + s.x + s.y]
  return [word.slice(0, s.at), word.slice(s.at, a), word.slice(a, b), word.slice(b, c), word.slice(c)]
}

export function pumped(word: string, s: Split, i: number): string {
  const [u, v, x, y, z] = cut(word, s)
  return u + v.repeat(i) + x + y.repeat(i) + z
}

/** The first i (0, 2, 3, 4) that leaves the language, or null when the split survives them all. */
export function killer(l: PumpLanguage, s: Split): number | null {
  for (const i of [0, 2, 3, 4]) if (!l.has(pumped(l.word, s, i))) return i
  return null
}

export function* allSplits(l: PumpLanguage): Generator<Split> {
  for (let at = 0; at < l.word.length; at++) for (let v = 0; v <= l.p; v++) for (let x = 0; v + x <= l.p; x++) for (let y = 0; v + x + y <= l.p; y++) if (splitOk(l, { at, v, x, y })) yield { at, v, x, y }
}

/* ── Pairs (i, j) of exponents: strings aⁱbʲ ────────────────────────────── */

export type Rel = 'i=j' | 'i=2j' | 'j=2i' | 'i≤j' | 'i≥j' | 'i≠j' | 'i even' | 'j≤2'
export const RELS: Rel[] = ['i=j', 'i=2j', 'j=2i', 'i≤j', 'i≥j', 'i≠j', 'i even', 'j≤2']
export const relText = (r: Rel) => r.replace(/([=≤≥≠])/, ' $1 ').replace('i even', 'i is even')

const REL: Record<Rel, (i: number, j: number) => boolean> = {
  'i=j': (i, j) => i === j,
  'i=2j': (i, j) => i === 2 * j,
  'j=2i': (i, j) => j === 2 * i,
  'i≤j': (i, j) => i <= j,
  'i≥j': (i, j) => i >= j,
  'i≠j': (i, j) => i !== j,
  'i even': (i) => i % 2 === 0,
  'j≤2': (_, j) => j <= 2,
}
export const relHas = (r: Rel, i: number, j: number) => REL[r](i, j)

export type SetOp = '∩' | '∪' | '−'
export const SET_OPS: SetOp[] = ['∩', '∪', '−']
export const combine = (op: SetOp, x: boolean, y: boolean) => (op === '∩' ? x && y : op === '∪' ? x || y : x && !y)

export type Verdict = { kind: 'empty' } | { kind: 'finite'; words: string[] } | { kind: 'regular' } | { kind: 'cfl' }

/**
 * What a set of strings aⁱbʲ is. With only two blocks every combination of these
 * conditions is context-free; it is regular exactly when finitely many rows
 * (the sets of j allowed after aⁱ) are different, so rows are counted.
 */
export function verdictOf(has: (i: number, j: number) => boolean): Verdict {
  const N = 24
  const found: string[] = []
  let far = false
  for (let n = 0; n <= 2 * N; n++) for (let i = Math.min(n, N); i >= 0; i--) if (n - i <= N && has(i, n - i)) {
    found.push('a'.repeat(i) + 'b'.repeat(n - i))
    if (n > 12) far = true
  }
  if (!found.length) return { kind: 'empty' }
  if (!far) return { kind: 'finite', words: found }
  const rows = new Set(Array.from({ length: N }, (_, i) => Array.from({ length: 3 * N }, (_, j) => +has(i, j)).join('')))
  return { kind: rows.size > 8 ? 'cfl' : 'regular' }
}

/* ── Straight or curved: aⁱbʲ with a square or a power ──────────────────── */

export type CurveSet = 'double' | 'between' | 'square' | 'power'
export const CURVE_SETS: CurveSet[] = ['double', 'between', 'square', 'power']
export const CURVE: Record<CurveSet, { name: string; has: (i: number, j: number) => boolean; first: [number, number]; works?: [number, number] }> = {
  double: { name: 'j = 2i', has: (i, j) => j === 2 * i, first: [0, 0], works: [1, 2] },
  between: { name: 'i ≤ j ≤ 2i', has: (i, j) => i <= j && j <= 2 * i, first: [0, 0], works: [1, 1] },
  square: { name: 'j = i²', has: (i, j) => j === i * i, first: [0, 0] },
  power: { name: 'j = 2ⁱ', has: (i, j) => j === 2 ** i, first: [0, 1] },
}

/** The first number of jumps by `step` from the first pair of the set that leaves it, or null when none does. */
export function leavesAfter(set: CurveSet, [di, dj]: [number, number], max = 40): number | null {
  const { has, first } = CURVE[set]
  for (let t = 1; t <= max; t++) if (!has(first[0] + t * di, first[1] + t * dj)) return t
  return null
}

/* ── A language the pumping lemma cannot catch ──────────────────────────── */

/** aⁱbʲcᵏdˡ where one a or more forces j = k = ℓ. */
export function looseHas(w: string): boolean {
  const e = shape(w, /^(a*)(b*)(c*)(d*)$/)
  return !!e && (e[0] === 0 || (e[1] === e[2] && e[2] === e[3]))
}

/* ── Renaming the letters of aⁿbⁿ ───────────────────────────────────────── */

export const IMAGES = ['0', '1', '01', ''] as const
export type Image = (typeof IMAGES)[number]

/** xⁿyⁿ is regular exactly when a side disappears or both sides are the same word (of these four). */
export const renamedRegular = (x: Image, y: Image) => !x || !y || x === y

/* ── Prefixes ───────────────────────────────────────────────────────────── */

export type PrefixLanguage = 'equal' | 'blocks' | 'marker'

/** The shortest ending that carries `u` into the language, or null when nothing can. */
export function ending(lang: PrefixLanguage, u: string): string | null {
  if (lang === 'marker') {
    // w c wᴿ: before the c everything can be saved, after it only the start of wᴿ.
    const [w, x, more] = u.split('c')
    const back = [...w].reverse().join('')
    if (x === undefined) return `c${back}`
    return more === undefined && back.startsWith(x) ? back.slice(x.length) : null
  }
  const d = [...u].reduce((s, c) => s + (c === 'a' ? 1 : -1), 0)
  if (lang === 'blocks') return /^a*b*$/.test(u) && d >= 0 ? (u ? 'b'.repeat(d) : 'ab') : null
  return u ? (d >= 0 ? 'b'.repeat(d) : 'a'.repeat(-d)) : 'ab'
}
