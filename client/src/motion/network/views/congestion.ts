/* The figures of chapter 11, Congestion control (docs/ui/network-figures.md). */
import type { Views } from '../../compiler/view.ts'
import { burst, climb, compare, fair, grow, jam, ladder, most, narrow, output, tooth, two } from '../transport/congestion.ts'

export const views: Views = { jam, narrow, grow, climb, ladder, two, tooth, fair, burst, output, most, compare }
