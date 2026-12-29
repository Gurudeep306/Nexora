/* Nexora Motion, computer: what an instruction set is, and the bits of an instruction (coa chapter 4, lessons 1 to 3). */
import type { Views } from '../../compiler/view.ts'
import { promise, risc, sort, statement } from '../formats/machines.ts'
import { compared, grow, packed, split } from '../formats/width.ts'

export const views: Views = { promise, sort, risc, statement, split, packed, grow, compared }
