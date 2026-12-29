/* Input and output. What happens and what it costs is worked out in ../rules/io.ts; the views are in ../io/. */
import type { Views } from '../../compiler/view.ts'
import { cost } from '../io/cost.ts'
import { dma } from '../io/dma.ts'
import { interrupts } from '../io/interrupts.ts'
import { line } from '../io/line.ts'

export const views: Views = { ...line, ...interrupts, ...cost, ...dma }
