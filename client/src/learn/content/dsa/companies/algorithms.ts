import type { Algorithm } from '../../../engine/types'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'

/** Every animation of the Company rounds chapter. */
export const algorithms: Algorithm[] = [...algorithms1, ...algorithms2]
