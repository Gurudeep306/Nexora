/*
  Nexora Motion, strings and languages: the rules, with no drawing. A string is
  a JavaScript string and '' is ε. Node uses this file too (the notes build and
  tests/strings-figures.test.js).
*/

export const EPS = 'ε'
export const show = (w: string) => w || EPS
export const showSet = (l: readonly string[]) => (l.length ? `{${l.map(show).join(', ')}}` : '∅')
/** Short strings first, then alphabetical: the order used everywhere. */
export const byLength = (a: string, b: string) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0)
export const setOf = (l: Iterable<string>) => [...new Set(l)].sort(byLength)

/** What part of a string is being listed. */
export type Part = 'substrings' | 'prefixes' | 'suffixes'

/** The non-empty parts of `w` with length `k`, by the place where each one starts. */
export function partsOf(w: string, part: Part, k: number): { at: number; s: string }[] {
  const starts = part === 'prefixes' ? [0] : part === 'suffixes' ? [w.length - k] : Array.from({ length: w.length - k + 1 }, (_, i) => i)
  return starts.map((at) => ({ at, s: w.slice(at, at + k) }))
}

/** AB as a grid: one row per string of A, one column per string of B. */
export const products = (a: readonly string[], b: readonly string[]) => a.map((x) => b.map((y) => x + y))

/** Positions of `w` that whole pieces, laid from the left, can reach. */
export function reach(w: string, pieces: readonly string[]): Set<number> {
  const ok = new Set([0])
  for (let i = 0; i < w.length; i++) if (ok.has(i)) for (const p of pieces) if (p && w.startsWith(p, i)) ok.add(i + p.length)
  return ok
}
export const inStar = (w: string, pieces: readonly string[]) => reach(w, pieces).has(w.length)

/** One move of the search for a cut: a piece laid, or a dead end that takes the last piece away. */
export type Move = { kind: 'place'; laid: string[] } | { kind: 'stuck'; at: number; tried: string[]; removed: string | null; laid: string[] }

/** Cut `w` from the left, trying the pieces in order and backing up at a dead end. A place that failed is never tried again. */
export function cut(w: string, pieces: readonly string[]): { ok: boolean; moves: Move[]; laid: string[] } {
  const use = pieces.filter(Boolean)
  const moves: Move[] = []
  const dead = new Set<number>()
  const laid: string[] = []
  let at = 0
  while (at < w.length) {
    const fits = use.filter((p) => w.startsWith(p, at))
    const next = fits.find((p) => !dead.has(at + p.length))
    if (next) {
      laid.push(next)
      at += next.length
      moves.push({ kind: 'place', laid: [...laid] })
      continue
    }
    dead.add(at)
    const removed = laid.pop() ?? null
    moves.push({ kind: 'stuck', at, tried: fits, removed, laid: [...laid] })
    if (removed === null) return { ok: false, moves, laid }
    at -= removed.length
  }
  return { ok: true, moves, laid }
}

/** The lengths in a language over one letter: `first`, `first + every`, … (or `first` alone), with or without ε. */
export interface Lengths {
  first: number
  /** 0: just the one length. */
  every: number
  eps: boolean
}

/** L⁰, L¹, … as rows of booleans over the lengths 0 to `max`. Joining only adds length, so every row is exact. */
export function powerRows(l: Lengths, max: number, count: number): boolean[][] {
  const one = Array.from({ length: max + 1 }, (_, n) => (l.eps && n === 0) || (l.every ? n >= l.first && (n - l.first) % l.every === 0 : n === l.first))
  const rows = [one.map((_, n) => n === 0)]
  for (let k = 1; k < count; k++) rows.push(one.map((_, n) => one.some((on, x) => on && x <= n && rows[k - 1][n - x])))
  return rows
}

/**
 * The smallest k with Lᵏ = Lᵏ⁺¹, or null when the powers never settle.
 * Without ε the shortest length grows with every power. With ε and one length r, Lᵏ holds 0, r, …, kr, and
 * grows too. Otherwise k pieces give kr + every·t, and from k = every on that is reached with fewer pieces.
 */
export function orderOf(l: Lengths): number | null {
  if (!l.eps || !l.every) return null
  const rows = powerRows(l, (l.every + 2) * (l.first + l.every), l.every + 3)
  const k = rows.findIndex((r, i) => i + 1 < rows.length && r.every((v, n) => v === rows[i + 1][n]))
  return k < 0 ? null : k
}

