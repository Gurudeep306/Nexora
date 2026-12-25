/*
  The path as one line of stages (docs/languages/PLAN.md §7). A stage is a
  node on the line; opened, its stops continue the line. Adapted from Origin
  UI's vertical stepper with titles and descriptions (comp-529, coss.com, MIT):
  the indicator, the title with its description, and the separator drawn from
  one indicator to the next, filled once the step is done. Here every stage
  opens on its own (Base UI Collapsible), and nothing is ever locked.
*/
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/icon/Icon'
import { Check, ChevronRight, Flag } from '@/components/icon/lucide'
import { StateGlyph } from '@/components/learn-kit'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import { brief } from './brief'
import { finished, written, type Stage, type Stop } from './course'

export function PathLine({ stages, next }: { stages: Stage[]; next?: Stop }) {
  return (
    <ol className="lh-path">
      {stages.map((s, i) => (
        <StageItem key={s.id} stage={s} n={i + 1} next={next} />
      ))}
    </ol>
  )
}

function StageItem({ stage, n, next }: { stage: Stage; n: number; next?: Stop }) {
  const here = !!next && stage.stops.some((s) => s.id === next.id)
  // Until the reader touches it, the stage they are in is open; it follows them as they move on.
  const [choice, setChoice] = useState<boolean | null>(null)
  const open = choice ?? here
  const ready = written(stage.stops)
  const done = finished(ready).length
  // A stage is done only when all of it is written and read.
  const state = stage.stops.length > 0 && done === stage.stops.length ? 'done' : here ? 'current' : 'none'
  const count = !ready.length ? 'Being written' : done ? `${done} of ${stage.stops.length} done` : `${stage.stops.length} ${stage.stops.length === 1 ? 'stop' : 'stops'}`
  return (
    <li className="lh-stage" data-state={state} data-empty={!ready.length || undefined}>
      <Collapsible open={open} onOpenChange={setChoice}>
        <h3 className="lh-stage-h">
          <CollapsibleTrigger className="lh-stage-btn">
            <span className="lh-node t-num" aria-hidden="true">
              {state === 'done' ? <Icon icon={Check} size={16} /> : n}
            </span>
            <span className="lh-stage-text">
              <span className="lh-stage-title">{stage.title}</span>
              <span className="lh-stage-sum">{stage.summary}</span>
            </span>
            <span className="lh-stage-count t-num">{count}</span>
            <Icon icon={ChevronRight} size={16} className="lh-chev" />
          </CollapsibleTrigger>
        </h3>
        <CollapsibleContent className="lh-stage-panel">
          <StopList stops={stage.stops} next={next} />
          {stage.check && (
            <Link to={stage.check.to} className="lh-stop-row lh-check" data-done={stage.check.done || undefined}>
              <Icon icon={Flag} size={16} className="lh-check-flag" />
              <span className="lh-stop-text">
                <span className="lh-stop-title">Checkpoint: {stage.check.title}</span>
              </span>
              <span className="lh-stop-fact">{stage.check.done ? 'Passed' : 'Build and prove it'}</span>
              <StateGlyph state={stage.check.done ? 'done' : 'none'} className="lh-stop-state" />
            </Link>
          )}
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
}

export function StopList({ stops, next }: { stops: Stop[]; next?: Stop }) {
  return (
    <ol className="lh-stops">
      {stops.map((s) => (
        <StopRow key={s.id} stop={s} current={s.id === next?.id} />
      ))}
    </ol>
  )
}

function StopRow({ stop, current }: { stop: Stop; current: boolean }) {
  const fact = stop.pages ? (stop.known && stop.read < stop.pages ? 'You know this' : stop.read ? `${stop.read} of ${stop.pages} pages` : `${stop.pages} pages`) : 'Being written'
  const body = (
    <>
      <span className="lh-stop-n t-num" aria-hidden="true">
        {stop.n}
      </span>
      <span className="lh-stop-text">
        <span className="lh-stop-title">{stop.title}</span>
        <span className="lh-stop-line">{brief(stop.blurb)}</span>
      </span>
      <span className="lh-stop-fact t-num">{fact}</span>
      {stop.pages ? <StateGlyph state={stop.state === 'none' && current ? 'current' : stop.state} className="lh-stop-state" /> : <span className="lh-stop-state" />}
    </>
  )
  return (
    <li id={`t-${stop.id}`} className="lh-stop" data-state={stop.state} data-current={current || undefined}>
      {stop.pages ? (
        <Link to={stop.to} className="lh-stop-row">
          {body}
        </Link>
      ) : (
        <div className="lh-stop-row" data-muted="">
          {body}
        </div>
      )}
    </li>
  )
}
