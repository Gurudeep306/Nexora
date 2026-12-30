/* A function as arrows: each point on the left sends out exactly one. The reader redirects them and turns them round. */
import { useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { back, clash, image, missed } from './rules/map.ts'
import type { SetsOf } from './spec.ts'

const [W, H] = [320, 268]
const [XL, XR] = [72, 248]
const LETTERS = 'abcdef'
export const row = (i: number, n: number) => H / 2 + 6 + (i - (n - 1) / 2) * Math.min(48, 210 / Math.max(1, n - 1))
export type Dot = 'now' | 'bad' | 'blue' | 'pick'
export function Arrows({ f, n, left = {}, right = {}, lines = {}, turned, onLeft, onRight }: { f: number[]; n: number; left?: Record<number, Dot | undefined>; right?: Record<number, Dot | undefined>; /** -1 in f: no arrow. */ lines?: Record<number, Dot | undefined>; turned?: boolean; onLeft?: (i: number) => void; onRight?: (i: number) => void }) {
  const m = f.length
  const tap = (go: ((i: number) => void) | undefined, i: number) => (go ? { role: 'button', tabIndex: 0, onClick: () => go(i), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i) } } } : { role: 'img' })
  return (
    <svg className="dz-graph" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`A function from ${m} points to ${n} points`}>
      <rect className="dz-pool" x={XL - 34} y={10} width={68} height={H - 20} rx={34} /><rect className="dz-pool" x={XR - 34} y={10} width={68} height={H - 20} rx={34} />
      <text className="dz-label" x={20} y={24}>A</text><text className="dz-label" x={W - 20} y={24}>B</text>
      {f.map((y, x) => {
        if (y < 0) return null
        const [a, b] = [[XL + 18, row(x, m)], [XR - 18, row(y, n)]]
        const [[x1, y1], [x2, y2]] = turned ? [b, a] : [a, b]
        const l = Math.hypot(x2 - x1, y2 - y1)
        const [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l]
        return <g key={x} className="dz-arrow" data-tone={lines[x]}><path d={`M${x1} ${y1}L${x2 - ux * 6} ${y2 - uy * 6}`} /><path className="dz-tip" d={`M${x2} ${y2}L${x2 - ux * 12 - uy * 6} ${y2 - uy * 12 + ux * 6}L${x2 - ux * 12 + uy * 6} ${y2 - uy * 12 - ux * 6}Z`} /></g>
      })}
      {f.map((_, i) => <g key={i} className="dz-node" data-tone={left[i]} transform={`translate(${XL} ${row(i, m)})`} aria-label={`${i + 1} in A, goes to ${LETTERS[f[i]] ?? 'nowhere'}`} {...tap(onLeft, i)}><circle className="dz-touch" r={23} /><circle r={15} /><text>{i + 1}</text></g>)}
      {Array.from({ length: n }, (_, i) => <g key={i} className="dz-node" data-tone={right[i]} transform={`translate(${XR} ${row(i, n)})`} aria-label={`${LETTERS[i]} in B`} {...tap(onRight, i)}><circle className="dz-touch" r={23} /><circle r={15} /><text>{LETTERS[i]}</text></g>)}
    </svg>
  )
}
const say = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`)
type View = 'one' | 'onto' | 'turn'
export function MapFigure({ spec }: { spec: SetsOf<'map'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const [f, setF] = useState(spec.items[0].f)
  const [n, setN] = useState(spec.items[0].n)
  const [view, setView] = useState<View>('one')
  const [from, setFrom] = useState<number | null>(null)
  const pick = (i: number) => { setWhich(i); setF(spec.items[i].f); setN(spec.items[i].n); setView('one'); setFrom(null) }
  const box = usePlay(touched, 2200, () => { if (view === 'one') setView('onto'); else if (view === 'onto') setView('turn'); else pick((which + 1) % spec.items.length) })
  const mine = (g: () => void) => { setTouched(true); g() }
  const [c, miss] = [clash(f), missed(f, n)]
  const [one, onto] = [!c, !miss.length]
  const L = (l: number[]) => say(l.map((i) => LETTERS[i]))
  const done = item.want && item.want[0] === one && item.want[1] === onto && (item.sizes === undefined || (f.length === item.f.length && n === item.n))
  const says = from !== null ? { title: `Where shall ${from + 1} go?`, text: 'Tap a point on the right. A function gives it exactly one place.' }
    : view === 'one' ? (c ? { title: 'Not one-to-one.', text: `${c[0] + 1} and ${c[1] + 1} go to the same place, ${LETTERS[f[c[0]]]}.` } : { title: 'One-to-one.', text: 'No two arrows end at the same place, so the start can be read off the end.' })
      : view === 'onto' ? (miss.length ? { title: 'Not onto.', text: `Nothing goes to ${L(miss)}. The range is {${image(f, f.map((_, i) => i)).map((i) => LETTERS[i]).join(', ')}}, the codomain has ${n}.` } : { title: 'Onto.', text: 'Every place on the right is hit by at least one arrow.' })
        : one && onto ? { title: 'Turned round it is a function again: the inverse.', text: 'Each point on the right sends out exactly one arrow.' } : { title: 'Turned round it is no function.', text: [c && `${LETTERS[f[c[0]]]} would have ${back(f, [f[c[0]]]).length} arrows`, miss.length && `${L(miss)} would have none`].filter(Boolean).join(', and ') + '.' }
  const bad: Record<number, Dot> = view !== 'onto' && c ? { [c[0]]: 'bad', [c[1]]: 'bad' } : {}
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>|A| = {f.length}, |B| = {n}</span>{one && onto && <span data-good>A bijection</span>}</>}
      top={<Pick label="Function" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Arrows f={f} n={n} turned={view === 'turn' && from === null} lines={from !== null ? { [from]: 'blue' } : bad} left={from !== null ? { [from]: 'pick' } : bad}
          right={from !== null ? {} : { ...(view !== 'onto' && c ? { [f[c[0]]]: 'bad' as Dot } : {}), ...(view !== 'one' ? Object.fromEntries(miss.map((y) => [y, 'bad' as Dot])) : {}) }}
          onLeft={(i) => mine(() => setFrom(from === i ? null : i))} onRight={(y) => { if (from !== null) mine(() => { setF(f.map((v, x) => (x === from ? y : v))); setFrom(null) }) }} />
        <div className="lg-side">
          {item.task && <div className="wd-task" data-good={done || undefined}>{done ? 'Done. ' : ''}{item.task}</div>}
          <div className="lg-list">
            <button type="button" className="lg-line" data-one={one || undefined} aria-pressed={view === 'one'} onClick={() => mine(() => { setView('one'); setFrom(null) })}><span>one-to-one</span><i>{one ? '✓' : '✕'}</i></button>
            <button type="button" className="lg-line" data-one={onto || undefined} aria-pressed={view === 'onto'} onClick={() => mine(() => { setView('onto'); setFrom(null) })}><span>onto</span><i>{onto ? '✓' : '✕'}</i></button>
            <button type="button" className="lg-line" data-one={(one && onto) || undefined} aria-pressed={view === 'turn'} onClick={() => mine(() => { setView('turn'); setFrom(null) })}><span>has an inverse</span><i>{one && onto ? '✓' : '✕'}</i></button>
          </div>
          <div className="lg-note">Tap a point on the left, then its new place on the right.</div>
          {item.sizes !== 'fixed' && <div className="chip-tries lg-left">
            <button type="button" disabled={f.length > 4} onClick={() => mine(() => { setF([...f, 0]); setFrom(null) })}>A + 1</button><button type="button" disabled={f.length < 2} onClick={() => mine(() => { setF(f.slice(0, -1)); setFrom(null) })}>A − 1</button>
            <button type="button" disabled={n > 4} onClick={() => mine(() => { setN(n + 1); setFrom(null) })}>B + 1</button><button type="button" disabled={n < 2} onClick={() => mine(() => { setN(n - 1); setF(f.map((y) => Math.min(y, n - 2))); setFrom(null) })}>B − 1</button>
          </div>}
          {item.why && <details className="dz-why"><summary>Can it be done?</summary>{item.why}</details>}
        </div>
      </Desk>
    </Shell>
  )
}
