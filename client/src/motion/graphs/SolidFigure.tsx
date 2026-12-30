/* A body with flat sides is a planar graph: look in through one side and it lies flat on the table. In live 3D, with Euler's sum beside it. */
import { lazy, Suspense, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { useInView } from '../inView.ts'
import { usePrefersReduced } from '../MotionStage.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Steps, useDesk } from './Net.tsx'
import { BODIES, flat } from './rules/body.ts'
import type { GraphOf } from './spec.ts'

const Body3D = lazy(() => import('./live/Body3D.tsx'))
const SIDES: Record<number, string> = { 3: 'triangles', 4: 'squares', 5: 'pentagons' }
export function SolidFigure({ spec }: { spec: GraphOf<'solid'> }) {
  const { item, which, s, set, pick, next, touched, mine } = useDesk(spec.items, () => ({ at: [], open: 0, turn: 0 }))
  const [live, setLive] = useState(false)
  const reduced = usePrefersReduced()
  const b = BODIES[item.body]
  const [V, E, F, k] = [b.v.length, b.edges.length, b.faces.length, b.faces[0].length]
  const at = (2 * E) / V
  const box = usePlay(touched, 2600, () => { if (s.turn < 2) set({ open: s.turn ? 0 : 1, turn: s.turn + 1 }); else next() })
  const { seen } = useInView(box)
  const says = s.open > 0.98 ? { title: 'Flat, and no two edges cross.', text: `The top side has become the outside, so nothing was lost: still ${F} faces. V − E + F = ${V} − ${E} + ${F} = 2.` }
    : s.open > 0.02 ? { title: 'The top side opens.', text: 'The edges bend apart, but no edge is cut and none is added.' }
      : { title: `${V} vertices, ${E} edges, ${F} faces.`, text: `${F} ${SIDES[k]} have ${F} · ${k} = ${F * k} sides, and two sides make an edge: ${F * k} / 2 = ${E}.` }
  const plan = flat(b)
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>V − E + F = {V} − {E} + {F} = {V - E + F}</span><span>{at} edges at every vertex</span><span>3V − 6 = {3 * V - 6}{E === 3 * V - 6 ? ' = E: no edge more fits' : ` ≥ ${E}`}</span></>}
      top={<Pick label="Body" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box}>
        <div className="wd">
          <div className="wd-board gr-board">
            <svg data-hidden={live || undefined} viewBox="-2.6 -2.6 5.2 5.2" role="img" aria-label={`The ${item.body} laid flat`}>{b.edges.map(([p, q], i) => <line key={i} x1={plan[p][0]} y1={plan[p][2]} x2={plan[q][0]} y2={plan[q][2]} />)}{plan.map((p, i) => <circle key={i} cx={p[0]} cy={p[2]} r={0.09} />)}</svg>
            <Suspense fallback={null}><Body3D key={item.body} body={item.body} open={s.open} still={reduced} active={seen} ready={setLive} /></Suspense>
          </div>
          <div className="wd-side">
            <label className="gr-slide"><span>Open the top side</span><input type="range" min={0} max={1} step={0.01} value={s.open} aria-valuetext={`${Math.round(s.open * 100)} percent flat`} onChange={(e) => mine(() => set({ open: +e.target.value }))} /></label>
            <Steps><button type="button" aria-pressed={s.open === 0} onClick={() => mine(() => set({ open: 0 }))}>Body</button><button type="button" aria-pressed={s.open === 1} onClick={() => mine(() => set({ open: 1 }))}>Flat</button></Steps>
            <ul className="dz-parts"><li data-tone="c1">V = {V}</li><li data-tone="c2">E = {E}</li><li data-tone="c3">F = {F}, each with {k} edges</li></ul>
            <div className="lg-note">Drag the body to turn it.</div>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
