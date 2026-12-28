/* The steps of several transactions in one order, a row for each and a column for each moment. The reader picks a step and moves it; steps of one row never pass each other. */
import { useState, type KeyboardEvent } from 'react'
import type { Control, Input } from './view.ts'

const laneOf = (step: string) => /\d/.exec(step)![0]

export function Order({ c, input, onSet }: { c: Extract<Control, { kind: 'order' }>; input: Input; onSet: (v: string) => string }) {
  const steps = input[c.key].split(' ')
  const lanes = [...new Set([...steps].map(laneOf))].sort()
  const [picked, setPicked] = useState(steps.find((s) => laneOf(s) === lanes[1]) ?? steps[0])
  const at = steps.indexOf(picked)
  const may = (by: number) => at + by >= 0 && at + by < steps.length && laneOf(steps[at + by]) !== laneOf(picked)
  const move = (by: number) => {
    if (!may(by)) return
    const next = [...steps]
    ;[next[at], next[at + by]] = [next[at + by], next[at]]
    onSet(next.join(' '))
  }
  const keys = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    move(e.key === 'ArrowLeft' ? -1 : 1)
  }
  const said = c.say?.(input)
  const name = (s: string) => `${c.lane(laneOf(s))} ${c.text(s)}`
  return (
    <div className="cp-order" role="group" aria-label={c.label}>
      <div className="cp-order-rows" style={{ gridTemplateColumns: `auto repeat(${steps.length}, minmax(0, 1fr))` }}>
        {lanes.map((l, row) => (
          <span key={l} className="cp-order-lane" style={{ gridRow: row + 1 }}>
            {c.lane(l)}
          </span>
        ))}
        {steps.map((s, i) => (
          <button key={s} type="button" className="cp-order-step" style={{ gridRow: lanes.indexOf(laneOf(s)) + 1, gridColumn: i + 2 }} aria-pressed={s === picked} aria-label={`${name(s)}, step ${i + 1}`} onClick={() => setPicked(s)} onFocus={() => setPicked(s)} onKeyDown={keys}>
            {c.text(s)}
          </button>
        ))}
      </div>
      <div className="cp-order-foot">
        <button type="button" className="am-btn" disabled={!may(-1)} onClick={() => move(-1)}>
          Earlier
        </button>
        <button type="button" className="am-btn" disabled={!may(1)} onClick={() => move(1)}>
          Later
        </button>
        <button type="button" className="am-btn" disabled={input[c.key] === c.tries[0]} onClick={() => onSet(c.tries[0])}>
          Start again
        </button>
        {said && (
          <p className="cp-say" role="status" data-ok={said.ok || undefined}>
            {said.say}
          </p>
        )}
      </div>
    </div>
  )
}
