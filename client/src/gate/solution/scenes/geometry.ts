import type { Transition } from 'motion/react'

/** One shared timing for the text scenes (equation lines, the code cursor). */
export const EASE: Transition = { type: 'tween', ease: [0.32, 0.72, 0, 1], duration: 0.55 }

export const show = (v: unknown) => (v === null || v === undefined ? '' : String(v))
