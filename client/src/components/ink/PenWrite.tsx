/*
  PenWrite — the pen writes (docs/redesign/01 §9.6, D20). Only for the three
  moments: the boot loader (MarkLoader), the first sign-in of a session, and
  a lesson being earned. The banned-list check allows it nowhere else.

    <PenWrite size={48} label="NexoraGuru" onDone={…} />

  Each path draws with stroke-dashoffset on pathLength="1", in turn, its time
  shared by length; then the stop fades in (no scale). Under reduced motion
  the finished mark shows at once and onDone fires on the next frame.
*/
import { useEffect, useLayoutEffect, useRef } from 'react'
import { MARK_DOT, MARK_G, MARK_N } from '@/components/brand/traversal'
import { prefersReducedMotion } from '@/lib/inkMotion'
import { cn } from '@/lib/utils'

export interface PenWriteProps {
  /** One path or several written in turn. Default: the mark (N then G). */
  path?: string | string[]
  /** Where the stop lands, in viewBox units. Default: the mark's full stop. */
  dot?: readonly [number, number] | null
  viewBox?: string
  /** The whole moment, stop included. Default 1000ms (boot loader: N 0–380, G 380–900, stop 900–1000). */
  durationMs?: number
  /** Share of the time the stop's fade takes. Default 0.1. */
  stopShare?: number
  size?: number
  strokeWidth?: number
  label?: string
  onDone?: () => void
  className?: string
}

const EASE = 'cubic-bezier(0.77, 0, 0.175, 1)'

export function PenWrite({
  path = [MARK_N, MARK_G],
  dot = MARK_DOT,
  viewBox = '0 0 32 32',
  durationMs = 1000,
  stopShare = 0.1,
  size = 48,
  strokeWidth = 2.4,
  label,
  onDone,
  className,
}: PenWriteProps) {
  const svg = useRef<SVGSVGElement>(null)
  const done = useRef(onDone)
  useLayoutEffect(() => {
    done.current = onDone
  })
  const paths = Array.isArray(path) ? path : [path]
  // Before the first frame: unwritten (or already finished when motion is reduced), so nothing flashes.
  const start = prefersReducedMotion() ? 0 : 1
  const key = paths.join('|')

  useEffect(() => {
    const root = svg.current
    if (!root) return
    const strokes = Array.from(root.querySelectorAll<SVGPathElement>('path[data-pen]'))
    const stop = root.querySelector<SVGCircleElement>('circle[data-pen-stop]')
    const finish = () => done.current?.()
    if (prefersReducedMotion() || typeof strokes[0]?.animate !== 'function') {
      const id = requestAnimationFrame(finish)
      return () => cancelAnimationFrame(id)
    }
    const lengths = strokes.map((p) => (typeof p.getTotalLength === 'function' ? p.getTotalLength() || 1 : 1))
    const total = lengths.reduce((a, b) => a + b, 0)
    const drawMs = durationMs * (dot ? 1 - stopShare : 1)
    let at = 0
    const anims = strokes.map((p, i) => {
      const d = (drawMs * lengths[i]) / total
      const a = p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: d, delay: at, easing: i === 0 ? 'ease-in' : i === strokes.length - 1 ? 'ease-out' : 'linear', fill: 'both' })
      at += d
      return a
    })
    if (stop) anims.push(stop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: durationMs - drawMs, delay: drawMs, easing: EASE, fill: 'both' }))
    const last = anims[anims.length - 1]
    last.onfinish = finish
    return () => anims.forEach((a) => a.cancel())
  }, [key, dot, durationMs, stopShare])

  return (
    <svg
      ref={svg}
      className={cn('ink-pen', className)}
      viewBox={viewBox}
      width={size}
      height={size}
      fill="none"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      focusable="false"
    >
      {paths.map((d, i) => (
        <path key={i} data-pen d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={start} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {dot && <circle data-pen-stop className="ink-pen-stop" cx={dot[0]} cy={dot[1]} r={strokeWidth * 0.95} opacity={1 - start} />}
    </svg>
  )
}
