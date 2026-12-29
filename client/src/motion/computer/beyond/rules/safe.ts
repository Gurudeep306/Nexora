/*
  Computer Organisation, beyond, 16-04: numbers that survive a fault. A byte with check bits that repair one wrong bit and
  notice two, and four drives that work as one (RAID 0, 1, 5 and 6). No drawing here.
*/

/* ------------------------------------------------- one byte with check bits */

/** Places 1 to 12 as Hamming numbered them, with the check bits at 1, 2, 4 and 8; place 0 makes the whole even. */
export const PLACES = 13
const DATA = [3, 5, 6, 7, 9, 10, 11, 12]
export const isCheck = (place: number) => !DATA.includes(place)
/** A byte as thirteen bits. */
export function guard(byte: number): number[] {
  const w = Array<number>(PLACES).fill(0)
  DATA.forEach((p, i) => { w[p] = (byte >> (7 - i)) & 1 })
  for (const c of [1, 2, 4, 8]) w[c] = w.reduce((n, b, p) => (p !== c && p & c ? n ^ b : n), 0)
  w[0] = w.reduce((n, b) => n ^ b, 0)
  return w
}
/** What the memory controller finds: the failed checks spell the place, and the bit over all says if the count of faults is odd. */
export function inspect(word: number[]): { spelled: number; odd: boolean; verdict: 'good' | 'repaired' | 'noticed'; byte: number | null } {
  const spelled = word.reduce((n, b, p) => (b ? n ^ p : n), 0)
  const odd = word.reduce((n, b) => n ^ b, 0) === 1
  const read = (w: number[]) => DATA.reduce((n, p) => (n << 1) | w[p], 0)
  if (!spelled && !odd) return { spelled, odd, verdict: 'good', byte: read(word) }
  if (!odd || spelled >= PLACES) return { spelled, odd, verdict: 'noticed', byte: null }
  return { spelled, odd, verdict: 'repaired', byte: read(word.map((b, p) => (p === spelled ? 1 - b : b))) }
}

/* ------------------------------------------------------- four drives as one */

export type Level = 0 | 1 | 5 | 6
export const DRIVES = 4
export const STRIPES = 4
export const WORD = 'HOLIDAYS'
export type Piece = { kind: 'data'; i: number } | { kind: 'copy'; i: number } | { kind: 'P' | 'Q' } | null

/** What lies on drive d in stripe r. Pieces after the end of the word are empty but count as zero. */
export function piece(level: Level, d: number, r: number): Piece {
  if (level === 0) return { kind: 'data', i: r * 4 + d }
  if (level === 1) return { kind: d % 2 ? 'copy' : 'data', i: r * 2 + (d >> 1) }
  const p = DRIVES - 1 - r
  if (d === p) return { kind: 'P' }
  const q = (p + 1) % DRIVES
  if (level === 6 && d === q) return { kind: 'Q' }
  const others = [0, 1, 2, 3].filter((x) => x !== p && (level === 5 || x !== q))
  return { kind: 'data', i: r * others.length + others.indexOf(d) }
}
/** How many pieces of data fit on the four drives. */
export const room = (level: Level) => ({ 0: 16, 1: 8, 5: 12, 6: 8 })[level]
/** Drives that may be lost without a loss, whichever they are. */
export const survives = (level: Level) => ({ 0: 0, 1: 1, 5: 1, 6: 2 })[level]

/** Products of bytes as RAID 6 needs them: without carries, folded back by 0x11d. */
export function times(a: number, b: number): number {
  let n = 0
  for (let x = a, y = b; y; y >>= 1) { if (y & 1) n ^= x; x = x & 0x80 ? ((x << 1) ^ 0x11d) & 0xff : x << 1 }
  return n
}
const over = (a: number, b: number) => { for (let x = 0; x < 256; x++) if (times(b, x) === a) return x; return 0 }
const weight = (k: number) => (k ? 2 : 1)
const letter = (i: number) => (i < WORD.length ? WORD.charCodeAt(i) : 0)

