/*
  Nexora Motion, matching: what an author writes in machines/<name>.json with
  "kind": "matching", and the check the notes build runs on it.
*/
import { CURVE_SETS, IMAGES, LENGTH_SETS, OPS, PUMP, RELS, SET_OPS, type CurveSet, type Image, type LengthSet, type Op, type Pair, type PrefixLanguage, type PumpId, type Rel, type SetOp } from './rules.ts'
import type { Check, Closure, Deterministic, Mirror } from './frames.ts'

export const MAX_WORD = 12
export const MAX_STEP = 8
export const MAX_REPEAT = 4
export const MAX_WEIGHT = 2
export const MAX_JUMP = 4

export type Match =
  /** One signed counter over blocks. */
  | { figure: 'count'; syms: string[]; weights: number[]; op: Op; tries: string[] }
  /** Which blocks are equal, and how their arcs sit. */
  | { figure: 'pairs'; syms: string[]; pairs: Pair[] }
  /** aⁿbⁿcⁿ with one stack: choose which pair it checks. */
  | { figure: 'three'; check: Check; tries: string[] }
  /** Reverse, copy, and "not a copy". */
  | { figure: 'mirror'; tries: Record<Mirror, string[]>; start?: Mirror }
  | { figure: 'lengths'; set: LengthSet; step: number }
  | { figure: 'pump'; languages: PumpId[] }
  /** `letters` are p, a, c, b, q of S → pRq and R → aRb | c. */
  | { figure: 'tree'; repeat: number; letters?: string }
  | { figure: 'closure'; ops: Closure[] }
  /** aⁿbⁿ in step with "an even number of a’s". */
  | { figure: 'step'; tries: string[] }
  | { figure: 'overlap'; left: Rel; right: Rel; op: SetOp }
  | { figure: 'prefix'; language: PrefixLanguage; tries: string[] }
  /** aⁱbʲ with a straight or a curved condition, and one jump repeated. */
  | { figure: 'curve'; set: CurveSet; step: [number, number] }
  /** A language that passes the pumping lemma and is not context-free. */
  | { figure: 'loose'; tries: string[] }
  | { figure: 'deterministic'; ops: Deterministic[] }
  /** What a and b of aⁿbⁿ are replaced by. */
  | { figure: 'rename'; a: Image; b: Image }
  /** S → vSy | x with the first rule used again and again. */
  | { figure: 'grow'; v: string; y: string; x: string; times: number }
  /** Strings of a language and a regular filter (letters, * and |). */
  | { figure: 'sift'; from: string; words: string[]; filter: string; left: string }
  /** aⁿbⁿ with an ending of b’s cut off. */
  | { figure: 'cutoff'; n: number; least: 0 | 1 }
  /** Build it yourself: a stack job for each block. */
  | { figure: 'jobs'; ask: string; hint?: string; syms: string[]; answer: number[] }
  /** Build it yourself: two context-free languages with a given intersection. */
  | { figure: 'meet'; ask: string; hint?: string; syms: string[]; answer: [Pair[], Pair[]] }

export type MatchSpec = Match & { kind: 'matching'; title: string; hint?: string }

const str = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max
const whole = (v: unknown, lo: number, hi: number) => Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi

const FIELDS: Record<Match['figure'], string[]> = {
  count: ['syms', 'weights', 'op', 'tries'],
  pairs: ['syms', 'pairs'],
  three: ['check', 'tries'],
  mirror: ['tries'],
  lengths: ['set', 'step'],
  pump: ['languages'],
  tree: ['repeat'],
  closure: ['ops'],
  step: ['tries'],
  overlap: ['left', 'right', 'op'],
  prefix: ['language', 'tries'],
  curve: ['set', 'step'],
  loose: ['tries'],
  deterministic: ['ops'],
  rename: ['a', 'b'],
  grow: ['v', 'y', 'x', 'times'],
  sift: ['from', 'words', 'filter', 'left'],
  cutoff: ['n', 'least'],
  jobs: ['ask', 'syms', 'answer'],
  meet: ['ask', 'syms', 'answer'],
}

/** Fields a figure may leave out. */
const OPTIONAL: Record<string, string[]> = { tree: ['letters'], mirror: ['start'] }

