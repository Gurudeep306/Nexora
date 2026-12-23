import type { Algorithm } from '../../../engine/types'
import { algorithms1 } from './algorithms1'
import { algorithms2 } from './algorithms2'
import { algorithms3 } from './algorithms3'

/** Every animation of the Strings chapter. */
export const algorithms: Algorithm[] = [...algorithms1, ...algorithms2, ...algorithms3]
