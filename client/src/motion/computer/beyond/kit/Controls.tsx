/* Buttons that every lab of this part shares: play and step, and one choice out of a few. */
import { ChevronLeft, ChevronRight, Pause, Play } from '@/components/icon/lucide'
import type { ReactNode } from 'react'
import type { Steps } from './useSteps.ts'
import '../../../figure.css'
import './kit.css'

export function PlayBar({ steps, last, unit, first = 0, children }: { steps: Steps; last: number; /** The number of the first step. */ first?: number; /** What one step is called: "Cycle". */ unit: string; children?: ReactNode }) {
  return (
    <div className="lx-bar">
      <button type="button" className="fig-btn" aria-label="One step back" disabled={steps.at === 0} onClick={() => steps.go(steps.at - 1)}><ChevronLeft size={18} strokeWidth={1.5} /></button>
      <button type="button" className="fig-btn" data-first="" aria-label={steps.playing ? 'Pause' : 'Play'} onClick={steps.toggle}>{steps.playing ? <Pause size={18} strokeWidth={1.5} /> : <Play size={18} strokeWidth={1.5} />}</button>
      <button type="button" className="fig-btn" aria-label="One step on" disabled={steps.at === last} onClick={() => steps.go(steps.at + 1)}><ChevronRight size={18} strokeWidth={1.5} /></button>
      <input className="lx-scrub" type="range" min={0} max={last} value={steps.at} aria-label={unit} onChange={(e) => steps.go(Number(e.target.value))} />
      <span className="lx-count">{unit} <b>{steps.at + first}</b> of {last + first}</span>
      {children}
    </div>
  )
}

export function Pick<T extends string | number>({ label, options, value, onPick }: { label: string; options: readonly (readonly [T, string])[]; value: T; onPick: (v: T) => void }) {
  return (
    <div className="lx-pick" role="group" aria-label={label}>
      <span aria-hidden="true">{label}</span>
      <div>{options.map(([v, name]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onPick(v)}>{name}</button>)}</div>
    </div>
  )
}
