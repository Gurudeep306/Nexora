import type { Block, Said, WorkedRow } from './types'
import type { PlLang } from './content/languages/langs'
import type { Algorithm, OutputState, VarsState } from './engine/types'
import { parseInputs } from './engine/inputs.ts'

/*
  The ten steps of a languages lesson (docs/languages/PLAN.md §5), without any drawing: the page, the checker, the
  minutes and the course words all read them here.
*/

export type StepBlock = Extract<Block, { t: 'opening' | 'start' | 'reason' | 'recipe' | 'worked' | 'tries' | 'use' | 'recap' }>
export const isStepBlock = (b: Block): b is StepBlock => b.t === 'opening' || b.t === 'reason' || b.t === 'tries' || b.t === 'start' || b.t === 'recipe' || b.t === 'worked' || b.t === 'use' || b.t === 'recap'

/** A sentence in this language; empty when nobody wrote one. */
export const saidIn = (s: Said, lang?: PlLang): string => (typeof s === 'string' ? s : ((lang && s[lang]) ?? s.any ?? ''))

/** Every sentence of a block, in reading order. */
export function sentencesOf(b: StepBlock): Said[] {
  switch (b.t) {
    case 'start':
      return [b.scene, ...(b.before ? [b.before] : []), ...(b.trouble ? [b.trouble] : []), b.idea, ...b.like.flatMap(([, thing, place]) => [thing, place]), ...(b.but ? [b.but] : []), ...(b.terms ?? []).flat()]
    case 'opening':
      return [...b.points.flatMap(([, label, text]) => [label, text]), ...b.stops.flat()]
    case 'reason':
    case 'recipe':
      return b.steps.flat()
    case 'tries':
      return b.items.flatMap((x) => [x.title, x.ask, ...('work' in x ? x.work : []), x.answer])
    case 'worked':
      return [b.goal, ...('rows' in b ? b.rows.map((r) => r.do) : [])]
    case 'use':
      return [...b.good.flat(), ...b.avoid]
    case 'recap':
      return [...b.mistakes.flat(), ...b.points]
  }
}

/** The sentences that speak of everyday things only: a course word in them has its ordinary meaning. */
export function everydayOf(b: StepBlock): Said[] {
  switch (b.t) {
    case 'opening':
    case 'tries':
      return sentencesOf(b)
    case 'start':
      // A term's own name is explained right beside it.
      return [b.scene, ...(b.before ? [b.before] : []), ...(b.trouble ? [b.trouble] : []), ...b.like.map(([, thing]) => thing), ...(b.terms ?? []).map(([term]) => term)]
    case 'use':
      return b.good.map(([where]) => where)
    default:
      return []
  }
}

export interface ShownRow {
  text: string
  /** The values after this step; `fresh` for one that this step changed. */
  now: { name: string; value: string; fresh: boolean }[]
  out?: string
}

/** The rows of a worked example that an animation works out: its own steps, for another input. */
export function rowsOfRun(algo: Algorithm, own: { words: Record<string, string> }, lang: PlLang, input: Record<string, string>, fill: (text: string, inputs: Record<string, unknown>) => string): ShownRow[] {
  const { inputs, error } = parseInputs(algo, { ...Object.fromEntries(algo.inputs.map((f) => [f.name, f.default])), ...input })
  if (!inputs) throw new Error(error)
  const words = Object.fromEntries(Object.entries(own.words).map(([k, w]) => [k, fill(w, inputs)]))
  let printed = 0
  return algo.run(inputs, lang, words).map((f) => {
    const vars = f.structures.find((s): s is VarsState => s.kind === 'vars')
    const lines = f.structures.find((s): s is OutputState => s.kind === 'output')?.lines ?? []
    const fresh = lines.slice(printed)
    printed = lines.length
    return {
      text: f.note,
      now: Object.entries(vars?.vars ?? {}).map(([name, value]) => ({ name, value: String(value), fresh: !!vars?.changed?.includes(name) })),
      ...(fresh.length ? { out: fresh.join('\n') } : {}),
    }
  })
}

/** The rows someone wrote under a lab. */
export function rowsWritten(rows: WorkedRow[], lang: PlLang): ShownRow[] {
  let was: Record<string, string> = {}
  return rows.map((r) => {
    const now = Object.entries(r.now ?? {}).map(([name, value]) => ({ name, value, fresh: was[name] !== value }))
    was = { ...was, ...r.now }
    return { text: saidIn(r.do, lang), now, ...(r.out !== undefined ? { out: saidIn(r.out, lang) } : {}) }
  })
}
