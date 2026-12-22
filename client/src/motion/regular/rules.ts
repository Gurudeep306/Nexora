/*
  Nexora Motion, regular or not: the rules, with no drawing. Languages as
  plain tests on a string, the pumping lemma's cuts, and the classes of
  strings no ending separates. The figures, the reader's own tries and the
  tests all use this file. Shared with Node: dependency-free, erasable syntax.
*/

export type Test = (w: string) => boolean

export const count = (w: string, c: string) => [...w].filter((x) => x === c).length
/** Occurrences of a pattern, overlaps counted. */
export const found = (w: string, f: string) => [...w].reduce((n, _, i) => n + (w.startsWith(f, i) ? 1 : 0), 0)
export const reverse = (w: string) => [...w].reverse().join('')

/** Every string of length 0..n, shortest first. */
export function words(alphabet: string[], n: number): string[] {
  const out = ['']
  let layer = ['']
  for (let k = 0; k < n; k++) {
    layer = layer.flatMap((w) => alphabet.map((c) => w + c))
    out.push(...layer)
  }
  return out
}

const blocks = (w: string, re: RegExp) => re.exec(w)?.slice(1).map((s) => s.length)
const isSquare = (n: number) => Number.isInteger(Math.sqrt(n))

/** The languages a figure can name, each written straight from its words. */
export const LANGUAGES = {
  anbn: { name: 'aⁿbⁿ', alphabet: ['a', 'b'], test: (w: string) => { const b = blocks(w, /^(a*)(b*)$/); return !!b && b[0] === b[1] } },
  'a-at-least-b': { name: 'aⁿbᵐ, n ≥ m', alphabet: ['a', 'b'], test: (w: string) => { const b = blocks(w, /^(a*)(b*)$/); return !!b && b[0] >= b[1] } },
  'same-mod-3': { name: 'aⁿbᵐ, n − m divisible by 3', alphabet: ['a', 'b'], test: (w: string) => { const b = blocks(w, /^(a*)(b*)$/); return !!b && (b[0] - b[1]) % 3 === 0 } },
  palindromes: { name: 'palindromes', alphabet: ['a', 'b'], test: (w: string) => w === reverse(w) },
  squares: { name: 'aⁿ, n a square', alphabet: ['a'], test: (w: string) => /^a*$/.test(w) && isSquare(w.length) },
  'even-length': { name: '(aa)*', alphabet: ['a'], test: (w: string) => /^(aa)*$/.test(w) },
  'even-a': { name: 'an even number of a’s', alphabet: ['a', 'b'], test: (w: string) => count(w, 'a') % 2 === 0 },
  'ends-ab': { name: 'ends with ab', alphabet: ['a', 'b'], test: (w: string) => w.endsWith('ab') },
  'length-3': { name: 'length divisible by 3', alphabet: ['a', 'b'], test: (w: string) => w.length % 3 === 0 },
  /** aⁱbʲcᵏ where one a forces j = k: passes the pumping lemma, yet is not regular. */
  tricky: { name: 'aⁱbʲcᵏ, and j = k when i = 1', alphabet: ['a', 'b', 'c'], test: (w: string) => { const b = blocks(w, /^(a*)(b*)(c*)$/); return !!b && (b[0] !== 1 || b[1] === b[2]) } },
} satisfies Record<string, { name: string; alphabet: string[]; test: Test }>
export type LanguageId = keyof typeof LANGUAGES
export const languageOf = (id: LanguageId): { name: string; alphabet: string[]; test: Test } => LANGUAGES[id]

/* ------------------------------------------------------ the pumping lemma */

export interface Cut {
  x: number
  y: number
}
/** Every legal cut of w for length p: |xy| ≤ p and y not empty (x and y as lengths). */
export function cuts(w: string, p: number): Cut[] {
  const out: Cut[] = []
  const most = Math.min(p, w.length)
  for (let y = 1; y <= most; y++) for (let x = 0; x + y <= most; x++) out.push({ x, y })
  return out
}
export const pump = (w: string, c: Cut, i: number) => w.slice(0, c.x) + w.slice(c.x, c.x + c.y).repeat(i) + w.slice(c.x + c.y)

