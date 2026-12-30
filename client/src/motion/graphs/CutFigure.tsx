/* What holds a graph together? A vertex or an edge is taken out, and what is no longer joined drifts apart. */
import { useMemo } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { colour, list, Net, plural, Steps, useDesk } from './Net.tsx'
import { bridges, count, cutVertices, degrees, minCut, minCutVertices, pieces, readNet, TALL, WIDE, type Spot } from './rules/net.ts'
import type { CutItem, GraphOf } from './spec.ts'

/** Each piece moves away from the middle of the desk, the others follow the hole they leave. */
function apart(at: Spot[], p: number[]): Spot[] {
  const k = count(p)
  if (k < 2) return at
  const mid = Array.from({ length: k }, (_, i) => { const l = at.filter((_, v) => p[v] === i); return [l.reduce((s, q) => s + q[0], 0) / l.length, l.reduce((s, q) => s + q[1], 0) / l.length] })
  const c = [mid.reduce((s, q) => s + q[0], 0) / k, mid.reduce((s, q) => s + q[1], 0) / k]
  return at.map(([x, y], v) => { if (p[v] < 0) return [x, y]; const [dx, dy] = [mid[p[v]][0] - c[0], mid[p[v]][1] - c[1]]; const l = Math.hypot(dx, dy) || 1; return [Math.min(WIDE - 18, Math.max(18, x + (dx / l) * 24)), Math.min(TALL - 18, Math.max(18, y + (dy / l) * 24))] })
}
export function CutFigure({ spec }: { spec: GraphOf<'cut'> }) {
  const { which, s, set, pick, next, touched, mine, glide, move } = useDesk(spec.items, (i: CutItem) => { const g = readNet(i); return { ...g, home: g.at, v: [] as number[], e: [] as number[], turn: 0 } })
  const { names, edges, home, v: out, e: cut } = s
  const n = names.length
  const known = useMemo(() => ({ v: cutVertices(n, edges), e: bridges(n, edges), few: minCut(n, edges), points: minCutVertices(n, edges), least: Math.min(...degrees(n, edges)) }), [n, edges])
  const split = (v: number[], e: number[]) => pieces(n, edges.filter((_, i) => !e.includes(i)), v)
  const take = (v: number[], e: number[]) => { set({ v, e }); glide(apart(home, split(v, e))) }
  const p = split(out, cut)
  const k = count(p)
  const turns: [number[], number[]][] = [...known.v.map((v): [number[], number[]] => [[v], []]), [[], known.few]]
  const box = usePlay(touched, 1900, () => { if (s.turn < turns.length) { take(...turns[s.turn]); set({ turn: s.turn + 1 }) } else next() })
  const E = (i: number) => names[edges[i][0]] + names[edges[i][1]]
  const what = [...out.map((v) => names[v]), ...cut.map(E)]
  const says = !what.length ? { title: 'Everything hangs together.', text: 'Tap a vertex or an edge to take it out.' }
    : k > 1 ? { title: `Without ${list(what)} the graph falls into ${k} pieces.`, text: out.length === 1 && !cut.length ? `${names[out[0]]} is a cut vertex.` : cut.length === 1 && !out.length ? `${E(cut[0])} is a bridge: it lies on no cycle.` : `${!out.length && cut.length === known.few.length ? 'No smaller set of edges does it.' : 'Colours show the pieces.'}` }
      : { title: `Without ${list(what)} it still hangs together.`, text: cut.length === 1 && !out.length ? `${E(cut[0])} lies on a cycle, and the rest of the cycle is a way round.` : 'There is another way between the ones that are left.' }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Cut vertices: {known.v.length ? list(known.v.map((v) => names[v])) : 'none'}</span><span>Bridges: {known.e.length ? list(known.e.map(E)) : 'none'}</span><span>κ = {known.points ? known.points.length : n - 1}, λ = {known.few.length}, smallest degree {known.least}</span></>}
      top={<Pick label="Graph" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Net names={names} at={s.at} edges={edges} gone={{ nodes: out, edges: cut }} nodes={p.map((x) => (x < 0 || k < 2 ? undefined : colour(x)))} lines={edges.map((x) => (k > 1 ? colour(p[x[0]] < 0 ? p[x[1]] : p[x[0]]) : undefined))} label="The graph. Tap a vertex or an edge to take it out or put it back." say={(v) => `${names[v]}${out.includes(v) ? ', taken out' : ''}`}
          onNode={(v) => mine(() => take(out.includes(v) ? out.filter((x) => x !== v) : [...out, v], cut))} onEdge={(e) => mine(() => take(out, cut.includes(e) ? cut.filter((x) => x !== e) : [...cut, e]))} onMove={(v, q) => { move(v, q); set({ home: home.map((h, i) => (i === v ? q : h)) }) }} />
        <div className="lg-side">
          <div className="lg-head">Taken out: <b>{what.length ? what.join(' ') : 'nothing'}</b></div>
          <Steps>
            {known.v.map((v) => <button key={v} type="button" aria-pressed={out.length === 1 && out[0] === v && !cut.length} onClick={() => mine(() => take([v], []))}>Cut vertex {names[v]}</button>)}
            <button type="button" onClick={() => mine(() => take([], known.few))}>Fewest edges</button>
            {known.points && known.points.length > 1 && <button type="button" onClick={() => mine(() => take(known.points!, []))}>Fewest vertices</button>}
            <button type="button" disabled={!what.length} onClick={() => mine(() => take([], []))}>Put all back</button>
          </Steps>
          <div className="lg-note">{plural(k, 'component')} now. κ is the fewest vertices, λ the fewest edges that must go.</div>
        </div>
      </Desk>
    </Shell>
  )
}
