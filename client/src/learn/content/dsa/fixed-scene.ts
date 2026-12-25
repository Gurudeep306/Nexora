import { trace } from '../../engine/tracer'
import type { Algorithm } from '../../engine/types'

/**
 * A story animation with a fixed cast (docs/teaching/FLOW.md §5): the short form of `story()` for a scene
 * whose names and numbers belong together, so the reader does not type them. `plain` is the method in
 * everyday words with `// @step` tags. The results are worked out in `play`, never typed.
 */
export function scene(id: string, title: string, blurb: string, legend: NonNullable<Algorithm['legend']>, plain: string, play: Parameters<typeof trace>[0]): Algorithm {
  return { id, title, blurb, story: true, legend, inputs: [], code: { pseudo: plain }, run: () => trace(play) }
}

/** A number for a sentence, with a real minus sign. */
export const neg = (x: number) => String(x).replace('-', '−')
