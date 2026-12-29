/* What the smaller figures of this folder share: the caption, the sentence under the desk, and playing by themselves until the reader takes over. */
import { useEffect, useRef, type ReactNode } from 'react'
import { useInView } from '../inView.ts'
import { usePrefersReduced } from '../MotionStage.tsx'
import { useFigureNumber } from '../figureNumber.ts'
import { useFigureSpeed, useFiguresPaused } from '../figurePrefs.ts'
import '../figure.css'
import './chip.css'

/** Calls `next` every `ms` at 1× while the figure is on the screen and nobody has touched it. */
export function usePlay(touched: boolean, ms: number, next: () => void) {
  const box = useRef<HTMLDivElement>(null)
  const { seen, on } = useInView(box)
  const reduced = usePrefersReduced()
  const paused = useFiguresPaused()
  const speed = useFigureSpeed()
  const call = useRef(next)
  useEffect(() => { call.current = next })
  const auto = seen && on && !touched && !reduced && !paused
  useEffect(() => {
    if (!auto) return
    const id = window.setInterval(() => { if (!document.hidden) call.current() }, ms / speed)
    return () => window.clearInterval(id)
  }, [auto, ms, speed])
  return box
}

export function Shell({ title, hint, top, says, touched, facts, children }: { title: string; hint?: string; top?: ReactNode; says: { title: string; text: string }; touched: boolean; facts?: ReactNode; children: ReactNode }) {
  const number = useFigureNumber(undefined)
  return (
    <figure className="nm fig chip" data-width="wide" aria-label={title}>
      {top && <div className="chip-top">{top}</div>}
      {children}
      <figcaption className="fig-caption">
        <p className="fig-title">
          {number && <span className="fig-num">Fig. {number}</span>}
          <span className="fig-cap-text">{title}</span>
          {hint && <span className="fig-legend"> {hint}</span>}
        </p>
      </figcaption>
      <p className="chip-say" aria-live={touched ? 'polite' : 'off'}><b>{says.title}</b> {says.text}</p>
      {facts && <p className="chip-size">{facts}</p>}
    </figure>
  )
}
export function Seg<T extends string | number>({ label, all, now, onPick }: { label: string; all: { id: T; name: string }[]; now: T | null; onPick: (id: T) => void }) {
  return <div className="chip-seg" role="group" aria-label={label}>{all.map((x) => <button key={x.id} type="button" aria-pressed={now === x.id} onClick={() => onPick(x.id)}>{x.name}</button>)}</div>
}
