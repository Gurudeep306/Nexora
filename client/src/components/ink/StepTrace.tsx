/*
  StepTrace — a numbered sequence (docs/redesign/01 §9.5): done steps are
  quiet, the current step carries the stop, future steps are faint. Used for
  onboarding, a test's sections, a wizard; plan 03 reuses its tokens for the
  figure scrubber.

    <StepTrace steps={['Choose paper', 'Instructions', 'Answer', 'Review', 'Submit']} current={2} />

  `orientation="auto"` (default) is horizontal from 640px and vertical below.
*/
import { Check } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { cn } from '@/lib/utils'
import { Stop } from './Stop'

export interface StepTraceProps {
  steps: string[]
  /** Index of the current step (0-based). steps.length means every step is done. */
  current: number
  orientation?: 'auto' | 'h' | 'v'
  /** Accessible name of the list. */
  label?: string
  className?: string
}

export function StepTrace({ steps, current, orientation = 'auto', label = 'Steps', className }: StepTraceProps) {
  return (
    <ol className={cn('ink-steps', className)} data-orientation={orientation} aria-label={label}>
      {steps.map((step, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'future'
        return (
          <li key={i} className="ink-step" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
            {i > 0 && <span className="ink-step-conn" data-walked={i <= current || undefined} aria-hidden />}
            <span className="ink-step-mark" aria-hidden>
              {state === 'done' && <Icon icon={Check} size={16} className="ink-step-check" />}
              {state === 'current' && <Stop />}
            </span>
            <span className="ink-step-num t-num" aria-hidden>{i + 1}</span>
            <span className="ink-step-label">
              {step}
              {state === 'done' && <span className="sr-only">, done</span>}
            </span>
            {state === 'current' && (
              <span className="ink-step-stop" aria-hidden>
                <Stop />
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
