/*
  Nexora Motion, decide: the rules behind the undecidability figures, with no
  drawing. Listing strings, the diagonal, prime-power codes, a Turing machine
  with a step limit, what a reduction lets you conclude, machines assembled
  around M and w, and Post's dominoes. Node uses it too (tests/decide.test.js).
*/

/* ------------------------------------------------------ strings and rows */

/** The first `count` strings over `sigma`: by length, then alphabetically. */
export function shortlex(sigma: string[], count: number): string[] {
  const out = ['']
  for (let i = 0; out.length < count; i++) for (const c of sigma) out.push(out[i] + c)
  return out.slice(0, count)
}

/** The language that disagrees with row i at place i. */
export const diagonal = (rows: boolean[][]): boolean[] => rows.map((r, i) => !r[i])

/* ---------------------------------------------------- prime-power codes */

export const PRIMES = [2, 3, 5, 7, 11, 13]

/** Exponents of 2, 3, 5, … in n, up to its largest prime; null when a prime past the list is needed. */
export function exponents(n: number): number[] | null {
  const out: number[] = []
  for (const p of PRIMES) {
    if (n === 1) return out
    let e = 0
    while (n % p === 0) {
      n /= p
      e++
    }
    out.push(e)
  }
  return n === 1 ? out : null
}

export type Decoded = { ok: true; word: string; exps: number[] } | { ok: false; exps: number[] | null; why: 'one' | 'gap' | 'letter'; prime?: number; exp?: number }

/** The string whose code is n: the exponent of the i-th prime names the i-th letter. */
export function decodeWord(n: number, code: Record<string, number>): Decoded {
  if (n <= 1) return { ok: false, exps: [], why: 'one' }
  const exps = exponents(n)
  if (!exps) return { ok: false, exps, why: 'gap' }
  let word = ''
  for (let i = 0; i < exps.length; i++) {
    if (!exps[i]) return { ok: false, exps, why: 'gap', prime: PRIMES[i] }
    const c = Object.keys(code).find((k) => code[k] === exps[i])
    if (!c) return { ok: false, exps, why: 'letter', prime: PRIMES[i], exp: exps[i] }
    word += c
  }
  return { ok: true, word, exps }
}

/* ------------------------------------------------------ Turing machines */

export const BLANK = '␣'

export interface TuringMachine {
  start: string
  states: string[]
  /** delta["state symbol"] = [state, symbol, 'L' | 'R']. A missing move halts. */
  delta: Record<string, [string, string, 'L' | 'R']>
}

export interface Config {
  state: string
  tape: Record<number, string>
  head: number
}

/** The configurations of a run, the first one included, for at most `limit` moves. */
export function runTM(m: TuringMachine, w: string, limit: number): { configs: Config[]; halted: boolean } {
  let c: Config = { state: m.start, tape: Object.fromEntries([...w].map((s, i) => [i, s])), head: 0 }
  const configs = [c]
  for (let k = 0; k < limit; k++) {
    const mv = m.delta[`${c.state} ${c.tape[c.head] ?? BLANK}`]
    if (!mv) return { configs, halted: true }
    c = { state: mv[0], tape: { ...c.tape, [c.head]: mv[1] }, head: c.head + (mv[2] === 'R' ? 1 : -1) }
    configs.push(c)
  }
  return { configs, halted: !m.delta[`${c.state} ${c.tape[c.head] ?? BLANK}`] }
}

/** Does M make at least k moves on w? */
export const lasts = (m: TuringMachine, w: string, k: number) => runTM(m, w, k).configs.length > k

/* ----------------------------------------------------------- reductions */

export const FACTS = ['B decidable', 'B RE', 'A undecidable', 'A not RE', 'A decidable', 'B undecidable'] as const
export type Fact = (typeof FACTS)[number]

/** What a known fact gives through A ≤ B: easy comes back to A, hard goes on to B, the rest gives nothing. */
export function conclude(f: Fact): { gives: string | null; way: 'back' | 'on' } {
  const [side, ...rest] = f.split(' ')
  const hard = rest.join(' ') !== 'decidable' && rest.join(' ') !== 'RE'
  const useful = side === 'B' ? !hard : hard
  return { gives: useful ? `${side === 'A' ? 'B' : 'A'} ${rest.join(' ')}` : null, way: side === 'A' ? 'on' : 'back' }
}

/* ------------------------------------- a machine assembled around M, w */

export const PARTS = { erase: 'Erase x', runw: 'Run M on w', runx: 'Run M on x', accept: 'Accept', reject: 'Reject' } as const
export type Part = keyof typeof PARTS

/** What the assembled machine does on x, given whether M halts on w and on x. */
export function behave(parts: Part[], haltsOnW: boolean, haltsOnX: boolean): 'accepts' | 'rejects' | 'loops' {
  for (const p of parts) {
    if (p === 'runw' && !haltsOnW) return 'loops'
    if (p === 'runx' && !haltsOnX) return 'loops'
    if (p === 'accept') return 'accepts'
    if (p === 'reject') return 'rejects'
  }
  return 'rejects'
}

/** The first case in which N does not do its job (accept every x exactly when M halts on w), or null.
    After "Erase x" the tape is empty, so "Run M on x" then means x = ε; the case x still covers it. */
export function wrongCase(parts: Part[]): { w: boolean; x: boolean; does: 'accepts' | 'rejects' | 'loops' } | null {
  for (const w of [true, false])
    for (const x of [true, false]) {
      const does = behave(parts, w, x)
      if ((does === 'accepts') !== w) return { w, x, does }
    }
  return null
}

/* ----------------------------------------------- Post's correspondence */

export type Tile = [string, string]

export const rowsOf = (tiles: Tile[], seq: number[]): [string, string] => [seq.map((i) => tiles[i][0]).join(''), seq.map((i) => tiles[i][1]).join('')]

/** The rows can still agree: one is a beginning of the other. */
export const agrees = ([t, b]: [string, string]) => t.startsWith(b) || b.startsWith(t)

/** The first place where the rows differ, or -1. */
export function clash([t, b]: [string, string]): number {
  for (let i = 0; i < Math.min(t.length, b.length); i++) if (t[i] !== b[i]) return i
  return -1
}

/** The shortest match, by breadth-first search over what sticks out; null when none is found within `max` tiles. */
export function findMatch(tiles: Tile[], max: number): number[] | null {
  const seen = new Set<string>()
  let layer: number[][] = [[]]
  for (let k = 0; k < max && layer.length; k++) {
    const next: number[][] = []
    for (const seq of layer)
      for (let i = 0; i < tiles.length; i++) {
        const s = [...seq, i]
        const r = rowsOf(tiles, s)
        if (!agrees(r)) continue
        if (r[0].length === r[1].length) return s
        const over = r[0].length > r[1].length ? `t${r[0].slice(r[1].length)}` : `b${r[1].slice(r[0].length)}`
        if (seen.has(over)) continue
        seen.add(over)
        next.push(s)
      }
    layer = next
  }
  return null
}

/** The number of the pair (a, b) when pairs are listed by their sum, and by a within one sum. (0, 0) is number 0. */
export const pairNumber = (a: number, b: number) => ((a + b) * (a + b + 1)) / 2 + a
