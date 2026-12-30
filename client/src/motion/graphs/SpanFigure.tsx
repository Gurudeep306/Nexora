/* Edges are chosen until everything is joined and no cycle closes: a spanning tree. One edge more closes exactly one cycle. */
import { useMemo } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { colour, Net, plural, Steps, useDesk } from './Net.tsx'
import { count, pieces, readNet, treeCount, way } from './rules/net.ts'
import { trees } from './rules/trees.ts'
import type { GraphOf, SpanItem } from './spec.ts'

export function SpanFigure({ spec }: { spec: GraphOf<'span'> }) {
  const { which, s, set, pick, next, touched, mine, move } = useDesk(spec.items, (i: SpanItem) => ({ ...readNet(i), got: [] as number[], extra: null as number | null, tree: 0, turn: 0 }))
  const { names, at, edges, got, extra } = s
  const n = names.length
  const [all, total] = useMemo(() => [trees(n, edges), treeCount(n, edges)], [n, edges])
  const mineEdges = got.map((i) => edges[i])
  const p = pieces(n, mineEdges)
  const k = count(p)
  const E = (i: number) => names[edges[i][0]] + names[edges[i][1]]
  const round = extra === null ? [] : way(n, mineEdges, ...edges[extra])!
  const ring = extra === null ? [] : [extra, ...round.slice(1).map((v, i) => got.find((e) => edges[e].includes(v) && edges[e].includes(round[i]))!)]
  const add = (i: number) => {
    if (extra !== null) { if (ring.includes(i)) set({ got: [...got, extra].filter((x) => x !== i), extra: null }); else set({ extra: null }); return }
    if (got.includes(i)) set({ got: got.filter((x) => x !== i) })
    else if (p[edges[i][0]] === p[edges[i][1]]) set({ extra: i })
    else set({ got: [...got, i] })
  }
  const nextTree = () => { const t = (s.tree + 1) % all.length; set({ got: all[t], extra: null, tree: t }) }
  const box = usePlay(touched, 1000, () => { if (s.turn > n + 5) next(); else { set({ turn: s.turn + 1 }); if (extra !== null) set({ extra: null }); else if (k > 1) { const i = edges.findIndex(([a, b], j) => (j + s.turn) % 2 === 0 && p[a] !== p[b]); add(i >= 0 ? i : edges.findIndex(([a, b]) => p[a] !== p[b])) } else { const i = edges.findIndex((_, j) => !got.includes(j)); if (i >= 0) set({ extra: i }) } } })
  const says = extra !== null ? { title: `${E(extra)} closes a cycle of ${ring.length} edges.`, text: `Its ends were joined already. Tap any edge of the cycle to take it out: then no cycle is left.` }
    : k === 1 ? { title: 'A spanning tree.', text: `All ${n} vertices are joined by ${n - 1} edges. One edge less and it falls apart, one more and a cycle closes.` }
      : { title: `${plural(got.length, 'edge')}, ${k} pieces.`, text: `Each edge that closes no cycle joins two pieces: ${n} − ${got.length} = ${k}.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>{n} vertices, so a tree has {n - 1} edges</span><span>This graph has {plural(total, 'spanning tree')}</span></>}
      top={<Pick label="Graph" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Net names={names} at={at} edges={edges} nodes={p.map((x) => (k === 1 ? 'new' : p.filter((y) => y === x).length > 1 ? colour(x) : undefined))} lines={edges.map((_, i) => (ring.includes(i) ? (i === extra ? 'bad' : 'now') : got.includes(i) ? 'new' : 'dim'))} label="The graph. Tap an edge to choose it." onEdge={(e) => mine(() => add(e))} onMove={move} />
        <div className="lg-side">
          <div className="lg-head">Chosen: <b>{got.length ? got.map(E).join(' ') : 'nothing yet'}</b></div>
          <Steps>
            <button type="button" onClick={() => mine(nextTree)}>Next spanning tree</button>
            <button type="button" disabled={!got.length} onClick={() => mine(() => set({ got: [], extra: null }))}>No edges</button>
          </Steps>
          <div className="lg-note">{k === 1 && extra === null ? `Tree ${all.findIndex((t) => t.join() === [...got].sort((a, b) => a - b).join()) + 1} of ${total}. Tap a grey edge to swap it in.` : 'Tap the edges one after the other.'}</div>
        </div>
      </Desk>
    </Shell>
  )
}
