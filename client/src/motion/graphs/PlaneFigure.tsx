/* Can it be drawn without a crossing? The reader pulls the vertices apart. When the last crossing goes, the faces light up and Euler's sum stands there. */
import { useMemo } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { list, Net, plural, Steps, useDesk } from './Net.tsx'
import { readNet, TALL, WIDE } from './rules/net.ts'
import { crossings, faces, heart, planar, whole } from './rules/plane.ts'
import type { GraphOf, PlaneItem } from './spec.ts'

const FILL = ['#8fc7e8', '#7fcbb0', '#e8b09a', '#c3b3e6', '#cfd6a0', '#f7b733']
export function PlaneFigure({ spec }: { spec: GraphOf<'plane'> }) {
  const { item, which, s, set, pick, next, touched, mine, glide, move } = useDesk(spec.items, (i: PlaneItem) => ({ ...readNet(i), out: [] as number[], face: null as number | null, why: false }))
  const { names, at, out } = s
  const n = names.length
  const kept = useMemo(() => s.edges.map((_, i) => i).filter((i) => !out.includes(i)), [s.edges, out])
  const edges = useMemo(() => kept.map((i) => s.edges[i]), [kept, s.edges])
  const x = crossings(at, edges)
  const one = whole(n, edges)
  const can = useMemo(() => planar(n, edges), [n, edges])
  const core = useMemo(() => (can ? null : heart(n, edges)), [can, n, edges])
  const flat = !x.length && one
  const f = flat ? faces(at, edges) : []
  const lit = s.face !== null && s.face < f.length ? s.face : null
  const goal = item.flat
  const box = usePlay(touched, 2300, () => { if (x.length && goal) glide(goal, 1300); else if (core && !s.why) set({ why: true }); else if (f.length && (lit ?? -1) < Math.min(f.length, 3) - 1) set({ face: (lit ?? -1) + 1 }); else next() })
  const N = (v: number) => names[v]
  const says = lit !== null ? { title: `Face ${lit + 1} has ${f[lit].length} edges round it.`, text: `${lit ? '' : 'It is the outer face, all the paper outside. '}Each edge lies on two sides, so all faces together: ${f.map((w) => w.length).join(' + ')} = ${f.reduce((a, w) => a + w.length, 0)} = 2 · ${edges.length}.` }
    : s.why && core ? { title: `Inside it sits ${core.kind}.`, text: `The corners are ${list(core.corners.map(N))}, joined by the red lines. ${core.kind} cannot be drawn without a crossing, so neither can the graph.` }
      : flat ? { title: 'No crossing.', text: `V − E + F = ${n} − ${edges.length} + ${f.length} = ${n - edges.length + f.length}. Pull the vertices about: the number of faces stays.` }
        : { title: `${plural(x.length, 'crossing')}.`, text: can ? 'Drag the vertices until no red dot is left.' : 'Drag as you like: one will always be left.' }
  const under = f.slice(1).map((w, i) => <path key={i} className="gr-face" d={`M${w.map((v) => at[v].join(' ')).join('L')}Z`} style={{ fill: FILL[i % 6], fillOpacity: lit === i + 1 ? 0.6 : lit === null ? 0.24 : 0.1 }} onClick={() => mine(() => set({ face: i + 1 }))} />)
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>V = {n}, E = {edges.length}{flat ? `, F = ${f.length}` : ''}</span><span>3V − 6 = {3 * n - 6}{edges.length > 3 * n - 6 ? ': too many edges' : ''}</span><span data-good={flat || undefined}>{flat ? 'Drawn flat' : can ? 'Planar' : 'Not planar'}</span></>}
      top={<Pick label="Graph" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Net names={names} at={at} edges={edges} lines={kept.map((_, k) => (s.why && core?.edges.includes(k) ? 'bad' : undefined))} nodes={names.map((_, v) => (s.why && core?.corners.includes(v) ? 'bad' : lit !== null && f[lit].includes(v) ? 'now' : undefined))} label="The drawing. Drag a vertex to move it." onMove={move} onEdge={item.cut && ((e) => mine(() => set({ out: [...out, kept[e]], face: null, why: false })))}
          under={<>{lit === 0 && <path className="gr-face" fillRule="evenodd" d={`M4 4H${WIDE - 4}V${TALL - 4}H4ZM${f[0].map((v) => at[v].join(' ')).join('L')}Z`} style={{ fill: '#f7b733', fillOpacity: 0.3 }} />}{under}</>}
          over={x.map((c, i) => <circle key={i} className="gr-cross" cx={c.x} cy={c.y} r={5.5} />)} />
        <div className="lg-side">
          <Steps>
            {goal && <button type="button" disabled={!x.length} onClick={() => mine(() => glide(goal, 1300))}>Untangle it</button>}
            {core && <button type="button" aria-pressed={s.why} onClick={() => mine(() => set({ why: !s.why }))}>Why not?</button>}
            {!!out.length && <button type="button" onClick={() => mine(() => set({ out: [], why: false, face: null }))}>Put the edges back</button>}
            <button type="button" onClick={() => mine(() => pick(which))}>Start again</button>
          </Steps>
          {flat && <div className="gr-words" role="group" aria-label="Faces">{f.map((w, i) => <button key={i} type="button" aria-pressed={lit === i} onClick={() => mine(() => set({ face: lit === i ? null : i }))}>{i ? `Face ${i + 1}` : 'Outside'}: {w.length}</button>)}</div>}
          <div className="lg-note">{item.cut ? 'Tap an edge to take it out.' : 'Drag the vertices with a finger or the mouse.'}</div>
        </div>
      </Desk>
    </Shell>
  )
}
