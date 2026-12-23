/*
  Nexora Motion, decide: what an author writes in a figure file with
  "kind": "decide" (content/gate-notes/<subject>/machines/<name>.json), and the
  check that refuses a bad one. The guide is docs/ui/decide.md.
*/
import type { BoardFrame } from './board.ts'
import { EXAMPLE_FIELDS, exampleFrames, exampleProblems, isExample, type ExampleScene } from './examples.ts'
import { FACTS, findMatch, rowsOf, type Fact, type Tile } from './rules.ts'
import {
  assembleFrames, BLANK_WORDS, blankFrames, codeFrames, diagonalFrames, dominoFrames, ENTER, enterFrames, featureFrames, FEATURES, haltFrames, LIMIT_MAX, LIMITED, limitFrames, PAIR_MAX, pairFrames,
  PROPERTIES, reduceFrames, sortFrames, tableFrames, turnFrames, twinFrames, type Answer, type EnterCase, type Gate, type HaltMode, type LimitCase, type TableRow,
} from './scenes.ts'

export interface TileSet {
  name: string
  tiles: Tile[]
  /** Tile numbers from 0, in the order they are laid. */
  seq: number[]
  /** Why it cannot be closed, when the reason is not the lengths. */
  why?: string
}

/** The story a figure tells, with its first case. Everything but the table can be changed by the student. */
export type Scene =
  | { scene: 'diagonal' }
  | { scene: 'code'; exps: number[] }
  | { scene: 'halt'; says: Answer; mode?: HaltMode }
  | { scene: 'turns'; truth: Answer; need: number; event?: [string, string] }
  | { scene: 'features'; on: string[] }
  | { scene: 'reduce'; fact: Fact }
  | { scene: 'assemble'; m: Answer; gate?: Gate }
  | { scene: 'enter'; run: EnterCase }
  | { scene: 'pairs'; a: number; b: number }
  | { scene: 'blank'; w: string }
  | { scene: 'sort'; property: string }
  | { scene: 'limit'; m: LimitCase; k: number }
  | { scene: 'table'; cols: string[]; rows: TableRow[] }
  | { scene: 'dominoes'; sets: TileSet[] }
  | { scene: 'twin'; tiles: Tile[]; orders: { name: string; seq: number[] }[] }
  | ExampleScene

export interface FillRow {
  q: string
  /** The right option for each column, as an index into `options`. */
  cells: number[]
  say: string
}
/** Make it yourself: the student builds the answer and gets an exact check. */
export type Make =
  | { make: 'diagonal' }
  | { make: 'judge' }
  | { make: 'order' }
  | { make: 'fill'; cols: string[]; options: string[]; rows: FillRow[] }
  | { make: 'lay'; tiles: Tile[] }

export type DecideSpec = { kind: 'decide'; title: string; hint?: string } & (({ ask?: undefined } & Scene) | ({ ask: string } & Make))

/** Scenes that build a picture rest on the finished one; the others rest at the start. */
export const BUILDS: Scene['scene'][] = ['diagonal', 'halt', 'sheet', 'chain', 'features', 'reduce', 'assemble', 'sort', 'table', 'pairs']

/** The steps of a scene. `pick`: which of the author's cases is shown. */
export function framesOf(s: Scene, pick = 0): BoardFrame[] {
  if (isExample(s)) return exampleFrames(s)
  switch (s.scene) {
    case 'diagonal':
      return diagonalFrames()
    case 'code':
      return codeFrames(s.exps)
    case 'halt':
      return haltFrames(s.says, s.mode)
    case 'turns':
      return turnFrames(s.truth, s.need, s.event)
    case 'features':
      return featureFrames(s.on)
    case 'reduce':
      return reduceFrames(s.fact)
    case 'assemble':
      return assembleFrames(s.m, s.gate)
    case 'enter':
      return enterFrames(s.run)
    case 'pairs':
      return pairFrames(s.a, s.b)
    case 'blank':
      return blankFrames(s.w)
    case 'sort':
      return sortFrames(s.property)
    case 'limit':
      return limitFrames(s.m, s.k)
    case 'table':
      return tableFrames(s.cols, s.rows)
    case 'dominoes': {
      const t = s.sets[pick]
      const [a, b] = rowsOf(t.tiles, t.seq)
      return dominoFrames(t.tiles, t.seq, a === b, t.why)
    }
    case 'twin':
      return twinFrames(s.tiles, s.orders[pick].seq)
  }
}

