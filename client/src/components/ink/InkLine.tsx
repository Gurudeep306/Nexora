/*
  InkLine — the 1.5px line of ink in text colour, which can end in the stop
  (docs/redesign/01 §9.2). A <span>, not an SVG, so it stays crisp on every
  screen density.

    <InkLine />                              horizontal, full width
    <InkLine length="16px" stop="end" />     a short line that ends in the stop
    <InkLine orientation="v" tone="quiet" /> a quiet vertical line (done steps)

  `write` is only for the three pen moments (01 §9.6): the line draws itself
  once, 600ms, then the stop fades in. Still under reduced motion.
*/
import type { CSSProperties } from 'react'
import { cn } from '@/lib/utils'
import { Stop } from './Stop'

export interface InkLineProps {
  orientation?: 'h' | 'v'
  /** CSS length along the line. Default 100%. */
  length?: string
  stop?: 'end' | 'none'
  /** `quiet` draws in --text-3 (done steps). */
  tone?: 'ink' | 'quiet'
  /** Draw once (only for the three pen moments). */
  write?: boolean
  className?: string
}

export function InkLine({ orientation = 'h', length = '100%', stop = 'none', tone = 'ink', write = false, className }: InkLineProps) {
  return (
    <span
      className={cn('ink-line', className)}
      data-orientation={orientation}
      data-tone={tone}
      data-write={write || undefined}
      style={{ '--ink-line-length': length } as CSSProperties}
      aria-hidden
    >
      {stop === 'end' && <Stop className="ink-line-stop" />}
    </span>
  )
}
