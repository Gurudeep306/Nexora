/* Induction as dominoes: a true start to push, and a step that has to reach the next one. */
import { useEffect, useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { usePrefersReduced } from '../MotionStage.tsx'
import { CLAIMS, fall } from './rules/infinite.ts'
import type { SetsOf } from './spec.ts'

export function DominoFigure({ spec }: { spec: SetsOf<'domino'> }) {
  const reduced = usePrefersReduced()
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [pushed, setPushed] = useState<number[]>([])
  const [last, setLast] = useState<number | null>(null)
  /** How many of the falling ones are down already. */
  const [seen, setSeen] = useState(0)
  const item = spec.items[which]
  const c = CLAIMS[item.claim]
  const all = Array.from({ length: c.count }, (_, i) => c.first + i)
  const down = useMemo(() => fall(c, pushed), [c, pushed])
  useEffect(() => {
    if (seen >= down.length) return
    const id = window.setTimeout(() => setSeen(reduced ? down.length : seen + 1), reduced ? 0 : 170)
    return () => window.clearTimeout(id)
  }, [seen, down, reduced])
  const lying = new Set(down.slice(0, seen))
  const pick = (i: number) => { setWhich(i); setPushed([]); setLast(null); setSeen(0) }
  const push = (n: number) => { setLast(n); if (c.true(n) && !lying.has(n)) { const next = [...pushed, n]; const f = fall(c, next); setPushed(next); setSeen(Math.min(seen, f.findIndex((x) => !lying.has(x)))) } }
  const box = usePlay(touched, 3200, () => { const left = item.push.filter((n) => !pushed.includes(n)); if (left.length) push(left[0]); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const link = (n: number) => n >= c.from
  const enough = down.length && all.slice(all.indexOf(down[0])).every((n) => down.includes(n))
  const stuck = down.length ? down.filter((n) => n + c.by < c.first + c.count && !link(n)) : []
  const says = last === null ? { title: 'Push a domino.', text: `${item.about} An arch between two of them is a step that is proved.` }
    : !c.true(last) ? { title: `${last} cannot be pushed.`, text: `The claim is false there: ${c.says(last)}. A base case has to be true.` }
      : seen < down.length ? { title: `${last} is pushed.`, text: `The claim is true there: ${c.says(last)}.` }
        : enough ? { title: `From ${down[0]} on, all of them fall.`, text: `${pushed.length > 1 ? `${pushed.length} base cases are needed, because the step jumps ${c.by} ahead.` : 'One true start and a step that always works.'} The claim is proved for every n ≥ ${down[0]}, also for those that are not drawn.` }
          : stuck.length ? { title: `It stops after ${Math.max(...stuck)}.`, text: `The step from ${Math.max(...stuck)} to ${Math.max(...stuck) + c.by} is not proved. ${item.gap ?? ''}` }
            : { title: 'Not all of them fall.', text: `The step jumps ${c.by} ahead, so one start reaches only every ${c.by === 3 ? 'third' : 'second'} number. Push another one.` }
  const [w, x0] = [34, 22]
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says} facts={<><span>Base cases: {pushed.length ? pushed.join(', ') : 'none yet'}</span><span>Proved by them: {down.length} of {all.length} shown</span></>}
      top={<Pick label="Claim" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box}>
        <div className="dz-dominoes">
          <svg viewBox={`0 0 ${x0 * 2 + c.count * w + 14} 148`} role="group" aria-label="A row of dominoes, one for each number">
            {all.map((n, i) => (link(n) && i + c.by < c.count ? <path key={n} className="dz-arch" data-on={lying.has(n) || undefined} d={`M${x0 + i * w + 6} 48q${(w * c.by) / 2} ${-14 - c.by * 9} ${w * c.by} 0`} /> : null))}
            <path className="dz-floor" d={`M6 118H${x0 * 2 + c.count * w + 8}`} />
            {all.map((n, i) => (
              <g key={n} className="dz-domino" data-down={!lying.has(n) ? undefined : i + 1 < c.count && !lying.has(n + 1) ? 'lean' : 'flat'} data-last={last === n || undefined} data-false={(last === n && !c.true(n)) || undefined} role="button" tabIndex={0} aria-label={`${n}: ${lying.has(n) ? 'fallen' : 'standing'}. Push it`} transform={`translate(${x0 + i * w} 118)`} onClick={() => mine(() => push(n))} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mine(() => push(n)) } }}>
                <rect className="dz-touch" x={-8} y={-74} width={w} height={102} />
                <rect className="dz-brick" x={0} y={-62} width={12} height={62} rx={2.5} />
                <text x={6} y={17}>{n}</text>
              </g>
            ))}
          </svg>
        </div>
        <div className="chip-tries"><button type="button" disabled={!pushed.length && last === null} onClick={() => mine(() => pick(which))}>Set them up again</button></div>
      </Desk>
    </Shell>
  )
}
