import { trace, type Tracer } from '../../engine/tracer'
import type { Algorithm, InputField, Inputs, Role } from '../../engine/types'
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

export const scene = ({ inputs = [], pseudo, run, ...rest }: Scene): Algorithm => ({
  ...rest,
  story: true,
  inputs,
  code: { pseudo },
  run: (inp) => tame(trace((t) => run(t, inp))),
})

/** "1 look", "3 looks". */
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** One of a short list of names, however the learner typed it. */
export function choose(v: unknown, names: readonly string[], what: string): string {
  const s = names.find((n) => n.toLowerCase() === String(v ?? '').trim().toLowerCase())
  if (!s) throw new Error(`${what}: choose one of ${names.join(', ')}.`)
  return s
}
