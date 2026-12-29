/*
  Numbers as machines hold them (docs/ui/chip-figures.md, Digital Logic chapter 1).
  Every value on the screen comes from here; numbers small enough to be exact in
  a double. No React: the notes build loads it in Node, and
  content/gate-notes/_checks/dl/_numbers.py answers the same questions.
*/
export type Show = 'wheels' | 'groups' | 'point' | 'signed' | 'float' | 'ieee' | 'add' | 'disc' | 'hamming' | 'digits' | 'booth'
export const SHOWS: Show[] = ['wheels', 'groups', 'point', 'signed', 'float', 'ieee', 'add', 'disc', 'hamming', 'digits', 'booth']
export interface NumberSpec { kind: 'number'; title: string; hint?: string; show: Show; /** What it begins with, by the names of the view. */ start?: Record<string, number | string> }

export const GLYPH = '0123456789ABCDEF'
export const bitsOf = (v: number, n: number) => { let s = ''; for (let i = n - 1; i >= 0; i--) s += Math.floor(v / 2 ** i) % 2; return s }
export const valueOf = (bits: string, base = 2) => [...bits].reduce((s, d) => s * base + GLYPH.indexOf(d), 0)
/** A number in short, with a real minus and thin groups. */
export const show = (v: number): string => {
  if (Object.is(v, -0)) return '−0'
  if (!Number.isFinite(v)) return Number.isNaN(v) ? 'NaN' : v > 0 ? '∞' : '−∞'
  return String(v).replace('-', '−')
}

/* ------------------------------------------------------------------ wheels */
export const digits = (v: number, base: number, n: number) => { const out: number[] = []; for (let i = 0; i < n; i++) { out.unshift(v % base); v = Math.floor(v / base) } return out }
export const worthOf = (ds: number[], base: number) => ds.reduce((s, d) => s * base + d, 0)
/** One count up or down; `rolled`: how many wheels went past their last digit and pushed the next one. */
export function count(ds: number[], base: number, by: 1 | -1): { ds: number[]; rolled: number } {
  const out = [...ds]
  let rolled = 0
  for (let i = out.length - 1; i >= 0; i--) {
    const d = out[i] + by
    if (d >= 0 && d < base) { out[i] = d; break }
    out[i] = by > 0 ? 0 : base - 1
    rolled++
  }
  return { ds: out, rolled }
}

/* ------------------------------------------------------------------ groups */
export interface Group { /** Its bits, with the added zeros. */ bits: string; digit: string; /** How many of them were added in front or behind. */ front: number; back: number; from: number }
/** Bits cut into groups of `k` from the point outwards; `after`: how many bits stand after the point. */
export function groups(bits: string, after: number, k: number): { whole: Group[]; part: Group[] } {
  const cut = bits.length - after
  const whole: Group[] = []
  for (let end = cut; end > 0; end -= k) { const b = bits.slice(Math.max(0, end - k), end); whole.unshift({ bits: b.padStart(k, '0'), digit: GLYPH[valueOf(b)], front: k - b.length, back: 0, from: Math.max(0, end - k) }) }
  const part: Group[] = []
  for (let at = cut; at < bits.length; at += k) { const b = bits.slice(at, at + k); part.push({ bits: b.padEnd(k, '0'), digit: GLYPH[valueOf(b.padEnd(k, '0'))], front: 0, back: k - b.length, from: at }) }
  return { whole, part }
}
export const written = (g: { whole: Group[]; part: Group[] }) => (g.whole.map((x) => x.digit).join('') || '0') + (g.part.length ? '.' + g.part.map((x) => x.digit).join('') : '')

/* ------------------------------------------------------------------- point */
export const fixed = (bits: string, after: number) => valueOf(bits) / 2 ** after
export const reach = (n: number, after: number) => ({ step: 2 ** -after, max: (2 ** n - 1) / 2 ** after })
/** The nearest number that fits. */
export const fits = (x: number, n: number, after: number) => Math.max(0, Math.min(2 ** n - 1, Math.round(x * 2 ** after)))

/* ------------------------------------------------------------------ signed */
export type Reading = 'unsigned' | 'size' | 'ones' | 'twos' | 'excess'
export const READINGS: Record<Reading, string> = { unsigned: 'no sign', size: 'sign and size', ones: "1's complement", twos: "2's complement", excess: 'excess 8' }
export function reading(bits: string, how: Reading): number {
  const n = bits.length
  const v = valueOf(bits)
  const neg = bits[0] === '1'
  if (how === 'unsigned') return v
  if (how === 'excess') return v - 2 ** (n - 1)
  if (how === 'twos') return neg ? v - 2 ** n : v
  if (how === 'ones') return neg ? -(2 ** n - 1 - v) : v
  return neg ? -(v - 2 ** (n - 1)) : v
}
export const flip = (bits: string) => [...bits].map((b) => (b === '1' ? '0' : '1')).join('')

