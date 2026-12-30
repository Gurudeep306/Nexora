/* A part of an order: what is minimal, least, an upper bound, the least upper bound. The reader taps points in and out. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Hasse, type Paint } from './Hasse.tsx'
import { covers, glb, greatest, least, lower, lub, maximal, minimal, places, readOrder, upper, type Order } from './rules/order.ts'
import type { SetsOf } from './spec.ts'

type Ask = 'minimal' | 'maximal' | 'least' | 'greatest' | 'upper bounds' | 'lower bounds' | 'least upper bound' | 'greatest lower bound'
const one = (x: number | null) => (x === null ? [] : [x])
const ASKS: Record<Ask, (o: Order, s: number[]) => number[]> = {
  minimal, maximal, least: (o, s) => one(least(o, s)), greatest: (o, s) => one(greatest(o, s)),
  'upper bounds': upper, 'lower bounds': lower, 'least upper bound': (o, s) => one(lub(o, s)), 'greatest lower bound': (o, s) => one(glb(o, s)),
}
const IDS = Object.keys(ASKS) as Ask[]
const list = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0])
export function why(o: Order, s: number[], ask: Ask): string {
  const got = ASKS[ask](o, s)
  const N = (l: number[]) => list(l.map((x) => o.names[x]))
  if (ask === 'minimal' || ask === 'maximal') return `Nothing ${ask === 'minimal' ? 'below' : 'above'} ${got.length > 1 ? 'them' : 'it'} is chosen. There can be several.`
  if (ask === 'least' || ask === 'greatest') { const edge = (ask === 'least' ? minimal : maximal)(o, s); return got.length ? `It stands ${ask === 'least' ? 'below' : 'above'} every other chosen point.` : `${N(edge)} are ${edge.length > 2 ? 'all' : 'both'} ${ask === 'least' ? 'minimal' : 'maximal'}, so none of them stands ${ask === 'least' ? 'below' : 'above'} all the others.` }
  if (ask === 'upper bounds' || ask === 'lower bounds') return got.length ? `From every chosen point a way leads ${ask === 'upper bounds' ? 'up' : 'down'} to ${got.length > 1 ? 'each of them' : 'it'}. A chosen point counts as well.` : `No point is reached from all of them.`
  const up = ask === 'least upper bound'
  const bounds = (up ? upper : lower)(o, s)
  const nearest = (up ? minimal : maximal)(o, bounds)
  return got.length ? `Of the ${up ? 'upper' : 'lower'} bounds ${N(bounds)} it is the ${up ? 'least' : 'greatest'}.` : bounds.length ? `${N(nearest)} are ${up ? 'upper' : 'lower'} bounds, and none of them stands ${up ? 'below' : 'above'} the rest.` : `There is no ${up ? 'upper' : 'lower'} bound at all.`
}
export function BoundsFigure({ spec }: { spec: SetsOf<'bounds'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const o = useMemo(() => readOrder(item), [item])
  const at = useMemo(() => places(o, item.at), [o, item])
  const start = (i: number) => spec.items[i].pick.map((n) => readOrder(spec.items[i]).names.indexOf(n))
  const [set, setSet] = useState(() => start(0))
  const [ask, setAsk] = useState<Ask>('minimal')
  const pick = (i: number) => { setWhich(i); setSet(start(i)); setAsk('minimal') }
  const box = usePlay(touched, 2300, () => { const i = IDS.indexOf(ask); if (i < IDS.length - 1) setAsk(IDS[i + 1]); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const got = set.length ? ASKS[ask](o, set) : []
  const show = (l: number[]) => (l.length ? l.map((x) => o.names[x]).join(', ') : 'none')
  const tones = Object.fromEntries(o.names.map((_, x) => [x, (got.includes(x) ? 'blue' : set.includes(x) ? 'now' : undefined) as Paint | undefined]))
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={set.length ? { title: `${ask[0].toUpperCase()}${ask.slice(1)}: ${show(got)}.`, text: why(o, set, ask) } : { title: 'Nothing is chosen.', text: 'Tap points of the diagram to choose a part of the order.' }}
      facts={<><span>Chosen: {show(set)}</span></>}
      top={<Pick label="Order" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Hasse o={o} at={at} lines={covers(o).map(([a, b]) => ({ a, b }))} tones={tones} marks={Object.fromEntries(set.filter((x) => got.includes(x)).map((x) => [x, '•']))} label="The order. Tap points to choose them." say={(x) => `${o.names[x]}${set.includes(x) ? ', chosen' : ''}`} onNode={(x) => mine(() => setSet(set.includes(x) ? set.filter((y) => y !== x) : [...set, x].sort((a, b) => a - b)))} />
        <div className="lg-side">
          <div className="lg-list">
            {IDS.map((a) => { const l = set.length ? ASKS[a](o, set) : []; return <button key={a} type="button" className="lg-line dz-line" aria-pressed={ask === a} onClick={() => mine(() => setAsk(a))}><span>{a}</span><b data-bad={!l.length || undefined}>{show(l)}</b></button> })}
          </div>
          <div className="chip-tries lg-left">
            <button type="button" onClick={() => mine(() => setSet(o.names.map((_, x) => x)))}>Choose all</button>
            <button type="button" onClick={() => mine(() => setSet([]))}>Choose none</button>
            <button type="button" onClick={() => mine(() => pick(which))}>Start again</button>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