/** The languages a reader can lay over the strings of a and b, each decided from its own words. */
export const READINGS = {
  equal: { set: 'aⁿbⁿ', says: 'some a’s, then the same number of b’s', has: (w: string) => /^a*b*$/.test(w) && 2 * [...w].filter((c) => c === 'a').length === w.length },
  free: { set: 'aⁿbᵐ', says: 'some a’s, then some b’s; the two numbers are not tied', has: (w: string) => /^a*b*$/.test(w) },
  same: { set: '#a = #b', says: 'as many a’s as b’s, in any order', has: (w: string) => 2 * [...w].filter((c) => c === 'a').length === w.length },
  twice: { set: 'xx', says: 'some string x, written twice', has: (w: string) => w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2) },
  mirror: { set: 'w = wᴿ', says: 'the same read backwards', has: (w: string) => w === [...w].reverse().join('') },
} as const
export type Reading = keyof typeof READINGS

export const layer = (k: number): string[] => (k ? layer(k - 1).flatMap((w) => [w + 'a', w + 'b']).sort(byLength) : [''])

/**
 * The reader's pieces against the wanted ones: the shortest string that is in one star and not in the other.
 * If L* ⊄ P* then some piece of L is outside P*, and no longer than the string it is in; the same the other
 * way round. So looking at the pieces themselves is an exact check.
 */
export function starDifference(mine: readonly string[], want: readonly string[]): { word: string; mine: boolean } | null {
  const wrong = [...mine.filter((w) => !inStar(w, want)).map((word) => ({ word, mine: true })), ...want.filter((w) => !inStar(w, mine)).map((word) => ({ word, mine: false }))]
  return wrong.sort((a, b) => byLength(a.word, b.word))[0] ?? null
}
/** Pieces that the others already make. */
export const spare = (mine: readonly string[]) => mine.filter((w) => inStar(w, mine.filter((x) => x !== w)))

/** The set a reader typed, or what is wrong with it. ∅ is written as nothing or ∅. */
export function readSet(text: string, most: number, longest: number, special: boolean): string[] | string {
  const t = text.toLowerCase().replace(/[{}\s]/g, '')
  if (t === '' || t === '∅') return special ? [] : 'Write at least one string.'
  const parts = t.split(',').filter((w) => w !== '').map((w) => (w === 'ε' ? '' : w))
  if (parts.some((w) => !/^[a-z0-9]*$/.test(w))) return 'Use letters or digits, with commas between the strings.'
  if (!special && parts.includes('')) return 'ε is always in L*, so it is not needed as a piece.'
  if (parts.some((w) => w.length > longest)) return `Keep each string to ${longest} symbols.`
  const set = setOf(parts)
  return set.length > most ? `Use at most ${most} strings.` : set
}

/** Strings that never hold a run that is too long, grown one symbol at a time. */
export const GROWS = {
  no11: { name: 'no 11', letters: '01', bad: ['11'], upTo: 5, how: 'A 0 may follow every string. A 1 may follow only a string that does not end in 1.', rule: 'xₙ = xₙ₋₁ + xₙ₋₂' },
  no111: { name: 'no 111', letters: '01', bad: ['111'], upTo: 4, how: 'A 0 may follow every string. A 1 may follow unless the string already ends in 11.', rule: 'xₙ = xₙ₋₁ + xₙ₋₂ + xₙ₋₃' },
  noTwin: { name: 'no equal neighbours, a b c', letters: 'abc', bad: ['aa', 'bb', 'cc'], upTo: 3, how: 'Any symbol may follow except the last one, so every string grows in two ways.', rule: 'xₙ = 2xₙ₋₁' },
  no01: { name: 'no 01', letters: '01', bad: ['01'], upTo: 5, how: 'After a 0 only 0 can follow. So every good string is some 1s, then some 0s.', rule: 'xₙ = n + 1' },
  noAB: { name: 'no ab, over a, b, c', letters: 'abc', bad: ['ab'], upTo: 3, how: 'Three symbols may follow. Then take away the strings that now end in ab: a good string, then ab.', rule: 'xₙ = 3xₙ₋₁ − xₙ₋₂' },
  alternate: { name: 'no equal neighbours, over a, b', letters: 'ab', bad: ['aa', 'bb'], upTo: 5, how: 'Only the other symbol may follow, so the first symbol decides the whole string.', rule: 'xₙ = 2' },
} as const
export type Grow = keyof typeof GROWS
export function growRows(id: Grow): { s: string; ok: boolean }[][] {
  const g = GROWS[id]
  const rows: { s: string; ok: boolean }[][] = [[{ s: '', ok: true }]]
  for (let n = 1; n <= g.upTo; n++) rows.push(rows[n - 1].filter((w) => w.ok).flatMap((w) => [...g.letters].map((c) => ({ s: w.s + c, ok: !g.bad.some((b) => (w.s + c).endsWith(b)) }))))
  return rows
}
