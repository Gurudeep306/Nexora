/* The moment around the edge of the clock: the reader moves the two changes of D and sees what the flip-flop makes of it. */
import { useEffect, useMemo, useState } from 'react'
import { calm, EDGE, LONG, NEEDS, shoot, type EdgeSpec, type Line } from './edge.ts'
import type { Bit } from './net.ts'
import { Seg, Shell, usePlay } from './shell.tsx'

const [LEFT, HIGH] = [84, 46]
const path = (h: Line, top: number, X: (t: number) => number) => {
  const y = (v: Bit) => (v ? top : top + 24)
  return h.map(([t, v], i) => `${i ? `H${X(t).toFixed(1)}V${y(v)}` : `M${LEFT} ${y(v)}`}`).join('') + `H${X(LONG)}`
}
/** Where D comes while the figure plays by itself: nearer and nearer, then too late. */
const TOUR = [5, 3, 2, 1, 0, -1, -3]
const times = (n: number) => `${n} gate ${n === 1 ? 'time' : 'times'}`
export function EdgeFigure({ spec }: { spec: EdgeSpec }) {
  const [touched, setTouched] = useState(false)
  const [v, setV] = useState<Bit>(1)
  const [before, setBefore] = useState(5)
  const [after, setAfter] = useState(5)
  const box = usePlay(touched, 2600, () => { setAfter(5); setBefore((b) => TOUR[(TOUR.indexOf(b) + 1) % TOUR.length]) })
  // Drawn as wide as there is room, so that the words keep their size on a phone.
  const [W, setW] = useState(560)
  useEffect(() => {
    const el = box.current!
    const ro = new ResizeObserver(() => { if (el.clientWidth) setW(Math.max(230, el.clientWidth - 28)) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [box])
  const shot = useMemo(() => shoot(v, before, after), [v, before, after])
  const good = calm(before, after)
  const never = before + after <= 0
  const what = never ? 'D never changes.' : before >= 0 ? `D comes ${before ? `${times(before)} before the edge` : 'exactly with the edge'}.` : `D comes ${times(-before)} after the edge.`
  const says = { title: shot.got === null ? 'Q does not come to rest.' : `Q ends at ${shot.got}.`, text: `${what} ${
    shot.got === null ? 'The first latch closed while its two gates were still changing, and now they chase each other. In this model all gates are equally fast, so it never ends; a real flip-flop hangs for a while and then falls to either side.'
    : never || before <= -NEEDS.after ? 'The door was closed already, so the old value stays. The new one has to wait for the next edge.'
    : good ? `It stood still through the whole window, so the first latch had settled when it closed, and Q moves ${times(shot.after)} after the edge.`
    : 'It worked, but D moved inside the window. For the other value the same timing goes wrong, so nobody may rely on it.'}` }
  const slide = (label: string, value: number, set: (n: number) => void, tell: string) => (
    <label className="edg-slide"><span>{label}</span><input type="range" min={-4} max={7} step={0.5} value={value} aria-valuetext={tell} onChange={(e) => { setTouched(true); set(Number(e.target.value)) }} /><output>{tell}</output></label>
  )
  const X = (t: number) => LEFT + ((W - LEFT - 8) * (t - 1)) / (LONG - 1)
  const H = 24 + HIGH * shot.lines.length
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Setup: {times(NEEDS.before)}</span><span>Hold: {times(NEEDS.after)}</span><span data-good={good || undefined}>{good ? 'D stands still in the window' : 'D moves inside the window, or misses it'}</span></>}
      top={<Seg label="What D brings" all={[{ id: 1, name: 'D brings a 1' }, { id: 0, name: 'D brings a 0' }]} now={v} onPick={(k) => { setTouched(true); setV(k as Bit) }} />}>
      <div className="chip-desk edg" ref={box} data-zoom-skip>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${says.title} ${says.text}`}>
          <rect x={X(EDGE - NEEDS.before)} y={0} width={X(EDGE + NEEDS.after) - X(EDGE - NEEDS.before)} height={H} className="edg-window" data-good={good || undefined} />
          <path d={`M${X(EDGE)} 18V${H}`} className="edg-edge" />
          <text x={X(EDGE + NEEDS.after) + 7} y={13} className="edg-note">{W < 330 ? 'D still here' : 'D must stand still here'}</text>
          {shot.lines.map((l, i) => (
            <g key={l.name}>
              <text x={LEFT - 12} y={24 + HIGH * i + 23} textAnchor="end" className="edg-name">{l.name}</text>
              <path d={path(l.h, 24 + HIGH * i + 6, X)} className="edg-line" data-q={l.name === 'Q' || undefined} data-d={l.name === 'D' || undefined} />
            </g>
          ))}
        </svg>
        <div className="edg-slides">
          {slide('D comes', before, (n) => setBefore(n), before > 0 ? `${before} before` : before < 0 ? `${-before} after` : 'at the edge')}
          {slide('D goes back', after, (n) => setAfter(n), after > 0 ? `${after} after` : after < 0 ? `${-after} before` : 'at the edge')}
        </div>
      </div>
    </Shell>
  )
}
