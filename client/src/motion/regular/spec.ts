/*
  Nexora Motion, regular or not: what an author writes in
  content/gate-notes/<subject>/patterns/<name>.json (:::pattern{spec="name"}),
  the check that refuses a bad file, and the way from a file to its steps.
  Guide: docs/ui/regular-figures.md.
*/
import { ENDLESS, SIEVES, followFrames, lineFrames, rowsFrames, type Link, endlessFrames, letterFrames, mixFrames, sieveFrames, tileFrames, type Endless, type Lengths, type Letters, type Mix, type Sieve, bandFrames, binFrames, DOTS, editFrames, FORMS, gameFrames, gridFrames, lengthFrames, limitFrames, METERS, meterFrames, numberFrames, pairFrames, pileFrames, plateFrames, regionFrames, SOURCES, surviveFrames, swallowFrames, type Edit, type Loop, type Meter, type Numbers, type Pair, type PatternFrame, type Pieces, type Plate, type Source } from './frames.ts'
import { EXPRS, LANGUAGES, languageOf, ROWS, separator, SETS, type Expr, type Form, type LanguageId, type RowsId, type SetId } from './rules.ts'

export type Scene =
  | { scene: 'pile'; pieces: Pieces }
  | { scene: 'plate'; op: Plate }
  | { scene: 'edit'; source: Source; op: Edit }
  | { scene: 'regions' }
  | { scene: 'limit'; most: number }
  | { scene: 'meter'; meter: Meter; room: number }
  | { scene: 'band' }
  | { scene: 'swallow'; form: Form }
  | { scene: 'pair'; pair: Pair }
  | { scene: 'numbers'; numbers: Numbers }
  | { scene: 'game'; language: LanguageId; p: number }
  | { scene: 'lengths'; loops: Loop[]; p: number }
  | { scene: 'survive' }
  | { scene: 'bins'; language: LanguageId }
  | { scene: 'grid'; language: LanguageId }
  | { scene: 'sieve'; hard: Sieve }
  | { scene: 'mix'; op: Mix }
  | { scene: 'tiles'; lengths: Lengths }
  | { scene: 'letters'; op: Letters }
  | { scene: 'endless'; loop: Endless }
  | { scene: 'rows'; rows: RowsId }
  | { scene: 'line'; set: SetId }
  | { scene: 'follows'; given: Expr[]; want: Expr; link: Link }
export interface SortItem {
  /** The language, in words or symbols (plain text). */
  text: string
  regular: boolean
  why: string
}
export type Task =
  | { task: 'cut'; p: number }
  | { task: 'separate'; rounds: { language: LanguageId; u: string; v: string }[] }
  | { task: 'sort'; items: SortItem[] }
export type PatternSpec = { title: string; hint?: string; tries?: string[] } & (Scene | Task)

export const MAX_WORD = 10
/** The symbols the reader may type in a scene, or none when it takes no string. */
export function symbolsOf(s: Scene): string[] {
  switch (s.scene) {
    case 'edit': return s.op === 'half' ? ['a', 'b'] : []
    case 'regions': case 'meter': case 'swallow': return ['a', 'b']
    case 'bins': return languageOf(s.language).alphabet
    case 'band': case 'pair': return ['0', '1']
    case 'survive': return ['a', 'b', 'c']
    default: return []
  }
}
/** Scenes that open on a string; the others only add the reader's own. */
export const needsWord = (s: Scene) => ['meter', 'band', 'swallow', 'pair', 'survive'].includes(s.scene) || (s.scene === 'edit' && s.op === 'half')

export function framesOf(s: Scene, word: string): PatternFrame[] {
  switch (s.scene) {
    case 'pile': return pileFrames(s.pieces)
    case 'plate': return plateFrames(s.op)
    case 'edit': return editFrames(s.source, s.op, word)
    case 'regions': return regionFrames(word)
    case 'limit': return limitFrames(s.most)
    case 'meter': return meterFrames(s.meter, word, s.room)
    case 'band': return bandFrames(word)
    case 'swallow': return swallowFrames(s.form, word)
    case 'pair': return pairFrames(s.pair, word)
    case 'numbers': return numberFrames(s.numbers)
    case 'game': return gameFrames(s.language, s.p)
    case 'lengths': return lengthFrames(s.loops, s.p)
    case 'survive': return surviveFrames(word)
    case 'bins': return binFrames(s.language, word)
    case 'grid': return gridFrames(s.language)
    case 'sieve': return sieveFrames(s.hard)
    case 'mix': return mixFrames(s.op)
    case 'tiles': return tileFrames(s.lengths)
    case 'letters': return letterFrames(s.op)
    case 'endless': return endlessFrames(s.loop)
    case 'rows': return rowsFrames(s.rows)
    case 'line': return lineFrames(s.set)
    case 'follows': return followFrames(s.given, s.want, s.link)
  }
}

/** Languages each scene can show. */
export const GAME: LanguageId[] = ['anbn', 'palindromes', 'squares', 'even-length', 'ww', 'fewer-a', 'powers']
export const BINS: LanguageId[] = ['even-a', 'ends-ab', 'length-3', 'a-star-b-star', 'has-ab']
export const GRID: LanguageId[] = ['anbn', 'a-at-least-b', 'same-mod-3']
export const MIXES: Mix[] = ['union', 'intersection', 'cover', 'product', 'star']
export const TILES: Lengths[] = ['2,3', '3,5', '4,7', '5,8', '4,6', '6,9', '3,6', '3,5,7', '6,10,15']
export const LETTERS: Letters[] = ['image', 'preimage', 'quotient']
/** Largest p the reader can set: a string longer than this does not fit a phone. */
export const mostP = (id: LanguageId) => (id === 'squares' || id === 'powers' ? 3 : 4)

