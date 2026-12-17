/*
  Seeded variants (docs/engineering/VALUE.md V2, CONTRACTS.md C6, phase P33).

  A lesson's `params` give each value its range. A seed (a string) draws one
  value for each, always the same for the same seed, in the browser and on
  the server (the engines' own generator, engines/core/seed.ts). A check
  question whose `answer` is "variant" is worked out by the lesson's
  variants.ts, which runs the engines with those values and returns the
  options that are right.

  A variant is refused when a question has no right option or more than one,
  or two of its options read the same once the values are in. Then the next
  seed is tried (`<seed>#1`, `#2`, … `#19`), so every learner still gets a
  solvable variant and the same seed still always gives the same one.

  Nothing here knows about pages or the server: the player, the server's
  grading, the checker and the tests all call it.
*/
import { rng } from '../engines/core/seed.ts'
import type { DeeperEngines } from '../lesson/deeper.ts'

/** One parameter's range (lesson.json `params`, scripts/engineering/lesson.schema.json). */
export type ParamDef = { int: [number, number] } | { oneOf: readonly (string | number)[] }
export type Values = Record<string, string | number>

/** The engines a variant's answer may run: the same as Go deeper's run checks. */
export type VariantEngines = DeeperEngines

/** What a lesson's variants.ts exports: `values` (optional) and one answer function per "variant" question. */
export interface VariantModule {
  values?: (values: Values) => Values
  [question: string]: unknown
}
export type VariantAnswer = (values: Values, engines: VariantEngines, files: Record<string, string>) => Promise<string[]> | string[]

/** A question as the generator needs it: its options and its answer ("variant" or a fixed option). */
export interface VariantQuestion {
  id: string
  options: readonly string[]
  answer: string
}

export interface Variant {
  /** the seed that made it (after any refused tries: "<seed>#2") */
  seed: string
  /** the drawn values and the ones variants.ts worked out from them */
  values: Values
  /** each question's right option */
  answers: Record<string, string>
}

/** The answer word that means "worked out per variant". */
export const VARIANT = 'variant'
/** Tries before a seed is given up (the first plus 19 more). */
export const TRIES = 20

/** FNV-1a, 32 bits: a string seed to the generator's integer seed (the site's daily GATE question uses the same). */
export function fnv1a(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h >>> 0
}

/** Draw one value per parameter, in name order (so adding a parameter never reorders the others' draws). */
export function drawValues(params: Readonly<Record<string, ParamDef>>, seed: string): Values {
  const r = rng(fnv1a(seed))
  const out: Values = {}
  for (const name of Object.keys(params).sort()) {
    const p = params[name]!
    if ('int' in p) out[name] = r.int(Math.min(p.int[0], p.int[1]), Math.max(p.int[0], p.int[1]))
    else out[name] = r.pick(p.oneOf)
  }
  return out
}

/** Fill `{name}` in a text with the values; numbers in the learner's own number format. An unknown name stays as written. */
export function fill(text: string, values: Values, lang = 'en'): string {
  if (!text.includes('{')) return text
  const nf = new Intl.NumberFormat(lang === 'pseudo' ? 'en' : lang)
  return text.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, (all, name: string) => {
    const v = values[name]
    if (v === undefined) return all
    return typeof v === 'number' ? nf.format(v) : v
  })
}

/** The value names a text uses. */
export function namesIn(text: string): string[] {
  return [...text.matchAll(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g)].map((m) => m[1]!)
}

/** Whether a lesson's questions change from learner to learner. */
export function hasVariants(params: Readonly<Record<string, ParamDef>> | undefined, questions: readonly VariantQuestion[]): boolean {
  return !!(params && Object.keys(params).length) || questions.some((q) => q.answer === VARIANT)
}

export interface MakeVariant {
  params?: Readonly<Record<string, ParamDef>>
  questions: readonly VariantQuestion[]
  /** the lesson's variants.ts, when it has one */
  module?: VariantModule
  /** the language file's blocks: options must read differently once filled */
  blocks: Readonly<Record<string, string>>
  engines: VariantEngines
  /** the lesson's code files, for answers that run them */
  files: Readonly<Record<string, string>>
  seed: string
}

/** Why one try was refused (the checker reports it; a learner never sees it). */
export interface Refusal {
  seed: string
  question: string
  reason: 'none-right' | 'several-right' | 'same-text' | 'not-an-option' | 'no-answer'
}

/** One try: the variant for exactly this seed, or why it is refused. */
export async function tryVariant(o: MakeVariant, seed: string): Promise<Variant | Refusal> {
  const drawn = drawValues(o.params ?? {}, seed)
  const extra = typeof o.module?.values === 'function' ? o.module.values({ ...drawn }) : {}
  const values: Values = { ...drawn, ...extra }
  const answers: Record<string, string> = {}
  for (const q of o.questions) {
    const texts = q.options.map((opt) => fill(o.blocks[`${q.id}.${opt}`] ?? '', values).trim())
    if (new Set(texts).size !== texts.length) return { seed, question: q.id, reason: 'same-text' }
    if (q.answer !== VARIANT) {
      answers[q.id] = q.answer
      continue
    }
    const fn = o.module?.[q.id]
    if (typeof fn !== 'function') return { seed, question: q.id, reason: 'no-answer' }
    const right = await (fn as VariantAnswer)({ ...values }, o.engines, { ...o.files })
    if (!Array.isArray(right) || right.some((r) => !q.options.includes(r))) return { seed, question: q.id, reason: 'not-an-option' }
    const unique = [...new Set(right)]
    if (unique.length === 0) return { seed, question: q.id, reason: 'none-right' }
    if (unique.length > 1) return { seed, question: q.id, reason: 'several-right' }
    answers[q.id] = unique[0]!
  }
  return { seed, values, answers }
}

export const isRefusal = (v: Variant | Refusal): v is Refusal => 'reason' in v

/** The variant for a seed: the seed itself, else `<seed>#1` … `#19`. Throws when all twenty are refused (the checker stops such a lesson first). */
export async function makeVariant(o: MakeVariant): Promise<Variant> {
  const refused: Refusal[] = []
  for (let i = 0; i < TRIES; i++) {
    const v = await tryVariant(o, i === 0 ? o.seed : `${o.seed}#${i}`)
    if (!isRefusal(v)) return v
    refused.push(v)
  }
  const last = refused.at(-1)!
  throw new Error(`no solvable variant for seed "${o.seed}" (${TRIES} tries; last: ${last.question} ${last.reason})`)
}

/** The blocks of a lesson's language file with a variant's values filled in. */
export function fillBlocks(blocks: Readonly<Record<string, string>>, values: Values, lang: string): Record<string, string> {
  if (!Object.keys(values).length) return { ...blocks }
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(blocks)) out[k] = fill(v, values, lang)
  return out
}

/** The seed of a learner's n-th check try (the server derives `who` from the account; a device uses its own random id). */
export const checkSeed = (lessonId: string, version: number, who: string, n: number): string => `eng-check:${lessonId}:v${version}:${who}:${n}`
