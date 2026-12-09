/*
  The time scrubber (FEATURES.md B2): every run is recorded, and this slider
  moves backwards and forwards through it; every view on the stage follows,
  because the stage's step is the only state they read. Any step is one drag
  or one key away (arrows, Page Up/Down, Home, End: the native slider's
  keys). Each step's place is the run's simulated time at its end, shown in
  milliseconds, so a slow network or a long handler is seen as distance.

  The state at step n is what the engines give when they play only the first
  n actions (tests/engineering-why.test.js checks it for every fixture).
*/
import type { EngineEvent } from '../../contracts.ts'
import type { Translator } from '../../i18n/t.ts'
import { stepTimeMs, type StepRange } from '../run.ts'

export interface ScrubberProps {
  t: Translator
  events: readonly EngineEvent[]
  steps: readonly StepRange[]
  step: number
  title: string
  onStep(step: number): void
}

export function Scrubber({ t, events, steps, step, title, onStep }: ScrubberProps) {
  const total = steps.length
  if (total < 2) return null
  const ms = stepTimeMs(events, steps, step)
  const end = stepTimeMs(events, steps, total - 1)
  return (
    <div className="ev-scrub">
      <input
        type="range"
        min={0}
        max={total - 1}
        step={1}
        value={step}
        onChange={(e) => onStep(Number(e.currentTarget.value))}
        aria-label={t('eng.ui.time.scrub')}
        aria-valuetext={t('eng.ui.time.at-step', { step: step + 1, total, ms, title })}
        style={{ ['--ev-scrub-at' as string]: `${(step / (total - 1)) * 100}%` }}
      />
      <span className="ev-scrub-time" aria-hidden="true">
        <span>{t('eng.ui.time.at', { ms })}</span>
        <span className="ev-scrub-end">{t('eng.ui.time.at', { ms: end })}</span>
      </span>
    </div>
  )
}