const isStr = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max
const isTiles = (v: unknown): v is Tile[] => Array.isArray(v) && v.length >= 2 && v.length <= 4 && v.every((t) => Array.isArray(t) && t.length === 2 && t.every((s) => typeof s === 'string' && /^[a-z]{1,4}$/.test(s)))
const isSeq = (v: unknown, n: number) => Array.isArray(v) && v.length >= 1 && v.length <= 6 && v.every((i) => Number.isInteger(i) && i >= 0 && i < n)
const FIELDS: Record<string, string[]> = {
  ...EXAMPLE_FIELDS,
  diagonal: [], code: ['exps'], halt: ['says', 'mode'], turns: ['truth', 'need', 'event'], features: ['on'], reduce: ['fact'], assemble: ['m', 'gate'], enter: ['run'], pairs: ['a', 'b'], blank: ['w'], sort: ['property'], limit: ['m', 'k'], table: ['cols', 'rows'], dominoes: ['sets'], twin: ['tiles', 'orders'],
}
const MAKES: Record<string, string[]> = { diagonal: [], judge: [], order: [], fill: ['cols', 'options', 'rows'], lay: ['tiles'] }

function sceneProblems(s: Scene): string[] {
  if (isExample(s)) return exampleProblems(s)
  const answer = (v: unknown, name: string) => (v === 'halts' || v === 'loops' ? [] : [`${name} must be halts or loops`])
  const oneOf = (v: unknown, all: readonly string[], name: string) => (all.includes(v as string) ? [] : [`${name} must be one of ${all.join(' | ')}`])
  const int = (v: unknown, lo: number, hi: number, name: string) => (Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi ? [] : [`${name} must be a whole number from ${lo} to ${hi}`])
  switch (s.scene) {
    case 'diagonal':
      return []
    case 'code':
      return Array.isArray(s.exps) && s.exps.length === 3 ? s.exps.flatMap((e) => int(e, 0, 999, 'a power')) : ['exps must list 3 powers']
    case 'halt':
      return [...answer(s.says, 'says'), ...oneOf(s.mode ?? 'opposite', ['opposite', 'copy', 'print'], 'mode')]
    case 'turns':
      return [...answer(s.truth, 'truth'), ...int(s.need, 1, 6, 'need')]
    case 'features':
      return Array.isArray(s.on) && s.on.length ? s.on.flatMap((f) => oneOf(f, FEATURES.map((x) => x.id), 'a feature')) : ['on must list features']
    case 'reduce':
      return oneOf(s.fact, FACTS, 'fact')
    case 'assemble':
      return answer(s.m, 'm')
    case 'enter':
      return oneOf(s.run, Object.keys(ENTER), 'run')
    case 'pairs':
      return [...int(s.a, 0, PAIR_MAX, 'a'), ...int(s.b, 0, PAIR_MAX, 'b'), ...(s.a + s.b > PAIR_MAX ? [`a + b must be at most ${PAIR_MAX}`] : [])]
    case 'blank':
      return oneOf(s.w, BLANK_WORDS, 'w')
    case 'sort':
      return oneOf(s.property, PROPERTIES.map((p) => p.id), 'property')
    case 'limit':
      return [...oneOf(s.m, Object.keys(LIMITED), 'm'), ...int(s.k, 1, LIMIT_MAX, 'k')]
    case 'table': {
      if (!Array.isArray(s.cols) || !Array.isArray(s.rows) || s.cols.length < 2 || s.cols.length > 3 || !s.rows.length || s.rows.length > 8) return ['a table has 2 or 3 columns and 1 to 8 rows']
      return s.rows.flatMap((r) => [...(isStr(r.q, 60) ? [] : ['a row needs its question (60)']), ...(isStr(r.say, 260) ? [] : [`“${r.q}” needs its reason (260)`]), ...(r.cells?.length === s.cols.length && r.cells.every((c) => typeof c === 'boolean') ? [] : [`“${r.q}” needs true or false for each column`])])
    }
    case 'dominoes':
      return Array.isArray(s.sets) && s.sets.length ? s.sets.flatMap((t) => (isStr(t.name, 24) && isTiles(t.tiles) && isSeq(t.seq, t.tiles.length) ? [] : [`the tile set “${t.name}” is not right`])) : ['sets is required']
    case 'twin':
      return isTiles(s.tiles) && Array.isArray(s.orders) && s.orders.length && s.orders.every((o) => isStr(o.name, 24) && isSeq(o.seq, s.tiles.length)) ? [] : ['twin needs tiles and orders']
  }
}

