/* Pairs without a common end. When it cannot be made larger on the spot, a path that changes between free and chosen edges may still do it. */
import { useMemo } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { list, Net, plural, Steps, useDesk } from './Net.tsx'
import { readNet } from './rules/net.ts'
import { augment, flip, largest, matchings, smallCover } from './rules/paint.ts'
import type { GraphOf, MatchItem } from './spec.ts'

export function MatchFigure({ spec }: { spec: GraphOf<'match'> }) {
  const { which, s, set, pick, next, touched, mine, move } = useDesk(spec.items, (i: MatchItem) => ({ ...readNet(i), m: i.start ?? [], path: null as number[] | null, no: null as number | null, cover: false }))
  const { names, at, edges, m, path, no, cover } = s
  const n = names.length
  const E = (i: number) => names[edges[i][0]] + names[edges[i][1]]
  const better = useMemo(() => augment(n, edges, m), [n, edges, m])
  const know = useMemo(() => ({ most: largest(n, edges).length, all: matchings(edges), cover: smallCover(n, edges) }), [n, edges])
  const taken = new Set(m.flatMap((i) => edges[i]))
  const alone = names.flatMap((_, v) => (taken.has(v) ? [] : [v]))
  const tap = (e: number) => {
    if (m.includes(e)) set({ m: m.filter((x) => x !== e), path: null, no: null, cover: false })
    else if (edges[e].some((v) => taken.has(v))) set({ no: e, path: null, cover: false })
    else set({ m: [...m, e].sort((a, b) => a - b), path: null, no: null, cover: false })
  }
  const box = usePlay(touched, 1700, () => { if (path) set({ m: flip(m, path), path: null }); else if (better) set({ path: better }); else if (!cover) set({ cover: true }); else next() })
  const perfect = know.all[n / 2] ?? 0
  const total = know.all.reduce((a, b) => a + b, 0)
  const blockers = no === null ? [] : edges[no].filter((v) => taken.has(v))
  const cov = know.cover
  const says = cover ? { title: `${list(cov.map((v) => names[v]))} ${cov.length === 1 ? 'touches' : 'touch'} every edge.`, text: cov.length === know.most ? `Each chosen edge needs a vertex of its own in this set, so no matching has more than ${cov.length} edges.` : `A cover of ${cov.length}, a matching of ${know.most}: here the two sizes differ, because the graph has an odd cycle.` }
    : no !== null ? { title: `${E(no)} does not fit.`, text: `${list(blockers.map((v) => names[v]))} ${blockers.length === 1 ? 'has' : 'have'} a partner already.` }
      : path ? { title: path.length === 1 ? `${E(path[0])} fits right away.` : `A path of ${path.length} edges: free, chosen, free, …`, text: path.length === 1 ? 'Both ends are alone.' : `It begins and ends at a vertex that is alone. Swap free and chosen along it, and there is one pair more.` }
        : better ? { title: `${plural(m.length, 'pair')}, but more are possible.`, text: `Alone: ${list(alone.map((v) => names[v]))}. Tap free edges, or look for a path that helps.` }
          : { title: `${plural(m.length, 'pair')}: more cannot be.`, text: alone.length ? `No such path is left between the vertices that are alone.` : 'Nobody is alone: a perfect matching.' }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Largest matching: {know.most}</span><span>Smallest cover: {cov.length}</span><span>Perfect matchings: {perfect}</span><span>All matchings, the empty one too: {total}</span></>}
      top={<Pick label="Graph" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Net names={names} at={at} edges={edges} nodes={names.map((_, v) => (cover ? (cov.includes(v) ? 'now' : undefined) : blockers.includes(v) ? 'bad' : taken.has(v) ? 'new' : undefined))} lines={edges.map((_, e) => (e === no ? 'bad' : m.includes(e) ? 'new' : path?.includes(e) ? 'now' : cover ? undefined : 'dim'))} label="The graph. Tap an edge to choose it as a pair." onEdge={(e) => mine(() => tap(e))} onMove={move} />
        <div className="lg-side">
          <div className="lg-head">Pairs: <b>{m.length ? m.map(E).join(' ') : 'none'}</b></div>
          <Steps>
            {path ? <button type="button" onClick={() => mine(() => set({ m: flip(m, path), path: null }))}>Swap along the path</button> : <button type="button" disabled={!better} onClick={() => mine(() => set({ path: better, no: null, cover: false }))}>Find a path that helps</button>}
            <button type="button" aria-pressed={cover} onClick={() => mine(() => set({ cover: !cover, path: null, no: null }))}>Smallest cover</button>
            <button type="button" disabled={!m.length} onClick={() => mine(() => set({ m: [], path: null, no: null, cover: false }))}>No pairs</button>
            <button type="button" onClick={() => mine(() => pick(which))}>Start again</button>
          </Steps>
          <div className="lg-note">Matchings with 0, 1, 2 … edges: {know.all.join(', ')}.</div>
        </div>
      </Desk>
    </Shell>
  )
}
