/* Two points of an order: their bounds above and below, and whether one of the bounds is nearest. A lattice has that for every pair. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Hasse, type Paint } from './Hasse.tsx'
import { covers, gaps, near, places, readOrder, type Side } from './rules/order.ts'
import type { SetsOf } from './spec.ts'

export function JoinFigure({ spec }: { spec: SetsOf<'join'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const o = useMemo(() => readOrder(item), [item])
  const at = useMemo(() => places(o, item.at), [o, item])
  const bad = useMemo(() => gaps(o), [o])
  const start = (i: number) => { const n = readOrder(spec.items[i]).names; return spec.items[i].pick.map((x) => n.indexOf(x)) }
  const [pair, setPair] = useState(() => start(0))
  const [side, setSide] = useState<Side>('join')
  const pick = (i: number) => { setWhich(i); setPair(start(i)); setSide('join') }
  const all = useMemo(() => o.names.flatMap((_, a) => o.names.slice(a + 1).map((_n, i) => [a, a + 1 + i])), [o])
  const [tour, setTour] = useState(0)
  const box = usePlay(touched, 2100, () => {
    if (side === 'join') setSide('meet')
    else if (tour < 2) { setTour(tour + 1); const g = bad[tour]; setPair(g ? [g.a, g.b] : all[(tour * 5 + 3) % all.length]); setSide(g?.side ?? 'join') } else { setTour(0); pick((which + 1) % spec.items.length) }
  })
  const mine = (f: () => void) => { setTouched(true); f() }
  const tap = (x: number) => mine(() => setPair(pair.length === 1 && pair[0] !== x ? [...pair, x] : [x]))
  const full = pair.length === 2
  const N = (l: number[]) => l.map((x) => o.names[x]).join(' and ')
  const [a, b] = pair
  const found = full ? { join: near(o, 'join', a, b), meet: near(o, 'meet', a, b) } : null
  const now = found?.[side]
  const ok = now?.nearest.length === 1
  const up = side === 'join'
  const tones: Record<number, Paint | undefined> = {}
  now?.bounds.forEach((x) => { tones[x] = 'blue' })
  now?.nearest.forEach((x) => { tones[x] = ok ? 'now' : 'bad' })
  pair.forEach((x) => { tones[x] ??= 'pick' })
  const sign = up ? '∨' : '∧'
  const says = !full ? { title: `${N(pair)} is chosen.`, text: 'Tap a second point.' }
    : ok ? { title: `${o.names[a]} ${sign} ${o.names[b]} = ${o.names[now!.nearest[0]]}.`, text: `The ${up ? 'upper' : 'lower'} bounds of the two are ${now!.bounds.map((x) => o.names[x]).join(', ')}, and ${o.names[now!.nearest[0]]} is the ${up ? 'least' : 'greatest'} of them.` }
      : now!.bounds.length ? { title: `${o.names[a]} ${sign} ${o.names[b]} does not exist.`, text: `${N(now!.nearest)} are both ${up ? 'upper' : 'lower'} bounds, and neither is ${up ? 'below' : 'above'} the other. So there is no ${up ? 'least' : 'greatest'} one.` }
        : { title: `${o.names[a]} ${sign} ${o.names[b]} does not exist.`, text: `The two have no ${up ? 'upper' : 'lower'} bound at all.` }
  const next = () => { const i = bad.findIndex((g) => g.side === side && [g.a, g.b].every((x) => pair.includes(x))); const g = bad[(i + 1) % bad.length]; setPair([g.a, g.b]); setSide(g.side) }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Pairs without a join: {bad.filter((g) => g.side === 'join').length} of {all.length}</span><span>without a meet: {bad.filter((g) => g.side === 'meet').length}</span><span data-good={!bad.length || undefined} data-bad={!!bad.length || undefined}>{bad.length ? 'Not a lattice' : 'A lattice'}</span></>}
      top={<Pick label="Order" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Hasse o={o} at={at} tones={tones} lines={covers(o).map(([x, y]) => ({ a: x, b: y, tone: full && (up ? now!.bounds.includes(y) && (now!.bounds.includes(x) || pair.includes(x)) : now!.bounds.includes(x) && (now!.bounds.includes(y) || pair.includes(y))) ? 'blue' : undefined }))}
          marks={Object.fromEntries(pair.map((x) => [x, '•']))} label="The order. Tap two points." say={(x) => `${o.names[x]}${pair.includes(x) ? ', chosen' : ''}`} onNode={tap} />
        <div className="lg-side">
          <div className="lg-head">{full ? <>For <b>{N(pair)}</b></> : 'Tap two points'}</div>
          <div className="lg-list">
            {(['join', 'meet'] as Side[]).map((s) => { const f = found?.[s]; return <button key={s} type="button" className="lg-line dz-line" aria-pressed={side === s} disabled={!full} onClick={() => mine(() => setSide(s))}><span>{s === 'join' ? 'join ∨, going up' : 'meet ∧, going down'}</span><b data-bad={(f && f.nearest.length !== 1) || undefined}>{!f ? '' : f.nearest.length === 1 ? o.names[f.nearest[0]] : f.nearest.length ? `${f.nearest.map((x) => o.names[x]).join(' or ')}?` : 'none'}</b></button> })}
          </div>
          <div className="lg-note">White: the two points. Blue: their common bounds. Yellow: the nearest one. Red: two nearest ones, so none is.</div>
          <div className="chip-tries lg-left">
            {bad.length > 0 && <button type="button" onClick={() => mine(next)}>Next pair that fails</button>}
            <button type="button" onClick={() => mine(() => { const i = all.findIndex(([x, y]) => pair.includes(x) && pair.includes(y) && full); setPair(all[(i + 1) % all.length]) })}>Next pair</button>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
