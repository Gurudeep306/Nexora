import { trace, type Tracer } from '../../engine/tracer'
import type { Algorithm, Frame, InputField, Inputs, Role } from '../../engine/types'
import { tame } from './graph-basics/kit'

/*
 * A scene: a short animation of an everyday situation that needs the lesson's
 * idea (docs/teaching/FLOW.md §5). The real computation runs on the input; the
 * labels come from the story. Scenes carry pseudocode only, since the lesson
 * shows the program itself a little further down.
 */
export interface Scene {
  id: string
  title: string
  blurb: string
  legend?: Partial<Record<Role, string>>
  inputs?: InputField[]
  random?: Algorithm['random']
  /** Lines tagged with `// @step`, one tag for each step id used in `run`. */
  pseudo: string
  run: (t: Tracer, inp: Inputs) => void
}

/*
 * At most two items of a frame may be lit as "compared". When a scene marks a
 * larger set (a road, a range, a result), everything else steps back instead,
 * and the set itself keeps its normal, clear outline.
 */
const stepBack = (frames: Frame[]): Frame[] =>
  frames.map((f) => ({
    ...f,
    structures: f.structures.map((s) => {
      const roles = 'roles' in s ? (s.roles as Record<string, Role> | undefined) : undefined
      if (!roles || Object.values(roles).filter((r) => r === 'window').length < 3) return s
      const all = s.kind === 'graph' || s.kind === 'tree' ? s.nodes.map((n) => n.id) : s.kind === 'array' ? s.cells.map((_, i) => String(i)) : s.kind === 'grid' ? s.rows.flatMap((row, r) => row.map((_, c) => `${r},${c}`)) : []
      const next: Record<string, Role> = {}
      for (const k of all) {
        if (!roles[k]) next[k] = 'dim'
        else if (roles[k] !== 'window') next[k] = roles[k]
      }
      return { ...s, roles: next }
    }),
  }))

export const scene = ({ inputs = [], pseudo, run, ...rest }: Scene): Algorithm => ({
  ...rest,
  story: true,
  inputs,
  code: { pseudo },
  run: (inp) => tame(stepBack(trace((t) => run(t, inp)))),
})

/** "1 look", "3 looks". */
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** One of a short list of names, however the learner typed it. */
export function choose(v: unknown, names: readonly string[], what: string): string {
  const s = names.find((n) => n.toLowerCase() === String(v ?? '').trim().toLowerCase())
  if (!s) throw new Error(`${what}: choose one of ${names.join(', ')}.`)
  return s
}