/* ------------------------------------------------------------------- float */
/** A small float: sign, `e` exponent bits with their bias, `f` fraction bits; the ends of the exponent as in IEEE-754. */
export interface Tiny { what: 'zero' | 'denormal' | 'normal' | 'infinite' | 'nan'; value: number; E: number; gap: number }
export function tiny(bits: string, e: number, f: number): Tiny {
  const sign = bits[0] === '1' ? -1 : 1
  const field = valueOf(bits.slice(1, 1 + e))
  const frac = valueOf(bits.slice(1 + e))
  const bias = 2 ** (e - 1) - 1
  const E = (field || 1) - bias
  const gap = 2 ** (E - f)
  if (field === 2 ** e - 1) return { what: frac ? 'nan' : 'infinite', value: frac ? NaN : sign * Infinity, E, gap: NaN }
  return { what: field ? 'normal' : frac ? 'denormal' : 'zero', value: sign * ((field ? 2 ** f : 0) + frac) * gap, E, gap }
}
/** All finite numbers of the format from 0 up. */
export const every = (e: number, f: number) => Array.from({ length: (2 ** e - 1) * 2 ** f }, (_, v) => tiny('0' + bitsOf(v, e + f), e, f).value)

/* -------------------------------------------------------------------- ieee */
const eye = new DataView(new ArrayBuffer(4))
export const toBits = (x: number) => { eye.setFloat32(0, x); return bitsOf(eye.getUint32(0), 32) }
export const ofBits = (bits: string) => tiny(bits, 8, 23)
export const hex = (bits: string) => (bits.match(/.{4}/g) ?? []).map((b) => GLYPH[valueOf(b)]).join('')

/* --------------------------------------------------------------------- add */
/** Two floats with 4 fraction bits, 1.ffff × 2^E, added or subtracted step by step. Numbers are whole multiples of 2^(E−7): the 4 bits, then G, R and S. */
export interface Sum { d: number; big: number; small: number; /** Something was lost beyond S, so S stays 1. */ lost: boolean; raw: number; shift: number; norm: number; E: number; up: boolean; tie: boolean; out: { sign: 1 | -1; frac: number; E: number } | null; exact: number; value: number; swapped: boolean; minus: boolean }
export function addition(a: { m: number; E: number }, b: { m: number; E: number }, minus: boolean): Sum {
  const swapped = b.E > a.E || (b.E === a.E && b.m > a.m)
  const [x, y] = swapped ? [b, a] : [a, b]
  const d = x.E - y.E
  const big = x.m * 8
  const all = y.m * 8
  const kept = Math.floor(all / 2 ** d)
  const lost = kept * 2 ** d !== all
  // The sticky bit takes in all that fell out.
  const small = lost ? (kept % 2 ? kept : kept + 1) : kept
  const raw = minus ? big - small : big + small
  let [norm, shift, E] = [raw, 0, x.E]
  if (norm >= 256) { const low = norm % 2; norm = Math.floor(norm / 2); if (low && norm % 2 === 0) norm++; shift = 1; E++ }
  while (norm && norm < 128) { norm *= 2; shift--; E-- }
  const [keep, rest] = [Math.floor(norm / 8), norm % 8]
  const tie = rest === 4
  const up = rest > 4 || (tie && keep % 2 === 1)
  let m = keep + (up ? 1 : 0)
  if (m === 32) { m = 16; E++ }
  const [va, vb] = [(a.m / 16) * 2 ** a.E, (b.m / 16) * 2 ** b.E]
  const exact = minus ? va - vb : va + vb
  const sign = exact < 0 ? -1 : 1
  return { d, big, small, lost, raw, shift, norm, E, up, tie, swapped, minus, exact, out: norm ? { sign, frac: m, E } : null, value: norm ? sign * (m / 16) * 2 ** E : 0 }
}

