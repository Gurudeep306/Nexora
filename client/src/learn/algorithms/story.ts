import { trace, type Tracer } from '../engine/tracer'
import type { Algorithm, Role } from '../engine/types'

/**
 * A story animation: an everyday scene that shows a lesson's problem before its algorithm
 * (docs/teaching/FLOW.md, step 4). Its "code" is a procedure in plain words, because the
 * reader has not met the algorithm yet. The numbers are worked out in `run`, never typed.
 */
export function story(id: string, title: string, blurb: string, legend: Partial<Record<Role, string>>, pseudo: string, run: (t: Tracer) => void): Algorithm {
  return { id, title, blurb, legend, inputs: [], code: { pseudo }, run: () => trace(run) }
}