/** The first i (0, then 2, 3, …) that leaves the language, or null when none up to `most` does. */
export function breaksAt(test: Test, w: string, c: Cut, most = 6): number | null {
  for (let i = 0; i <= most; i++) if (i !== 1 && !test(pump(w, c, i))) return i
  return null
}

/** The string a careful player picks for length p. */
export function pick(id: LanguageId, p: number): string {
  if (id === 'anbn') return 'a'.repeat(p) + 'b'.repeat(p)
  if (id === 'palindromes') return `${'a'.repeat(p)}b${'a'.repeat(p)}`
  if (id === 'squares') return 'a'.repeat(p * p)
  return 'a'.repeat(p + (p % 2))
}

/** Lengths first, first + loop, first + 2·loop, …: does p work as a pumping length? If not, the shortest length that fails. */
export function failsAt(first: number, loop: number, p: number): number | null {
  // Past first + p·loop every length can lose one loop if any can, so this range settles it.
  for (let n = first; n <= first + p * loop + loop; n += loop) {
    if (n < p) continue
    let ok = false
    for (let y = loop; y <= Math.min(p, n); y += loop) if (n - y >= first) ok = true
    if (!ok) return n
  }
  return null
}
export const smallestLength = (first: number, loop: number) => {
  let p = 1
  while (failsAt(first, loop, p) !== null) p++
  return p
}

/* ----------------------------------------------------------- the classes */

/** The shortest ending that puts exactly one of u, v in the language, or null when none up to length n does. */
export function separator(test: Test, alphabet: string[], u: string, v: string, n = 6): string | null {
  for (const z of words(alphabet, n)) if (test(u + z) !== test(v + z)) return z
  return null
}

/** States of the smallest complete DFA of a finite language: its different sets of endings, and the dead state. */
export function statesOfFinite(list: string[]): number {
  const seen = new Set<string>()
  for (const w of list) for (let i = 0; i <= w.length; i++) seen.add(list.filter((v) => v.startsWith(w.slice(0, i))).map((v) => v.slice(i)).sort().join())
  return seen.size + 1
}

/* ------------------------------------------------------------- borders */

export type Form = 'wxwR' | 'wxw' | 'xwwR'
/** Does the split with |w| = k fit the string? The middle (or the front) x must keep at least one letter. */
export function fits(form: Form, s: string, k: number): boolean {
  if (k < 1 || s.length < 2 * k + 1) return false
  const end = s.slice(-k)
  if (form === 'wxwR') return s.slice(0, k) === reverse(end)
  if (form === 'wxw') return s.slice(0, k) === end
  return s.slice(-2 * k, -k) === reverse(end)
}
/** Every |w| that fits, longest first. */
export const widths = (form: Form, s: string) => Array.from({ length: Math.floor((s.length - 1) / 2) }, (_, i) => i + 1).filter((k) => fits(form, s, k)).reverse()

/* ------------------------------------------------- sets of lengths (aⁿ) */

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
/** Lengths 0..upto of the strings in {aⁿ : n in list}*. */
export function starLengths(list: number[], upto: number): number[] {
  const on = [true]
  for (let n = 1; n <= upto; n++) on[n] = list.some((k) => k > 0 && k <= n && on[n - k])
  return on.flatMap((v, n) => (v ? [n] : []))
}
/** From some length on, exactly the multiples of `step` are in: the tail before that, and the states of the smallest DFA. */
export function starLoop(list: number[]): { step: number; tail: number; states: number; lastGap: number | null } {
  const step = list.reduce(gcd)
  const far = 2 * Math.max(...list) ** 2
  const has = new Set(starLengths(list, far + step))
  let tail = far
  while (tail > 0 && has.has(tail - 1) === has.has(tail - 1 + step)) tail--
  let lastGap: number | null = null
  for (let n = 0; n <= far; n += step) if (!has.has(n)) lastGap = n
  return { step, tail, states: tail + step, lastGap }
}