function makeProblems(s: Make): string[] {
  if (s.make === 'lay') return !isTiles(s.tiles) ? ['tiles are not right'] : findMatch(s.tiles, 8) ? [] : ['these tiles have no match of up to 8 tiles']
  if (s.make !== 'fill') return []
  if (![s.cols, s.options, s.rows].every(Array.isArray) || !s.rows.length || s.options.length < 2) return ['fill needs cols, options and rows']
  return s.rows.flatMap((r) => (isStr(r.q, 70) && isStr(r.say, 200) && r.cells?.length === s.cols.length && r.cells.every((c) => Number.isInteger(c) && c >= 0 && c < s.options.length) ? [] : [`the row “${r.q}” is not right`]))
}

export function decideProblems(v: unknown): string[] {
  if (!v || typeof v !== 'object') return ['must be an object']
  const s = v as DecideSpec
  const out: string[] = []
  const sceneName = (s as { scene?: string }).scene
  const makeName = (s as { make?: string }).make
  if (!isStr(s.title, 80)) out.push('title is required (at most 80 characters)')
  if (s.hint !== undefined && !isStr(s.hint, 160)) out.push('hint must be at most 160 characters')
  if (!!sceneName === !!makeName) return [...out, 'give either a scene or something to make']
  const own = sceneName ? FIELDS[sceneName] : MAKES[makeName!]
  if (!own) return [...out, sceneName ? `scene must be one of ${Object.keys(FIELDS).join(' | ')}` : `make must be one of ${Object.keys(MAKES).join(' | ')}`]
  for (const k of Object.keys(s)) if (!['kind', 'title', 'hint', 'scene', 'make', ...(makeName ? ['ask'] : []), ...own].includes(k)) out.push(`unknown field "${k}"`)
  if (makeName) return [...out, ...(isStr((s as { ask?: string }).ask, 220) ? [] : ['ask is required (at most 220 characters)']), ...makeProblems(s as Make)]
  const bad = sceneProblems(s as Scene)
  if (bad.length) return [...out, ...bad]
  const n = (s as Extract<Scene, { scene: 'dominoes' }>).sets?.length ?? (s as Extract<Scene, { scene: 'twin' }>).orders?.length ?? 1
  for (let i = 0; i < n; i++) out.push(...stepProblems(framesOf(s as Scene, i)))
  return out
}

/** The benchmark's limits on the steps of one figure. */
export function stepProblems(frames: BoardFrame[]): string[] {
  const out = frames.length >= 3 && frames.length <= 9 ? [] : [`${frames.length} steps; a figure has 3 to 9`]
  for (const f of frames) {
    if (!isStr(f.title, 60)) out.push(`the title “${f.title}” is over 60 characters`)
    if (!isStr(f.text, 260)) out.push(`the text of “${f.title}” is empty or over 260 characters (${f.text?.length})`)
  }
  return out
}