/** The bytes on a drive that was never damaged. */
export function written(level: Level, d: number, r: number): number {
  const p = piece(level, d, r)
  if (!p) return 0
  if (p.kind === 'data' || p.kind === 'copy') return letter(p.i)
  const data = [0, 1, 2, 3].map((x) => piece(level, x, r)).flatMap((q) => (q?.kind === 'data' ? [letter(q.i)] : []))
  return data.reduce((n, v, k) => n ^ (p.kind === 'P' ? v : times(v, weight(k))), 0)
}
/** One stripe, worked out from the drives that are left; null where nobody can know any more. */
export function restore(level: Level, r: number, good: boolean[]): (number | null)[] {
  const all = [0, 1, 2, 3]
  const have = all.map((d) => (good[d] ? written(level, d, r) : null))
  if (level === 0) return have
  if (level === 1) return have.map((v, d) => v ?? have[d ^ 1])
  const missing = all.filter((d) => !good[d])
  if (missing.length > survives(level)) return have
  const at = (kind: 'P' | 'Q') => all.find((d) => piece(level, d, r)?.kind === kind)!
  const data = all.filter((d) => piece(level, d, r)?.kind === 'data')
  const v = [...have]
  const lost = data.filter((d) => v[d] === null)
  const sum = (kind: 'P' | 'Q') => data.reduce((n, d, k) => (v[d] === null ? n : n ^ (kind === 'P' ? v[d]! : times(v[d]!, weight(k)))), 0)
  if (lost.length === 1) {
    const [d] = lost
    v[d] = v[at('P')] !== null ? v[at('P')]! ^ sum('P') : over(v[at('Q')]! ^ sum('Q'), weight(data.indexOf(d)))
  } else if (lost.length === 2) {
    // Two unknown pieces, two sums: P = a + b and Q = a + 2b.
    const [p, q] = [v[at('P')]! ^ sum('P'), v[at('Q')]! ^ sum('Q')]
    v[lost[1]] = over(p ^ q, 3)
    v[lost[0]] = p ^ v[lost[1]]!
  }
  for (const kind of level === 6 ? (['P', 'Q'] as const) : (['P'] as const)) v[at(kind)] ??= sum(kind)
  return v
}
/** The drives after somebody pulled some out and pushed new ones in: which are there, and which hold what they should. */
export interface Bay { inside: boolean[]; good: boolean[]; /** Letters that nobody can work out any more. */ lost: boolean[] }
export const fullBay = (): Bay => ({ inside: [true, true, true, true], good: [true, true, true, true], lost: Array(WORD.length).fill(false) })
/** The word as it can be read now: its byte, and whether it had to be worked out. */
export function readWord(level: Level, bay: Bay): { byte: number | null; worked: boolean; d: number; r: number }[] {
  return Array.from({ length: WORD.length }, (_, i) => {
    for (let r = 0; r < STRIPES; r++) for (let d = 0; d < DRIVES; d++) {
      const p = piece(level, d, r)
      if (p?.kind === 'data' && p.i === i) return { byte: bay.lost[i] ? null : restore(level, r, bay.good)[d], worked: !bay.good[d], d, r }
    }
    throw new Error(`no place for ${i}`)
  })
}
export function pull(level: Level, bay: Bay, d: number): Bay {
  const next = { ...bay, inside: bay.inside.map((v, k) => v && k !== d), good: bay.good.map((v, k) => v && k !== d) }
  return { ...next, lost: readWord(level, next).map((w) => w.byte === null) }
}
/** A new, empty drive: filled from the others, if they still know enough. */
export function insert(level: Level, bay: Bay, d: number): Bay {
  const inside = bay.inside.map((v, k) => v || k === d)
  const can = Array.from({ length: STRIPES }, (_, r) => restore(level, r, bay.good)[d]).every((v) => v !== null)
  return { ...bay, inside, good: bay.good.map((v, k) => v || (k === d && can)) }
}
