/* A lattice that is a box of steps in space: join and meet are corners. Stood on its lowest corner, the box is the Hasse diagram. */
import { lazy, Suspense, useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { useInView } from '../inView.ts'
import { usePrefersReduced } from '../MotionStage.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Hasse, type Paint } from './Hasse.tsx'
import { covers, inBlock, over, places, under, type Order } from './rules/order.ts'
import type { BlockItem, SetsOf } from './spec.ts'

const Block3D = lazy(() => import('./live/Block3D.tsx'))
export interface BlockProps { tops: number[]; points: number[][]; names: string[]; tones: Record<number, Paint | undefined>; /** Between the meet and the join. */ inside: boolean[]; corner: boolean; onTap: (k: number) => void }
export function nameOf(p: number[], i: BlockItem): string {
  if (i.as === 'numbers') return String(p.reduce((n, e, k) => n * i.primes![k] ** e, 1))
  if (i.as === 'bits') return p.join('')
  return p.some(Boolean) ? `{${p.flatMap((e, k) => (e ? ['abc'[k]] : [])).join(',')}}` : '∅'
}
export function BlockFigure({ spec }: { spec: SetsOf<'block'> }) {
  const reduced = usePrefersReduced()
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const points = useMemo(() => inBlock(item.tops), [item])
  const names = useMemo(() => points.map((p) => nameOf(p, item)), [points, item])
  const o = useMemo((): Order => ({ names, leq: points.map((p) => points.map((q) => p.every((e, k) => e <= q[k]))) }), [names, points])
  const at = useMemo(() => places(o), [o])
  const find = (p: number[]) => points.findIndex((q) => q.join() === p.join())
  const start = (i: number) => { const all = inBlock(spec.items[i].tops); return spec.items[i].pick.map((n) => all.findIndex((p) => nameOf(p, spec.items[i]) === n)) }
  const [pair, setPair] = useState(() => start(0))
  const [corner, setCorner] = useState(false)
  const [live, setLive] = useState(false)
  const pick = (i: number) => { if (spec.items[i].tops.join() !== item.tops.join()) setPair(start(i)); setWhich(i) }
  const box = usePlay(touched, 3000, () => { if (!corner) setCorner(true); else { setCorner(false); pick((which + 1) % spec.items.length) } })
  const { seen } = useInView(box)
  const mine = (f: () => void) => { setTouched(true); f() }
  const full = pair.length === 2
  const [p, q] = pair.map((k) => points[k])
  const [up, down] = full ? [find(over(p, q)), find(under(p, q))] : [-1, -1]
  const tones: Record<number, Paint | undefined> = {}
  if (full) { tones[up] = 'now'; tones[down] = 'blue' }
  pair.forEach((k) => { tones[k] ??= 'pick' })
  const inside = points.map((r) => full && r.every((e, k) => e >= Math.min(p[k], q[k]) && e <= Math.max(p[k], q[k])))
  const last = p
  const other = last.every((e, k) => e === 0 || e === item.tops[k]) ? names[find(last.map((e, k) => item.tops[k] - e))] : null
  const tap = (k: number) => mine(() => setPair(pair.length === 1 && pair[0] !== k ? [...pair, k] : [k]))
  const words = { numbers: ['lcm', 'gcd', 'the greater exponent of each prime', 'the smaller one'], sets: ['union', 'intersection', 'everything that is in one of them', 'only what is in both'], bits: ['or', 'and', 'the greater digit at each place', 'the smaller one'] }[item.as]
  const board = { tops: item.tops, points, names, tones, inside, corner, onTap: tap }
  const flat = item.tops.filter(Boolean).length < 3
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={full ? { title: `${names[pair[0]]} ∨ ${names[pair[1]]} = ${names[up]}, ${names[pair[0]]} ∧ ${names[pair[1]]} = ${names[down]}.`, text: `The two points span a smaller box. Its greatest corner takes ${words[2]}, its least corner ${words[3]}.` } : { title: `${names[pair[0]]} is chosen.`, text: 'Tap a second point.' }}
      facts={<><span>{points.length} points</span><span>Complement of {names[pair[0]]}: {other ?? 'none'}</span><span data-good={item.tops.every((t) => t === 1) || undefined}>{item.tops.every((t) => t === 1) ? 'Every point is a corner: a Boolean lattice' : 'Some points are no corners: not Boolean'}</span></>}
      top={<Pick label="Lattice" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box}>
        <div className="wd">
          <div className="wd-board dz-table">
            <div data-hidden={live || undefined}><Hasse o={o} at={at} tones={tones} lines={covers(o).map(([a, b]) => ({ a, b, tone: inside[a] && inside[b] ? 'blue' : undefined }))} label="The lattice as a diagram" onNode={tap} /></div>
            <Suspense fallback={null}><Block3D {...board} still={reduced} active={seen} ready={setLive} /></Suspense>
          </div>
          <div className="wd-side">
            <div className="lg-list">
              <div className="lg-line dz-line"><span>∨ is {words[0]}</span><b>{full ? names[up] : ''}</b></div>
              <div className="lg-line dz-line"><span>∧ is {words[1]}</span><b>{full ? names[down] : ''}</b></div>
            </div>
            <div className="chip-seg" role="group" aria-label="How it stands"><button type="button" aria-pressed={!corner} onClick={() => mine(() => setCorner(false))}>{flat ? 'Lying' : 'As a box'}</button><button type="button" aria-pressed={corner} onClick={() => mine(() => setCorner(true))}>On its corner</button></div>
            <div className="dz-picks dz-names-row" role="group" aria-label="Points">{names.map((n, k) => <button key={n} type="button" aria-pressed={pair.includes(k)} onClick={() => tap(k)}>{n}</button>)}</div>
            <div className="lg-note">Drag to turn it. On its corner, higher means greater: that is the Hasse diagram.</div>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
