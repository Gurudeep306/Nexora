import type { Algorithm } from '../../engine/types'

/**
 * An everyday scene: the problem behind a lesson, played on real values before the formal
 * animation. It shows the plan in plain words, not in five languages, because the lesson's
 * own animation carries the code.
 */
export type Scene = Omit<Algorithm, 'code' | 'inputs'> & { plan: string; inputs?: Algorithm['inputs'] }

export const scene = ({ plan, inputs = [], ...rest }: Scene): Algorithm => ({ ...rest, inputs, code: { pseudo: plan } })

/** "1 look", "3 looks". */
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** A whole number typed by the reader, held to a range. */
export function whole(v: unknown, lo: number, hi: number, what: string) {
  const n = Number(v)
  if (!Number.isInteger(n) || n < lo || n > hi) throw new Error(`${what}: choose a whole number from ${lo} to ${hi}.`)
  return n
}
