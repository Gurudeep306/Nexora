/* Chapter 10, disk and virtual memory (../disk/, ../rules/disk.ts). */
import type { Views } from '../../compiler/view.ts'
import { places } from '../disk/places.ts'
import { time } from '../disk/time.ts'
import { virtual } from '../disk/virtual.ts'

export const views: Views = { ...places, ...time, ...virtual }
