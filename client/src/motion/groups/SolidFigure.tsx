/* A body that is brought back onto its own place. Two turns, one after the other, are one turn: the reader writes the table by turning. */
import { lazy, Suspense, useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { useInView } from '../inView.ts'
import { usePrefersReduced } from '../MotionStage.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { cell, Grid, type Tints } from './Grid.tsx'
import { readOp, TURNS, type Body } from './rules/group.ts'
import type { GroupOf } from './spec.ts'

const Solid3D = lazy(() => import('./live/Solid3D.tsx'))
export const CORNERS = 'PQRS'
/** Where the places stand, in turns of a circle; and half the size of the body. */
export const PLACES: Record<Body, [number, number][]> = {
  triangle: [90, 210, 330].map((d) => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]),
  square: [225, 315, 45, 135].map((d) => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]),
  brick: [[-1.05, -0.58], [1.05, -0.58], [1.05, 0.58], [-1.05, 0.58]],
}
export interface SolidProps { body: Body; /** The turns made so far, in order. */ turns: number[] }
/** The same without 3D: who stands where, and which side is up. */
function Flat({ body, turns }: SolidProps) {
  const { maps } = TURNS[body]
  const at = CORNERS.slice(0, maps[0].length).split('').map((_, c) => turns.reduce((p, g) => maps[g][p], c))
  const over = turns.filter((g) => names(body)[g] !== 'e' && !'rst'.includes(names(body)[g]) && !(body === 'brick' && g === 1)).length % 2 === 1
  const P = PLACES[body]
  const xy = (k: number) => [160 + P[k][0] * 86, 128 - P[k][1] * 86]
  return (
    <svg className="dz-graph" viewBox="30 14 260 224" role="img" aria-label="The body from above">
      <polygon className="gp-body" data-over={over || undefined} points={P.map((_, k) => xy(k).join(',')).join(' ')} />
      {at.map((p, c) => <text key={c} className="gp-corner" x={xy(p)[0] * 0.8 + 32} y={xy(p)[1] * 0.8 + 25}>{CORNERS[c]}</text>)}
      {P.map((_, k) => <text key={k} className="gp-place" x={xy(k)[0] * 1.17 - 27} y={xy(k)[1] * 1.17 - 22}>{k + 1}</text>)}
    </svg>
  )
}
const names = (b: Body) => TURNS[b].names

export function SolidFigure({ spec }: { spec: GroupOf<'solid'> }) {
  const reduced = usePrefersReduced()
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const { names: N, t } = useMemo(() => readOp({ body: item.body }), [item])
  const n = N.length
  const start = (i: number): [number, number] => { const l = TURNS[spec.items[i].body].names; return [l.indexOf(spec.items[i].first), l.indexOf(spec.items[i].then)] }
  const [two, setTwo] = useState(() => start(0))
  const [done, setDone] = useState(0)
  const [known, setKnown] = useState<Set<string>>(() => new Set())
  const [live, setLive] = useState(false)
  const pick = (i: number) => { setWhich(i); setTwo(start(i)); setDone(0); setKnown(new Set()) }
  const go = () => { if (done === 1) setKnown(new Set([...known, cell(...two)])); setDone(Math.min(2, done + 1)) }
  const box = usePlay(touched, 2300, () => { if (done < 2) go(); else if (known.size === 1) { setTwo([two[1], two[0]]); setDone(0) } else pick((which + 1) % spec.items.length) })
  const { seen } = useInView(box)
  const mine = (f: () => void) => { setTouched(true); f() }
  const [x, y] = two
  const z = t[x][y]
  const about = TURNS[item.body].about
  const choose = (a: number, b: number) => mine(() => { setTwo([a, b]); setDone(0) })
  const tints: Tints = { [cell(x, y)]: 'now' }
  known.forEach((k) => { tints[k] ??= 'blue' })
  const other = known.has(cell(y, x)) && known.has(cell(x, y)) && x !== y
  const says = done === 0 ? { title: 'The body lies on its place.', text: `First ${N[x]}: ${about[x]}. Then ${N[y]}: ${about[y]}.` }
    : done === 1 ? { title: `After ${N[x]}.`, text: `Corner P now stands on place ${TURNS[item.body].maps[x][0] + 1}. Next ${N[y]}: ${about[y]}. The places stay where they are.` }
      : { title: `${N[x]} · ${N[y]} = ${N[z]}.`, text: `The body lies as after one single turn, ${N[z]}: ${about[z]}.${other ? (z === t[y][x] ? ` The other way round gives the same.` : ` The other way round gives ${N[t[y][x]]}: the order matters.`) : ''}` }
  const board: SolidProps = { body: item.body, turns: two.slice(0, done) }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>{n} ways to lie on its place</span><span>Written: {known.size} of {n * n}</span></>}
      top={<Pick label="Body" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box}>
        <div className="wd">
          <div className="wd-board gp-board">
            <div data-hidden={live || undefined}><Flat {...board} /></div>
            <Suspense fallback={null}><Solid3D key={item.body} {...board} still={reduced} active={seen} ready={setLive} /></Suspense>
          </div>
          <div className="wd-side">
            <Grid names={N} t={t} tints={tints} heads={{ [x]: 'now' }} label="First the row, then the column. Tap a cell to make its two turns." value={(a, b) => (known.has(cell(a, b)) ? N[t[a][b]] : '')} say={(a, b) => `first ${N[a]}, then ${N[b]}`} onCell={choose} />
            <div className="chip-tries lg-left">
              <button type="button" disabled={done === 2} onClick={() => mine(go)}>{done ? `Then ${N[y]}` : `First ${N[x]}`}</button>
              <button type="button" disabled={!done} onClick={() => mine(() => setDone(0))}>Back to its place</button>
              <button type="button" onClick={() => choose(y, x)}>Other order</button>
              <button type="button" disabled={known.size === n * n} onClick={() => mine(() => setKnown(new Set(t.flatMap((r, a) => r.map((_, b) => cell(a, b))))))}>Write all</button>
            </div>
            <div className="lg-note">Tap a cell: first the turn of its row, then that of its column.</div>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
