/*
  NavUnderline — marks the current page in navigation (docs/redesign/01 §9.3).

    <NavUnderline active>Courses</NavUnderline>               sidebar row: the line runs under
                                                              the label, 8px past its end, into the stop
    <NavUnderline active variant="tab">Learn</NavUnderline>   phone tab bar: a 16px line, centred,
                                                              ending in the stop on its right
    <NavUnderline active variant="rail"><Icon … /></NavUnderline>  rail: the stop alone, 4px under the icon

  Still: the line never slides from item to item (D20). The link itself
  carries aria-current="page"; the line and stop are aria-hidden.
*/
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Stop } from './Stop'

export interface NavUnderlineProps {
  active?: boolean
  variant?: 'row' | 'tab' | 'rail'
  className?: string
  children: ReactNode
}

export function NavUnderline({ active = false, variant = 'row', className, children }: NavUnderlineProps) {
  return (
    <span className={cn('ink-nav-u', className)} data-variant={variant} data-active={active || undefined}>
      <span className="ink-nav-u-label">{children}</span>
      {active && (
        <span className="ink-nav-u-mark" aria-hidden>
          {variant !== 'rail' && <span className="ink-nav-u-line" />}
          <Stop />
        </span>
      )}
    </span>
  )
}
