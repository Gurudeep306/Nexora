/* Chapter 8, main memory: cells, chips, select logic, banks and levels (../memory/, ../rules/memory.ts). */
import type { Views } from '../../compiler/view.ts'
import { banks } from '../memory/banks.ts'
import { cells } from '../memory/cells.ts'
import { chips } from '../memory/chips.ts'
import { levels } from '../memory/levels.ts'

export const views: Views = { ...cells, ...chips, ...banks, ...levels }