const FIELDS: Record<Scene['scene'], Record<string, (v: unknown) => boolean>> = {
  pile: { pieces: (v) => v === 'anbn' || v === 'an' },
  plate: { op: (v) => v === 'union' || v === 'intersection' },
  edit: { source: (v) => (v as string) in SOURCES, op: (v) => ['prefix', 'suffix', 'reversal', 'half', 'repeat'].includes(v as string) },
  regions: {},
  limit: { most: (v) => [1, 2, 3].includes(v as number) },
  meter: { meter: (v) => (v as string) in METERS, room: (v) => Number.isInteger(v) && (v as number) >= 2 && (v as number) <= 6 },
  band: {},
  swallow: { form: (v) => (v as string) in FORMS },
  pair: { pair: (v) => ['110,011', '10,01', '000,111'].includes(v as string) },
  numbers: { numbers: (v) => v === 'powers' || v === 'threes' },
  game: { language: (v) => GAME.includes(v as LanguageId), p: (v) => [2, 3, 4].includes(v as number) },
  lengths: { loops: (v) => Array.isArray(v) && v.length === 2 && v.every((l) => l && typeof l.letter === 'string' && l.first >= 1 && l.first <= 8 && l.loop >= 1 && l.loop <= 8), p: (v) => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= DOTS / 3 },
  survive: {},
  bins: { language: (v) => BINS.includes(v as LanguageId) },
  grid: { language: (v) => GRID.includes(v as LanguageId) },
  sieve: { hard: (v) => (v as string) in SIEVES },
  mix: { op: (v) => MIXES.includes(v as Mix) },
  tiles: { lengths: (v) => TILES.includes(v as Lengths) },
  letters: { op: (v) => LETTERS.includes(v as Letters) },
  endless: { loop: (v) => (v as string) in ENDLESS },
  rows: { rows: (v) => (v as string) in ROWS },
  line: { set: (v) => (v as string) in SETS },
  follows: { given: (v) => Array.isArray(v) && v.length >= 1 && v.length <= 3 && v.every((e) => e in EXPRS), want: (v) => (v as string) in EXPRS, link: (v) => ['none', 'apart', 'inside'].includes(v as string) },
}
const isStr = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max

export function patternSpecProblems(v: unknown): string[] {
  if (!v || typeof v !== 'object') return ['must be an object']
  const s = v as PatternSpec & Record<string, unknown>
  const out: string[] = []
  if (!isStr(s.title, 80)) out.push('title is required (at most 80 characters)')
  if (s.hint !== undefined && !isStr(s.hint, 160)) out.push('hint must be at most 160 characters')
  const only = (names: string[]) => Object.keys(s).filter((k) => !['title', 'hint', ...names].includes(k)).forEach((k) => out.push(`unknown field "${k}"`))
  if ('task' in s) {
    if (s.task === 'cut') {
      only(['task', 'p'])
      if (![2, 3, 4].includes(s.p as number)) out.push('p must be 2, 3 or 4')
    } else if (s.task === 'separate') {
      only(['task', 'rounds'])
      if (!Array.isArray(s.rounds) || !s.rounds.length) return [...out, 'rounds are required']
      for (const r of s.rounds) {
        if (!(r.language in LANGUAGES)) { out.push(`unknown language "${r.language}"`); continue }
        const { alphabet } = languageOf(r.language)
        if ([...r.u, ...r.v].some((c) => !alphabet.includes(c)) || r.u === r.v) out.push(`"${r.u}" and "${r.v}" must be two different strings over ${alphabet.join(', ')}`)
      }
      if (!s.rounds.some((r) => r.language in LANGUAGES && separator(languageOf(r.language).test, languageOf(r.language).alphabet, r.u, r.v) === null)) out.push('one round should have no separating ending')
    } else if (s.task === 'sort') {
      only(['task', 'items'])
      if (!Array.isArray(s.items) || s.items.length < 4 || s.items.length > 10) return [...out, 'items: 4 to 10 languages']
      for (const i of s.items) if (!isStr(i.text, 80) || !isStr(i.why, 160) || typeof i.regular !== 'boolean') out.push(`item "${i.text}": text (80), regular and why (160) are required`)
    } else out.push('task must be cut | separate | sort')
    return out
  }
  if (!('scene' in s) || !(s.scene in FIELDS)) return [...out, `scene must be one of ${Object.keys(FIELDS).join(' | ')}`]
  const fields = FIELDS[s.scene]
  only(['scene', 'tries', ...Object.keys(fields)])
  for (const [k, ok] of Object.entries(fields)) if (!ok(s[k])) out.push(`${k} has a value this scene cannot draw`)
  if (out.length) return out
  const sym = symbolsOf(s)
  if (needsWord(s) && !s.tries?.length) out.push('this scene needs tries')
  for (const w of s.tries ?? []) if (typeof w !== 'string' || w.length > MAX_WORD || [...w].some((c) => !sym.includes(c))) out.push(`the string "${w}" does not fit this scene (at most ${MAX_WORD} symbols of ${sym.join(', ') || 'none'})`)
  if (out.length) return out
  for (const w of s.tries?.length ? s.tries : ['']) out.push(...frameProblems(framesOf(s, w)))
  return out
}

/** What the benchmark asks of every step: a title, and a reason of at most 260 characters. */
export function frameProblems(fs: PatternFrame[]): string[] {
  return fs.filter((f) => !isStr(f.title, 80) || !isStr(f.text, 260) || (f.result?.length ?? 0) > 120 || /—/.test(`${f.title}${f.text}`)).map((f) => `step "${f.title}": a title (80) and a text (260) are required, without long dashes`)
}
