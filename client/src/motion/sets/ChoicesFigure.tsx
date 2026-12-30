/* How many pairs of sets fit a rule? Every element chooses its place on its own, so the choices multiply. */
import { useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { arrangement, count, numberOf, PLACE, PLACES, rule, setsOf, sup } from './rules/choices.ts'
import type { SetsOf } from './spec.ts'

const SPOT: Record<number, [number, number]> = { 1: [74, 74], 3: [130, 74], 2: [186, 74], 0: [130, 151] }
const show = (l: number[]) => (l.length ? `{${l.join(', ')}}` : '∅')
export function ChoicesFigure({ spec }: { spec: SetsOf<'choices'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [allowed, setAllowed] = useState(spec.items[0].allowed)
  const [n, setN] = useState(spec.items[0].n)
  const [at, setAt] = useState(0)
  const total = count(allowed, n)
  const places = arrangement(allowed, n, at)
  const pick = (i: number) => { setWhich(i); setAllowed(spec.items[i].allowed); setN(spec.items[i].n); setAt(0) }
  const box = usePlay(touched, 1100, () => { if (at + 1 < Math.min(total, 9)) setAt(at + 1); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const change = (next: number[]) => { setAllowed(PLACES.filter((p) => next.includes(p))); setAt(0); setWhich(-1) }
  const [A, B] = setsOf(places)
  const k = allowed.length
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched}
      says={{ title: `${rule(allowed)}: ${k}${n > 1 ? ` × ${k}`.repeat(Math.min(n, 5) - 1) : ''}${n > 5 ? ' × …' : ''} = ${total.toLocaleString('en-IN')}.`, text: `Each of the ${n} elements picks one of ${k} ${k === 1 ? 'place' : 'places'}: ${allowed.map((p) => PLACE[p]).join(', ')}. No element looks at the others, so the choices multiply.` }}
      facts={<><span>Pair {(at + 1).toLocaleString('en-IN')} of {total.toLocaleString('en-IN')}</span><span>All pairs without a rule: 4{sup(n)} = {(4 ** n).toLocaleString('en-IN')}</span></>}
      top={<Pick label="Rule" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <svg className="dz-venn dz-small" viewBox="0 0 260 182" role="group" aria-label="The four places an element can have">
          <rect className="dz-all" x={3} y={3} width={254} height={176} rx={12} />
          {PLACES.map((p) => {
            const on = allowed.includes(p)
            const d = { 0: 'M3 3H257V179H3ZM100 16a58 58 0 1 0 0 116a58 58 0 0 0 30 -8.4a58 58 0 1 0 0 -99.2a58 58 0 0 0 -30 -8.4Z', 1: 'M130 24.4a58 58 0 1 0 0 99.2a58 58 0 0 1 0 -99.2Z', 2: 'M130 24.4a58 58 0 1 1 0 99.2a58 58 0 0 0 0 -99.2Z', 3: 'M130 24.4a58 58 0 0 1 0 99.2a58 58 0 0 1 0 -99.2Z' }[p]!
            const flip = () => { if (on && k === 1) return; mine(() => change(on ? allowed.filter((x) => x !== p) : [...allowed, p])) }
            return (
              <g key={p} className="dz-place" data-on={on || undefined} role="button" tabIndex={0} aria-pressed={on} aria-label={`${on ? allowed.indexOf(p) + 1 : '✕'} ${PLACE[p]}: ${on ? 'allowed' : 'not allowed'}`} onClick={flip} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip() } }}>
                <path fillRule="evenodd" d={d} />
                <text x={SPOT[p][0]} y={SPOT[p][1]}>{on ? allowed.indexOf(p) + 1 : '✕'}</text>
              </g>
            )
          })}
          <text className="dz-name" x={36} y={24}>A</text><text className="dz-name" x={224} y={24}>B</text>
        </svg>
        <div className="lg-side">
          <div className="lg-note">Tap a region to forbid it or allow it. Tap an element to send it to its next place.</div>
          <div className="dz-picks">
            {places.map((p, i) => (
              <button key={i} type="button" aria-label={`Element ${i + 1}: ${PLACE[p]}. Next place`} onClick={() => mine(() => { const l = [...places]; l[i] = allowed[(allowed.indexOf(p) + 1) % k]; setAt(numberOf(allowed, l)) })}>
                <b>{i + 1}</b><i data-a={!!(p & 1) || undefined}>A</i><i data-b={!!(p & 2) || undefined}>B</i><small>× {k}</small>
              </button>
            ))}
          </div>
          <div className="lg-head">A = <b>{show(A)}</b><br />B = <b>{show(B)}</b></div>
          <div className="chip-tries lg-left">
            <button type="button" disabled={n < 2} onClick={() => mine(() => { setN(n - 1); setAt(0) })}>One element less</button>
            <button type="button" disabled={n > 9} onClick={() => mine(() => { setN(n + 1); setAt(0) })}>One more</button>
            <button type="button" onClick={() => mine(() => setAt((at + 1) % total))}>Next pair</button>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
