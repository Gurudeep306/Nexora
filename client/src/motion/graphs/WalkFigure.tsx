/* A pencil on a graph. In one kind of walk every edge is used once, in the other every vertex is visited once. The reader walks and sees where it gets stuck. */
import { useMemo } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { list, Net, Steps, useDesk } from './Net.tsx'
import { degrees, readNet } from './rules/net.ts'
import { euler, finish, hamilton, odd, tooMany } from './rules/tour.ts'
import type { GraphOf, WalkItem } from './spec.ts'

export function WalkFigure({ spec }: { spec: GraphOf<'walk'> }) {
  const { item, which, s, set, pick, next, touched, mine, move } = useDesk(spec.items, (i: WalkItem) => ({ ...readNet(i, i.mode === 'edges'), used: [] as number[], v: [i.start], proof: false }))
  const { names, at, edges, used, v, proof } = s
  const n = names.length
  const byEdge = item.mode === 'edges'
  const here = v.at(-1)!
  const know = useMemo(() => ({ odd: odd(n, edges), kind: euler(n, edges), cycle: byEdge ? null : hamilton(n, edges, [0], true), path: byEdge ? null : Array.from({ length: n }, (_, x) => hamilton(n, edges, [x], false)).find((x) => x) ?? null, block: byEdge ? null : tooMany(n, edges) }), [n, edges, byEdge])
  const d = degrees(n, edges)
  const free = edges.flatMap((e, i) => (e.includes(here) && !used.includes(i) && (byEdge || !v.includes(e[0] === here ? e[1] : e[0])) ? [i] : []))
  const go = (e: number) => set({ used: [...used, e], v: [...v, edges[e][0] === here ? edges[e][1] : edges[e][0]], proof: false })
  const done = byEdge ? used.length === edges.length : v.length === n
  const home = byEdge ? here === v[0] && used.length > 0 : done && edges.some((e) => e.includes(here) && e.includes(v[0]))
  /** How it can go on from here, as edges. */
  const rest = useMemo(() => {
    if (done) return []
    if (byEdge) return finish(n, edges, used, here)
    const w = hamilton(n, edges, v, true) ?? hamilton(n, edges, v, false)
    return w && w.slice(v.length).map((x, i, l) => edges.findIndex((e) => e.includes(x) && e.includes(i ? l[i - 1] : here)))
  }, [n, edges, used, v, here, byEdge, done])
  const begin = (x: number) => set({ v: [x], used: [], proof: false })
  const box = usePlay(touched, 750, () => { if (done || (!free.length && !rest?.length)) { if (know.block && !proof && !byEdge) set({ proof: true }); else next() } else go(rest?.length ? rest[0] : free[0]) })
  const stuck = !done && !free.length
  const N = (x: number) => names[x]
  const says = proof && know.block ? { title: `Take ${list(know.block.map(N))} away.`, text: `More than ${know.block.length} pieces are left. A cycle through all vertices can fall into at most ${know.block.length} pieces when ${know.block.length} vertices go. So there is none.` }
    : done ? { title: byEdge ? (home ? 'Every edge once, and back at the start.' : `Every edge once. It ends at ${N(here)}.`) : home ? 'Every vertex once, and the way back is there.' : `Every vertex once. From ${N(here)} no edge leads back to ${N(v[0])}.`, text: byEdge ? (home ? 'An Euler circuit.' : `An Euler trail: it runs from one odd vertex to the other.`) : home ? 'A Hamilton cycle.' : 'A Hamilton path, not a cycle.' }
      : stuck ? { title: `Stuck at ${N(here)}.`, text: byEdge ? `${edges.length - used.length} edges are left, but all ${d[here]} edges at ${N(here)} are used. ${d[here] % 2 ? 'Its degree is odd: the last visit found no way out.' : 'It was the start: the way closed too early. Take a step back.'}` : `All neighbours were visited, and ${n - v.length} vertices are left.` }
        : { title: `At ${N(here)}: ${used.length ? `${used.length} ${used.length === 1 ? 'step' : 'steps'} done.` : 'the start.'}`, text: byEdge ? `Tap a neighbour to go on. Free edges here: ${free.length}.` : `Tap a neighbour that was not visited yet: ${free.length ? list(free.map((e) => N(edges[e][0] === here ? edges[e][1] : edges[e][0]))) : 'none'}.` }
  const tags = edges.map((_, i) => { const k = used.indexOf(i); return k < 0 ? undefined : `${k + 1}` })
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={byEdge ? <><span>Odd vertices: {know.odd.length ? list(know.odd.map(N)) : 'none'}</span><span>{{ circuit: 'Euler circuit: from every start', trail: 'Euler trail: only between the two odd ones', none: 'Neither circuit nor trail' }[know.kind]}</span></> : <><span>Hamilton cycle: {know.cycle ? 'yes' : 'no'}</span><span>Hamilton path: {know.path ? 'yes' : 'no'}</span></>}
      top={<Pick label="Graph" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Net names={names} at={at} edges={edges} tags={tags} marks={byEdge ? d : undefined} gone={proof && know.block ? { nodes: know.block } : undefined} nodes={names.map((_, x) => (x === here ? 'now' : x === v[0] ? 'new' : v.includes(x) ? 'blue' : byEdge && d[x] % 2 ? 'bad' : undefined))} lines={edges.map((_, i) => (used.includes(i) ? 'now' : free.includes(i) ? 'blue' : undefined))} label="The graph. Tap a neighbour to walk there."
          onNode={(x) => mine(() => { if (!used.length) { const e = free.find((i) => edges[i].includes(x)); if (e === undefined || x === here) begin(x); else go(e) } else { const e = free.find((i) => edges[i].includes(x) && x !== here); if (e !== undefined) go(e) } })} onEdge={(e) => mine(() => { if (free.includes(e)) go(e) })} onMove={move} />
        <div className="lg-side">
          <div className="lg-head">Way: <b>{v.map(N).join(' ')}</b></div>
          <Steps>
            <button type="button" disabled={!used.length} onClick={() => mine(() => set({ used: used.slice(0, -1), v: v.slice(0, -1), proof: false }))}>One step back</button>
            <button type="button" disabled={!rest?.length} onClick={() => mine(() => go(rest![0]))}>{rest || done ? 'A good next step' : 'No way to finish from here'}</button>
            <button type="button" disabled={!used.length} onClick={() => mine(() => begin(v[0]))}>From the start</button>
            {!byEdge && !know.cycle && know.block && <button type="button" aria-pressed={proof} onClick={() => mine(() => set({ proof: !proof }))}>Why is there no cycle?</button>}
          </Steps>
          <Steps>{names.map((x, i) => <button key={x} type="button" aria-pressed={v[0] === i} onClick={() => mine(() => begin(i))}>Start {x}</button>)}</Steps>
        </div>
      </Desk>
    </Shell>
  )
}