/** Why a matching figure cannot be drawn ([] when it can). */
export function matchProblems(v: unknown): string[] {
  const s = v as MatchSpec
  const out: string[] = []
  const fields = FIELDS[s.figure]
  if (!fields) return [`figure must be one of ${Object.keys(FIELDS).join(' | ')}`]
  for (const k of Object.keys(s)) if (!['kind', 'title', 'hint', 'figure', ...(OPTIONAL[s.figure] ?? []), ...fields].includes(k)) out.push(`unknown field "${k}"`)
  for (const k of fields) if (!(k in s)) out.push(`${k} is required`)
  if (!str(s.title, 80)) out.push('title is required (at most 80 characters)')
  if (s.hint !== undefined && !str(s.hint, 160)) out.push('hint must be at most 160 characters')
  if (out.length) return out

  const words = (list: unknown, syms: string[], what = 'tries') => {
    if (!Array.isArray(list) || !list.length) return out.push(`${what} needs at least one string`)
    for (const w of list) if (typeof w !== 'string' || w.length > MAX_WORD || [...w].some((c) => !syms.includes(c))) out.push(`${what}: "${w}" is not over ${syms.join(', ')}, or is longer than ${MAX_WORD}`)
  }
  if ('syms' in s && !(Array.isArray(s.syms) && s.syms.length >= 2 && s.syms.length <= 4 && new Set(s.syms).size === s.syms.length && s.syms.every((c) => typeof c === 'string' && c.length === 1))) return ['syms must be 2 to 4 different symbols']
  const pairsOk = (ps: unknown, n: number) => Array.isArray(ps) && ps.every((p) => Array.isArray(p) && p.length === 2 && whole(p[0], 0, n - 1) && whole(p[1], 0, n - 1) && p[0] < p[1])
  switch (s.figure) {
    case 'count':
      if (s.weights.length !== s.syms.length || !s.weights.every((w) => whole(w, -MAX_WEIGHT, MAX_WEIGHT))) out.push(`weights: one whole number from -${MAX_WEIGHT} to ${MAX_WEIGHT} for each symbol`)
      if (!OPS.includes(s.op)) out.push(`op must be ${OPS.join(' | ')}`)
      words(s.tries, s.syms)
      break
    case 'pairs':
      if (!pairsOk(s.pairs, s.syms.length)) out.push('pairs are two block numbers, smaller first')
      break
    case 'three':
      if (!['ab', 'bc', 'ac'].includes(s.check)) out.push('check must be ab | bc | ac')
      words(s.tries, ['a', 'b', 'c'])
      break
    case 'mirror':
      for (const m of ['reverse', 'copy', 'differ'] as const) words(s.tries[m], ['a', 'b'], `tries.${m}`)
      if (s.start !== undefined && !['reverse', 'copy', 'differ'].includes(s.start)) out.push('start must be reverse | copy | differ')
      break
    case 'lengths':
      if (!LENGTH_SETS.includes(s.set)) out.push(`set must be ${LENGTH_SETS.join(' | ')}`)
      if (!whole(s.step, 1, MAX_STEP)) out.push(`step must be 1 to ${MAX_STEP}`)
      break
    case 'pump':
      if (!Array.isArray(s.languages) || !s.languages.length || s.languages.some((l) => !(l in PUMP))) out.push(`languages must list ${Object.keys(PUMP).join(' | ')}`)
      break
    case 'tree':
      if (!whole(s.repeat, 0, MAX_REPEAT)) out.push(`repeat must be 0 to ${MAX_REPEAT}`)
      if (s.letters !== undefined && (typeof s.letters !== 'string' || [...s.letters].length !== 5)) out.push('letters must be 5 symbols: p, a, c, b, q')
      break
    case 'closure':
      if (!Array.isArray(s.ops) || !s.ops.length || s.ops.some((o) => !['union', 'concat', 'star', 'meet', 'complement'].includes(o))) out.push('ops must list union | concat | star | meet | complement')
      break
    case 'step':
      words(s.tries, ['a', 'b'])
      break
    case 'overlap':
      if (!RELS.includes(s.left) || !RELS.includes(s.right)) out.push(`left and right must be one of ${RELS.join(' | ')}`)
      if (!SET_OPS.includes(s.op)) out.push(`op must be ${SET_OPS.join(' | ')}`)
      break
    case 'prefix':
      if (!['equal', 'blocks', 'marker'].includes(s.language)) out.push('language must be equal | blocks | marker')
      words(s.tries, s.language === 'marker' ? ['0', '1', 'c'] : ['a', 'b'])
      break
    case 'curve':
      if (!CURVE_SETS.includes(s.set)) out.push(`set must be ${CURVE_SETS.join(' | ')}`)
      if (!Array.isArray(s.step) || s.step.length !== 2 || !s.step.every((n) => whole(n, 0, MAX_JUMP)) || !(s.step[0] + s.step[1])) out.push(`step: two whole numbers from 0 to ${MAX_JUMP}, not both 0`)
      break
    case 'loose':
      words(s.tries, ['a', 'b', 'c', 'd'])
      break
    case 'deterministic':
      if (!Array.isArray(s.ops) || !s.ops.length || s.ops.some((o) => !['swap', 'guess', 'union', 'reverse'].includes(o))) out.push('ops must list swap | guess | union | reverse')
      break
    case 'rename':
      if (!IMAGES.includes(s.a) || !IMAGES.includes(s.b)) out.push('a and b must be 0, 1, 01 or empty')
      break
    case 'grow':
      if (![s.v, s.y].every((w) => typeof w === 'string' && w.length <= 2) || !(s.v + s.y) || !str(s.x, 2)) out.push('v and y have at most 2 symbols and are not both empty; x has 1 or 2')
      if (!whole(s.times, 1, MAX_REPEAT)) out.push(`times must be 1 to ${MAX_REPEAT}`)
      break
    case 'sift':
      if (!str(s.from, 48) || !str(s.left, 30) || !str(s.filter, 20) || !/^[a-z0-9*|]+$/.test(s.filter)) out.push('from, left and a filter of letters, * and | are required')
      if (!Array.isArray(s.words) || s.words.length < 3 || s.words.length > 9 || s.words.some((w) => typeof w !== 'string' || w.length > 6)) out.push('words: 3 to 9 strings of at most 6 symbols')
      break
    case 'cutoff':
      if (!whole(s.n, 2, 4) || !whole(s.least, 0, 1)) out.push('n must be 2 to 4, least 0 or 1')
      break
    case 'jobs':
      if (!str(s.ask, 200)) out.push('ask is required (at most 200 characters)')
      if (s.answer.length !== s.syms.length || !s.answer.every((w) => whole(w, -MAX_WEIGHT, MAX_WEIGHT))) out.push('answer: one job for each symbol')
      break
    case 'meet':
      if (!str(s.ask, 200)) out.push('ask is required (at most 200 characters)')
      if (s.answer.length !== 2 || !s.answer.every((ps) => pairsOk(ps, s.syms.length))) out.push('answer: the pairs of both languages')
      break
  }
  return out
}