/* -------------------------------------------------------------------- disc */
/** A disc of 16 sectors with one ring for each of its 4 bits. The eyes that read the rings never stand exactly in one line: each sees the disc a little further on. */
export const AHEAD = [0.36, 0, 0.24, 0.12]
export const gray = (v: number) => v ^ (v >> 1)
export const ungray = (g: number) => { let v = 0; for (; g; g >>= 1) v ^= g; return v }
export const onDisc = (sector: number, how: 'binary' | 'gray') => bitsOf(how === 'gray' ? gray(sector) : sector, 4)
export function seen(turn: number, how: 'binary' | 'gray'): { bits: string; sector: number; far: number } {
  const bits = AHEAD.map((a, i) => onDisc(Math.floor(turn + a) % 16, how)[i]).join('')
  const sector = how === 'gray' ? ungray(valueOf(bits)) : valueOf(bits)
  const off = Math.abs(sector - (Math.floor(turn) % 16))
  return { bits, sector, far: Math.min(off, 16 - off) }
}

/* ----------------------------------------------------------------- hamming */
/** Positions 1 to 7; the checks stand at 1, 2 and 4. */
export function hamming(data: string): string {
  const [d3, d5, d6, d7] = [...data].map(Number)
  return [d3 ^ d5 ^ d7, d3 ^ d6 ^ d7, d3, d5 ^ d6 ^ d7, d5, d6, d7].join('')
}
export const CHECKS = [1, 2, 4]
export const covers = (c: number) => [1, 2, 3, 4, 5, 6, 7].filter((p) => p & c)
export const fails = (word: string, c: number) => covers(c).reduce((s, p) => s ^ Number(word[p - 1]), 0) === 1
export const syndrome = (word: string) => CHECKS.reduce((s, c) => s + (fails(word, c) ? c : 0), 0)

/* ------------------------------------------------------------------ digits */
export type Code = 'bcd' | 'xs3'
export interface Column { a: number; b: number; carry: number; /** What the 4-bit adder gives, and its carry. */ sum: number; out: number; /** What is added to put it right: 6 or nothing in BCD, 3 more or 3 less in excess-3. */ fix: number; code: number; digit: number }
/** Two decimal numbers, digit by digit from the right, as a 4-bit adder does it. */
export function column(a: number, b: number, carry: number, code: Code): Column {
  if (code === 'bcd') {
    const t = a + b + carry
    const fix = t > 9 ? 6 : 0
    return { a, b, carry, sum: t % 16, out: t > 9 ? 1 : 0, fix, code: (t + fix) % 16, digit: (t + fix) % 16 }
  }
  const t = a + 3 + (b + 3) + carry
  const out = t > 15 ? 1 : 0
  const fix = out ? 3 : -3
  const c = (t + fix) % 16
  return { a, b, carry, sum: t % 16, out, fix, code: c, digit: c - 3 }
}
export function columnsOf(x: number, y: number, n: number, code: Code): Column[] {
  const [a, b] = [digits(x, 10, n), digits(y, 10, n)]
  const out: Column[] = []
  let carry = 0
  for (let i = n - 1; i >= 0; i--) { const c = column(a[i], b[i], carry, code); carry = c.out; out.push(c) }
  return out
}

/* ------------------------------------------------------------------- booth */
export const recoded = (q: string) => [...q].map((b, i) => Number(q[i + 1] ?? 0) - Number(b))
export interface Round { op: -1 | 0 | 1; /** A after adding, one bit wider than M so that −M always fits; then all shifted. */ mid: string; a: string; q: string; last: string }
export function booth(m: string, q: string): Round[] {
  const n = q.length
  const w = n + 1
  const M = reading(m, 'twos')
  let [a, last] = [0, '0']
  const out: Round[] = []
  for (let i = 0; i < n; i++) {
    const op = (Number(last) - Number(q[n - 1])) as -1 | 0 | 1
    a += op * M
    const mid = bitsOf(a < 0 ? a + 2 ** w : a, w)
    last = q[n - 1]
    q = mid[w - 1] + q.slice(0, -1)
    const next = mid[0] + mid.slice(0, -1)
    a = reading(next, 'twos')
    out.push({ op, mid, a: next, q, last })
  }
  return out
}
export const product = (r: Round) => reading(r.a + r.q, 'twos')

export function numberProblems(v: unknown): string[] {
  const s = v as NumberSpec
  const out = Object.keys(s).filter((k) => !['kind', 'title', 'hint', 'show', 'start'].includes(k)).map((k) => `there is no field “${k}”`)
  if (!s.title) out.push('title is missing')
  if (!SHOWS.includes(s.show)) out.push(`show is one of ${SHOWS.join(', ')}`)
  return out
}
