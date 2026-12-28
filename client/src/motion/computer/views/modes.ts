/* Nexora Motion, computer: addressing, branches, bytes, the stack and small programs (coa chapter 4, lessons 4 to 8). */
import type { Views } from '../../compiler/view.ts'
import { endian, layout, mask } from '../modes/bytes.ts'
import { branch, slide } from '../modes/distance.ts'
import { calling, pushing, windows } from '../modes/stacks.ts'
import { bits, swap, traces } from '../modes/trace.ts'
import { trails } from '../modes/trail.ts'

export const views: Views = { trail: trails, slide, branch, mask, endian, layout, stack: pushing, call: calling, windows, trace: traces, bits, swap }
