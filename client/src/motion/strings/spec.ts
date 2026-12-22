/*
  Nexora Motion, strings and languages: the data behind one figure in a lesson
  (content/gate-notes/<subject>/strings/<name>.json, embedded with
  :::strings{spec="name"}). The notes build checks every file with
  `stringsSpecProblems`; the guide is docs/ui/strings-figures.md.
*/
import { LAWS, type LawId, type Sets } from './laws.ts'
import { GROWS, READINGS, spare, type Grow, type Lengths, type Reading } from './rules.ts'

interface Base {
  title: string
  /** One line under the drawing: how to read it, or what to notice. */
  hint?: string
}
export type StringsSpec = Base &
  (
    | { kind: 'language'; reading: Reading }
    | { kind: 'parts'; word: string }
    | { kind: 'join'; a: string[]; b: string[] }
    | { kind: 'dials'; i: number; j: number }
    | { kind: 'cut'; pieces: string[]; tries: string[] }
    | { kind: 'powers'; lengths: Lengths }
    | { kind: 'laws'; laws: LawId[]; sets?: Partial<Sets> }
    | { kind: 'choose'; word: string }
    | { kind: 'grow'; start: Grow }
    | { kind: 'make'; ask: string; clue?: string; want: string[] }
  )
export type StringsKind = StringsSpec['kind']

/** What a reader (and an author) can set. Everything inside these limits fits a phone. */
export const LIMITS = { word: 6, pieces: 4, piece: 4, set: 4, setWord: 3, input: 12, dial: 5, every: 4, first: 2, choose: 5, lawSet: 3, lawWord: 2 }

const FIELDS: Record<StringsKind, string[]> = { language: ['reading'], parts: ['word'], join: ['a', 'b'], dials: ['i', 'j'], cut: ['pieces', 'tries'], powers: ['lengths'], laws: ['laws', 'sets'], choose: ['word'], grow: ['start'], make: ['ask', 'clue', 'want'] }
const str = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max
const letters = (v: unknown, max: number, min = 1) => typeof v === 'string' && new RegExp(`^[a-z0-9]{${min},${max}}$`).test(v)
const whole = (v: unknown, lo: number, hi: number) => Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi
const list = (v: unknown, n: number, ok: (w: unknown) => boolean) => Array.isArray(v) && v.length <= n && new Set(v).size === v.length && v.every(ok)

export function stringsSpecProblems(v: unknown): string[] {
  if (!v || typeof v !== 'object') return ['must be an object']
  const s = v as StringsSpec
  if (!FIELDS[s.kind]) return [`kind must be one of ${Object.keys(FIELDS).join(' | ')}`]
  const out: string[] = []
  for (const k of Object.keys(s)) if (!['title', 'hint', 'kind', ...FIELDS[s.kind]].includes(k)) out.push(`unknown field "${k}"`)
  if (!str(s.title, 80)) out.push('title is required (at most 80 characters)')
  if (s.hint !== undefined && !str(s.hint, 160)) out.push('hint must be at most 160 characters')
  if (s.kind === 'language' && !Object.hasOwn(READINGS, s.reading)) out.push(`reading must be one of ${Object.keys(READINGS).join(' | ')}`)
  if (s.kind === 'parts' && !letters(s.word, LIMITS.word)) out.push(`word must be 1 to ${LIMITS.word} letters or digits`)
  if (s.kind === 'join') for (const k of ['a', 'b'] as const) if (!list(s[k], LIMITS.set, (w) => letters(w, LIMITS.setWord, 0))) out.push(`${k} must list at most ${LIMITS.set} different strings of at most ${LIMITS.setWord} symbols`)
  if (s.kind === 'dials' && !(whole(s.i, 0, LIMITS.dial) && whole(s.j, 0, LIMITS.dial))) out.push(`i and j must be 0 to ${LIMITS.dial}`)
  if (s.kind === 'cut') {
    if (!s.pieces?.length || !list(s.pieces, LIMITS.pieces, (w) => letters(w, LIMITS.piece))) out.push(`pieces must list 1 to ${LIMITS.pieces} different strings of 1 to ${LIMITS.piece} symbols`)
    if (!s.tries?.length || !list(s.tries, 5, (w) => letters(w, LIMITS.input))) out.push(`tries must list 1 to 5 strings of at most ${LIMITS.input} symbols`)
  }
  if (s.kind === 'powers' && !(whole(s.lengths?.first, 1, LIMITS.first) && whole(s.lengths.every, 0, LIMITS.every) && typeof s.lengths.eps === 'boolean')) out.push(`lengths needs first (1 to ${LIMITS.first}), every (0 to ${LIMITS.every}) and eps`)
  if (s.kind === 'laws' && !(s.laws?.length && new Set(s.laws).size === s.laws.length && s.laws.every((l) => typeof l === 'string' && Object.hasOwn(LAWS, l)))) out.push(`laws must list different ones of ${Object.keys(LAWS).join(' | ')}`)
  if (s.kind === 'laws' && s.sets !== undefined && !Object.entries(s.sets).every(([k, w]) => 'LMN'.includes(k) && list(w, LIMITS.lawSet, (x) => letters(x, LIMITS.lawWord, 0)))) out.push(`sets must give L, M or N at most ${LIMITS.lawSet} different strings of at most ${LIMITS.lawWord} symbols`)
  if (s.kind === 'grow' && !Object.hasOwn(GROWS, s.start)) out.push(`start must be one of ${Object.keys(GROWS).join(' | ')}`)
  if (s.kind === 'choose' && !letters(s.word, LIMITS.choose)) out.push(`word must be 1 to ${LIMITS.choose} letters or digits`)
  if (s.kind === 'make') {
    if (!str(s.ask, 200)) out.push('ask is required (at most 200 characters)')
    if (s.clue !== undefined && !str(s.clue, 160)) out.push('clue must be at most 160 characters')
    if (!s.want?.length || !list(s.want, LIMITS.pieces, (w) => letters(w, LIMITS.piece))) out.push(`want must list 1 to ${LIMITS.pieces} pieces`)
    else if (spare(s.want).length) out.push(`want has a spare piece: ${spare(s.want).join(', ')}`)
  }
  return out
}
