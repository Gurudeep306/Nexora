/*
  Nexora Motion under Ink: the step scrubber (docs/redesign/03 §G3,
  research/12 §3.2). A 2px faint track with the played part in line ink, a
  1×6 tick per step (key steps 1×10), a 12px ink thumb (20px on touch, 44px
  hit area) and the vermilion "this step" dot above the current tick. A real
  ARIA slider (WAI-ARIA APG slider pattern): arrows step, Home/End, PageUp
  and PageDown move five. Ticks after Ciechanowski's and YouTube's chapter
  marks; dragging uses pointer capture (Red Blob Games, "Draggable").
*/
import { useRef } from 'react'

export interface ScrubberProps {
  /** Current step, 0-based. */
  step: number
  /** Number of steps. */
  count: number
  /** Called with a 0-based step. */
  onStep: (step: number) => void
  /** 0-based steps that get the long tick (predict stops, phases). */
  keySteps?: number[]
  /** Spoken value: "Step 7 of 23: hi moves to 4". */
  valueText: string
  label?: string
}

/** Above this many steps only key steps get ticks; the others are implied (03 §G3). */
const TICK_LIMIT = 60

export function Scrubber({ step, count, onStep, keySteps = [], valueText, label = 'Step' }: ScrubberProps) {
  const track = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const last = Math.max(1, count - 1)
  const at = (i: number) => `${(i / last) * 100}%`
  const keys = new Set(keySteps)

  const fromPointer = (clientX: number) => {
    const r = track.current?.getBoundingClientRect()
    if (!r || r.width <= 0) return
    const k = Math.max(0, Math.min(1, (clientX - r.left) / r.width))
    onStep(Math.round(k * last))
  }

  const onKey = (e: React.KeyboardEvent) => {
    const go = (i: number) => {
      e.preventDefault()
      e.stopPropagation()
      onStep(Math.max(0, Math.min(count - 1, i)))
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') go(step + 1)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') go(step - 1)
    else if (e.key === 'Home') go(0)
    else if (e.key === 'End') go(count - 1)
    else if (e.key === 'PageUp') go(step + 5)
    else if (e.key === 'PageDown') go(step - 5)
  }

  return (
    <div
      className="fig-scrub"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={count}
      aria-valuenow={step + 1}
      aria-valuetext={valueText}
      onKeyDown={onKey}
      onPointerDown={(e) => {
        dragging.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        fromPointer(e.clientX)
      }}
      onPointerMove={(e) => dragging.current && fromPointer(e.clientX)}
      onPointerUp={(e) => {
        dragging.current = false
        e.currentTarget.releasePointerCapture(e.pointerId)
      }}
      onPointerCancel={() => (dragging.current = false)}
    >
      <div className="fig-scrub-track" ref={track}>
        <div className="fig-scrub-played" style={{ width: at(step) }} />
        {Array.from({ length: count }, (_, i) =>
          count <= TICK_LIMIT || keys.has(i) ? <span key={i} className="fig-scrub-tick" data-key={keys.has(i) || undefined} style={{ left: at(i) }} /> : null,
        )}
        <span className="fig-scrub-stop" style={{ left: at(step) }} aria-hidden="true" />
        <span className="fig-scrub-thumb" style={{ left: at(step) }} aria-hidden="true" />
      </div>
    </div>
  )
}
