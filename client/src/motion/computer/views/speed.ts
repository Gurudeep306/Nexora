/* How fast is it? The time of a program (../speed/time.ts) and what a faster part is worth (../speed/parts.ts). */
import type { Views } from '../../compiler/view.ts'
import { cores, designs, limit, part } from '../speed/parts.ts'
import { bar, mix, race, stall } from '../speed/time.ts'

export const views: Views = {
  /** Instructions · CPI ÷ clock, as bars; kinds of instructions; two machines; cycles spent waiting for memory. */
  bar, mix, race, stall,
  /** Amdahl's law; its limit; designs with better and worse parts; cores with a cost for each. */
  part, limit, designs, cores,
}
