/*
  State machines as tables: the detector of a pattern, and which states of a
  machine are the same. Plain rules, no React: the notes build checks the
  figure files with them, and tests/chip-figures.test.js holds them against a
  second program (content/gate-notes/_checks/dl/_chip_vectors.py).
*/
import type { Arrow } from './places.ts'

/* ---- finding a pattern in a stream of bits */
/** The state in which nothing of the pattern is held. */
export const NONE = '–'
export interface Detector { pattern: string; moore: boolean; overlap: boolean; /** What is held of the pattern, the empty one first. */ states: string[] }
export interface Step { to: string; out: string; hit: boolean; /** What is held together with the new bit, and then struck from the left until it is a beginning of the pattern. */ tried: string[] }

export const PATTERN = /^[01]{2,5}$/
export function detector(pattern: string, moore: boolean, overlap: boolean): Detector {
  if (!PATTERN.test(pattern)) throw new Error('A pattern of two to five bits, such as 101.')
  return { pattern, moore, overlap, states: [NONE, ...Array.from({ length: pattern.length - (moore ? 0 : 1) }, (_, i) => pattern.slice(0, i + 1))] }
}
/** What a Moore machine shows while it stands in this state. */
export const shows = (d: Detector, state: string) => (d.moore ? (state === d.pattern ? '1' : '0') : '')
export function step(d: Detector, state: string, x: string): Step {
  const held = state === NONE || (state === d.pattern && !d.overlap) ? '' : state
  const word = held + x
  const hit = word === d.pattern
  const tried = [word]
  // A Mealy machine has no state for the whole pattern: it says 1 on the way and goes on with what is left.
  let rest = hit && !d.moore ? (d.overlap ? word.slice(1) : '') : word
  if (rest !== word) tried.push(rest)
  while (rest && !d.pattern.startsWith(rest)) { rest = rest.slice(1); tried.push(rest) }
  // Again complete at once, as 111 is after one more 1.
  return { to: rest || NONE, out: d.moore ? '' : hit ? '1' : '0', hit: hit || (d.moore && rest === d.pattern), tried }
}
export const ways = (d: Detector): Arrow[] => d.states.flatMap((from) => ['0', '1'].map((x) => { const s = step(d, from, x); return { from, to: s.to, x, out: s.out } }))
/** A whole tape: the states before each bit and after the last one, and where the pattern was complete. */
export function run(d: Detector, tape: string): { states: string[]; hits: number[] } {
  const states = [NONE]
  const hits: number[] = []
  ;[...tape].forEach((x, i) => { const s = step(d, states[i], x); states.push(s.to); if (s.hit) hits.push(i) })
  return { states, hits }
}

/* ---- which states are the same */
export interface Table { moore: boolean; names: string[]; /** Next states for x = 0 and x = 1, as places in `names`. */ to: [number, number][]; /** Mealy "01": the outputs for x = 0 and x = 1. Moore "1". */ out: string[] }
/** Mealy "A D0 B1", Moore "A1 B E": one line for every state. */
export function tableOf(rows: string[]): Table {
  const parts = rows.map((r) => r.trim().split(/\s+/))
  const moore = /\d/.test(parts[0]?.[0] ?? '')
  const names = parts.map((p) => p[0]?.[0] ?? '')
  const good = moore ? /^[A-Z][01] [A-Z] [A-Z]$/ : /^[A-Z] [A-Z][01] [A-Z][01]$/
  if (rows.length < 2 || rows.length > 9 || new Set(names).size < rows.length || parts.some((p) => !good.test(p.join(' ')) || !names.includes(p[1][0]) || !names.includes(p[2][0]))) throw new Error('Two to nine states, each as "A D0 B1" (Mealy) or "A1 B E" (Moore)')
  return { moore, names, to: parts.map((p) => [names.indexOf(p[1][0]), names.indexOf(p[2][0])]), out: parts.map((p) => (moore ? p[0][1] : p[1][1] + p[2][1])) }
}
/** Blocks are numbered in the order in which their first states stand. */
const number = (keys: string[]) => { const seen = [...new Set(keys)]; return keys.map((k) => seen.indexOf(k)) }
/** The block of every state after each round; the first list goes by the outputs alone, and the last one splits no more. */
export function rounds(t: Table): number[][] {
  const all = [number(t.out)]
  for (;;) {
    const p = all.at(-1)!
    const q = number(t.to.map(([a, b], i) => `${p[i]} ${p[a]} ${p[b]}`))
    if (Math.max(...q) === Math.max(...p)) return all
    all.push(q)
  }
}
/** The shortest inputs after which two states have shown different outputs; null when there are none. */
export function apart(t: Table, i: number, j: number): string | null {
  const seen = new Set([`${i} ${j}`])
  let line: [number, number, string][] = [[i, j, '']]
  while (line.length) {
    if (t.moore) { const hit = line.find(([a, b]) => t.out[a] !== t.out[b]); if (hit) return hit[2] }
    else for (const [a, b, w] of line) for (const x of [0, 1]) if (t.out[a][x] !== t.out[b][x]) return w + x
    line = line.flatMap(([a, b, w]) => [0, 1].map((x): [number, number, string] => [t.to[a][x], t.to[b][x], w + x])).filter(([a, b]) => a !== b && !seen.has(`${a} ${b}`) && !!seen.add(`${a} ${b}`))
  }
  return null
}
/** What the machine answers to these inputs from this state on. */
export function answers(t: Table, from: number, word: string): string {
  let s = from
  let out = t.moore ? t.out[s] : ''
  for (const x of word) { if (!t.moore) out += t.out[s][+x]; s = t.to[s][+x]; if (t.moore) out += t.out[s] }
  return out
}
/** One state for each block, under the name of its first state. */
export function merged(t: Table): Table {
  const p = rounds(t).at(-1)!
  const heads = [...new Set(p)].map((b) => p.indexOf(b))
  return { moore: t.moore, names: heads.map((h) => t.names[h]), to: heads.map((h) => [p[t.to[h][0]], p[t.to[h][1]]]), out: heads.map((h) => t.out[h]) }
}
export const arrowsOf = (t: Table): Arrow[] => t.names.flatMap((from, i) => [0, 1].map((x) => ({ from, to: t.names[t.to[i][x]], x: String(x), out: t.moore ? '' : t.out[i][x] })))

/* ---- the figure files */
export interface DetectorSpec { kind: 'detector'; title: string; hint?: string; patterns: string[]; /** What arrives while the figure plays by itself. */ tape: string }
export interface MergeSpec { kind: 'twins'; title: string; hint?: string; machines: { name: string; rows: string[] }[] }
const fields = (v: object, known: string[]) => Object.keys(v).filter((k) => !['kind', 'title', 'hint', ...known].includes(k)).map((k) => `there is no field “${k}”`).concat('title' in v && v.title ? [] : ['title is missing'])
export function detectorProblems(v: unknown): string[] {
  const s = v as DetectorSpec
  const out = fields(s, ['patterns', 'tape'])
  if (!s.patterns?.length || s.patterns.some((p) => !PATTERN.test(p))) out.push('patterns: each of two to five bits')
  if (!/^[01]{4,40}$/.test(s.tape ?? '')) out.push('tape: 4 to 40 bits')
  return out
}
export function mergeProblems(v: unknown): string[] {
  const s = v as MergeSpec
  const out = fields(s, ['machines'])
  if (!s.machines?.length) out.push('machines is missing')
  for (const m of s.machines ?? []) try { tableOf(m.rows) } catch (e) { out.push(`${m.name}: ${(e as Error).message}`) }
  return out
}
