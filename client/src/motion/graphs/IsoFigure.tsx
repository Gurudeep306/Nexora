/* Two drawings: are they the same graph? The reader names a partner for each vertex, or lets the figure lay one drawing onto the other. */
import { useMemo } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Net, useDesk } from './Net.tsx'
import { differ, match, matrix, readNet } from './rules/net.ts'
import type { GraphOf, IsoItem } from './spec.ts'

export function IsoFigure({ spec }: { spec: GraphOf<'iso'> }) {
  const { which, s, set, pick, next, touched, mine, glide, move } = useDesk(spec.items, (i: IsoItem) => { const [a, b] = [readNet(i.first), readNet(i.second)]; return { a, b, at: a.at, bt: b.at, to: a.names.map(() => null as number | null), held: null as number | null, laid: false, told: false } })
  const { a, b, to, held } = s
  const n = a.names.length
  const [map, no] = useMemo(() => [match(n, a.edges, b.edges), differ(n, a.edges, n, b.edges)], [n, a, b])
  const [A, B] = useMemo(() => [matrix(n, a.edges), matrix(n, b.edges)], [n, a, b])
  const lay = (t: (number | null)[]) => glide(a.at.map((p, v) => (t[v] === null ? p : s.bt[t[v]!])), 1100)
  const box = usePlay(touched, 1900, () => { if (map && !to.includes(null)) { if (!s.laid) { set({ laid: true }); lay(to) } else next() } else if (map) set({ to: map }); else if (!s.told) set({ told: true }); else next() })
  const set2 = to.filter((x) => x !== null).length
  /** Edges on the left whose partners are not joined on the right, and the other way round. */
  const bad = a.edges.map(([x, y]) => to[x] !== null && to[y] !== null && !B[to[x]!][to[y]!])
  const back = b.names.map((_, w) => to.indexOf(w))
  const badB = b.edges.map(([x, y]) => back[x] >= 0 && back[y] >= 0 && !A[back[x]][back[y]])
  const wrong = bad.filter(Boolean).length + badB.filter(Boolean).length
  const all = set2 === n && !wrong
  const says = s.told && no ? { title: 'They are different graphs.', text: `The number of ${no.what} does not agree: ${no.first} on the left, ${no.second} on the right.`.replace('The number of degrees does', 'The degrees do').replace('The number of neighbours of the vertices does', 'The neighbours of the vertices do') }
    : held !== null ? { title: `Who is the partner of ${a.names[held]}?`, text: 'Tap a vertex on the right.' }
      : all ? { title: 'The same graph.', text: `${s.laid ? 'Laid onto the partners, every line falls on a line.' : 'Every edge has an edge as its partner, and nothing is left over.'}` }
        : wrong ? { title: 'This cannot be right.', text: `${wrong} red ${wrong === 1 ? 'edge has' : 'edges have'} no partner on the other side.` }
          : { title: `${set2} of ${n} vertices have a partner.`, text: 'Tap a vertex on the left, then its partner on the right.' }
  const line = (l: boolean[], done: (e: number) => boolean) => l.map((x, e) => (x ? 'bad' as const : done(e) ? 'new' as const : undefined))
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>{n} vertices on both sides</span><span>{a.edges.length} and {b.edges.length} edges</span></>}
      top={<Pick label="Pair" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box}>
        <div className="gr-pair">
          <Net names={a.names} at={s.at} edges={a.edges} picked={held} nodes={to.map((x) => (x === null ? undefined : 'blue'))} lines={line(bad, (e) => a.edges[e].every((v) => to[v] !== null))} label="The first drawing" say={(v) => `${a.names[v]}${to[v] === null ? '' : `, partner ${b.names[to[v]!]}`}`} onNode={(v) => mine(() => set({ held: held === v ? null : v, told: false }))} onMove={move} />
          <Net names={b.names} at={s.bt} edges={b.edges} marks={back.map((v) => (v < 0 ? undefined : a.names[v]))} nodes={back.map((v) => (v < 0 ? undefined : 'blue'))} lines={line(badB, (e) => b.edges[e].every((v) => back[v] >= 0))} label="The second drawing" say={(w) => `${b.names[w]}${back[w] < 0 ? '' : `, partner of ${a.names[back[w]]}`}`} onNode={(w) => { if (held !== null) mine(() => set({ to: to.map((x, v) => (v === held ? w : x === w ? null : x)), held: null })) }} onMove={(w, p) => mine(() => set({ bt: s.bt.map((q, i) => (i === w ? p : q)) }))} />
        </div>
        <div className="chip-tries">
          {map ? <button type="button" onClick={() => mine(() => set({ to: map, held: null }))}>Find partners</button> : <button type="button" onClick={() => mine(() => set({ told: true, held: null }))}>What tells them apart?</button>}
          <button type="button" disabled={!all || s.laid} onClick={() => mine(() => { set({ laid: true }); lay(to) })}>Lay the first onto the second</button>
          <button type="button" onClick={() => mine(() => pick(which))}>Start again</button>
        </div>
      </Desk>
    </Shell>
  )
}
