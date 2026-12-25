import type { Algorithm } from '../../engine/types'

/**
 * A story animation (docs/teaching/FLOW.md §5) that records its own trace: `plan` holds the plain
 * steps as one text, each tagged with its step. For short ones, `story()` in story.ts is enough.
 */
export type Scene = Omit<Algorithm, 'code' | 'inputs' | 'story'> & { plan: string; inputs?: Algorithm['inputs'] }

export const scene = ({ plan, inputs = [], ...rest }: Scene): Algorithm => ({ ...rest, story: true, inputs, code: { pseudo: plan } })

/** "1 look", "3 looks". */
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
