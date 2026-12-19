/*
  CoachPopover — a short, step-by-step guide pinned to parts of the screen
  (docs/redesign/03-learn.md §A14): "1 of 6", one sentence, Back and Next.
  Each step points at an element marked data-coach="<id>"; a step whose
  target is missing is skipped. Finishing or closing remembers it per person
  on this device (`nx.coach.<id>`); `restartCoach(id)` shows it again.
*/
import { useEffect, useState } from 'react'
import { Popover, PopoverContent } from '@/components/sc/popover'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { X } from '@/components/icon/lucide'
import { coachDone, finishCoach } from './store'

export interface CoachStep {
  /** Matches data-coach on the target element. */
  target: string
  text: string
}

export function CoachPopover({ id, steps, autoStart = true }: { id: string; steps: CoachStep[]; /** Open by itself the first time (off: only restartCoach opens it). */ autoStart?: boolean }) {
  const [open, setOpen] = useState(() => autoStart && !coachDone(id))
  const [i, setI] = useState(0)
  const [tick, rerender] = useState(0)

  useEffect(() => {
    const again = (e: Event) => {
      if ((e as CustomEvent).detail === id) {
        setI(0)
        setOpen(true)
      }
    }
    window.addEventListener('nx-coach', again)
    return () => window.removeEventListener('nx-coach', again)
  }, [id])

  // Only steps whose target is on the page now.
  // (`tick` re-reads the page after late targets mount)
  const live = open && tick >= 0 ? steps.filter((s) => document.querySelector(`[data-coach="${s.target}"]`)) : []
  useEffect(() => {
    // targets can mount after us (lazy panels): look once more after they paint
    if (open && live.length < steps.length) {
      const t = window.setTimeout(() => rerender((n) => n + 1), 300)
      return () => window.clearTimeout(t)
    }
  }, [open, live.length, steps.length])

  const finish = () => {
    setOpen(false)
    finishCoach(id)
  }
  const step = live[i]
  if (!open || !step) return null
  const anchor = document.querySelector<HTMLElement>(`[data-coach="${step.target}"]`)
  return (
    <Popover open onOpenChange={(o) => !o && finish()} modal={false}>
      <PopoverContent anchor={anchor} className="lk-coach" side="bottom" align="start" role="dialog" aria-modal="false" aria-label={`Guide, step ${i + 1} of ${live.length}`}>
        <div className="lk-coach-head">
          <span className="t-cap t-num">
            {i + 1} of {live.length}
          </span>
          <Button variant="ghost" size="icon-sm" aria-label="Close the guide" onClick={finish}>
            <Icon icon={X} size={16} />
          </Button>
        </div>
        <p className="lk-coach-text">{step.text}</p>
        <div className="lk-coach-foot">
          {i > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setI(i - 1)}>
              Back
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={() => (i + 1 < live.length ? setI(i + 1) : finish())}>
            {i + 1 < live.length ? 'Next' : 'Done'}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
