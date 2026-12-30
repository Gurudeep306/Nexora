/* Colours for vertices, or for edges, so that neighbours differ. A tap gives the smallest colour that is free; another tap changes it, and a clash turns red. */
import { useMemo } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { colour, list, Net, plural, Steps, useDesk } from './Net.tsx'
import { cycles, degrees, near, readNet } from './rules/net.ts'
import { chromatic, clique, greedy, lineEdges, paint } from './rules/paint.ts'
import type { ColourItem, GraphOf } from './spec.ts'

export function ColourFigure({ spec }: { spec: GraphOf<'colour'> }) {
  const { item, which, s, set, pick, next, touched, mine, move } = useDesk(spec.items, (i: ColourItem) => { const g = readNet(i); return { ...g, c: Array<number | null>(i.of === 'edges' ? g.edges.length : g.names.length).fill(null), last: null as number | null, proof: false } })
  const { names, at, edges, c, last, proof } = s
  const n = names.length
  const byEdge = item.of === 'edges'
  /** What is coloured, and who is a neighbour of whom. */
  const things = useMemo(() => (byEdge ? edges.map(([a, b]) => names[a] + names[b]) : names), [byEdge, edges, names])
  const pairs = useMemo(() => (byEdge ? lineEdges(edges) : edges), [byEdge, edges])
  const know = useMemo(() => {
    const [chi, q] = [chromatic(things.length, pairs), byEdge ? [] : clique(n, edges)]
    const ring = !byEdge && q.length < 3 && chi > 2 ? [5, 7, 9].flatMap((k) => (k <= n ? cycles(n, edges, k).slice(0, 1) : []))[0] : undefined
    const d = degrees(n, edges)
    return { chi, q, ring, top: Math.max(...d), star: d.indexOf(Math.max(...d)) }
  }, [things, pairs, byEdge, n, edges])
  const l = useMemo(() => near(things.length, pairs), [things, pairs])
  const lowest = (v: number) => { let x = 0; while (l[v].some((w) => c[w] === x)) x++; return x }
  const give = (v: number) => set({ last: v, proof: false, c: c.map((x, i) => (i !== v ? x : x === null ? lowest(v) : x + 1 < know.chi + 1 ? x + 1 : null)) })
  const clash = pairs.filter(([a, b]) => c[a] !== null && c[a] === c[b])
  const used = new Set(c.filter((x) => x !== null)).size
  const full = !c.includes(null)
  const box = usePlay(touched, 800, () => { const v = c.indexOf(null); if (v >= 0) give(v); else if (!proof) set({ proof: true }); else next() })
  const best = useMemo(() => paint(things.length, pairs, know.chi)!, [things, pairs, know.chi])
  const worst = greedy(things.length, pairs, things.map((_, i) => i))
  const T = (i: number) => things[i]
  const why = byEdge ? { title: `At ${names[know.star]} ${know.top} edges meet.`, text: `They all touch, so ${know.top} colours are needed.${know.chi > know.top ? ` A search shows that ${know.top} are not enough here: it takes ${know.chi}.` : ' And they are enough.'}` }
    : know.ring ? { title: `${list(know.ring.map((v) => names[v]))} form an odd cycle.`, text: `Two colours would have to change at each step, and an odd cycle does not close.${know.chi > 3 ? ` A search shows that even three are not enough: it takes ${know.chi}.` : ' So at least three.'}` }
      : { title: `${list(know.q.map((v) => names[v]))} are all joined to each other.`, text: `So at least ${know.q.length} colours.${know.chi > know.q.length ? ` A search shows that ${know.chi - 1} are still not enough: it takes ${know.chi}.` : ' And they are enough.'}` }
  const says = proof ? why : clash.length ? { title: `${T(clash[0][0])} and ${T(clash[0][1])} are neighbours with the same colour.`, text: 'Tap one of them to give it the next colour.' }
    : full ? { title: `Done with ${plural(used, 'colour')}.`, text: used > know.chi ? 'It can be done with fewer.' : 'Fewer cannot be.' }
      : last !== null && c[last] !== null ? { title: `${T(last)} gets colour ${c[last]! + 1}.`, text: `${l[last].some((w) => c[w] !== null) ? `Its neighbours have ${list([...new Set(l[last].flatMap((w) => (c[w] === null ? [] : [c[w]! + 1])))].sort())}, so this is the smallest free one.` : 'No neighbour has a colour yet.'}` }
        : { title: byEdge ? 'Edges that meet need different colours.' : 'Neighbours need different colours.', text: `Tap ${byEdge ? 'an edge' : 'a vertex'}: it gets the smallest colour that is free.` }
  const bad = new Set(clash.flat())
  const tones = c.map((x, i) => (bad.has(i) ? 'bad' as const : x === null ? undefined : colour(x)))
  const mark = proof ? (byEdge ? [] : know.ring ?? know.q) : []
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Colours used: {used}</span><span>Fewest possible: {know.chi}</span><span>Largest degree {know.top}</span></>}
      top={<Pick label="Graph" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Net names={names} at={at} edges={edges} nodes={byEdge ? names.map((_, v) => (proof && v === know.star ? 'now' : undefined)) : tones} marks={byEdge ? undefined : c.map((x) => (x === null ? undefined : x + 1))} tags={byEdge ? c.map((x) => (x === null ? undefined : `${x + 1}`)) : undefined}
          lines={byEdge ? tones : edges.map(([a, b]) => (c[a] !== null && c[a] === c[b] ? 'bad' : know.ring && proof ? (mark.some((v, i) => { const w = mark[(i + 1) % mark.length]; return (v === a && w === b) || (v === b && w === a) }) ? 'now' : 'dim') : proof ? (mark.includes(a) && mark.includes(b) ? 'now' : 'dim') : undefined))}
          label={byEdge ? 'The graph. Tap an edge to colour it.' : 'The graph. Tap a vertex to colour it.'} say={(v) => `${names[v]}${!byEdge && c[v] !== null ? `, colour ${c[v]! + 1}` : ''}`} onNode={byEdge ? undefined : (v) => mine(() => give(v))} onEdge={byEdge ? (e) => mine(() => give(e)) : undefined} onMove={move} />
        <div className="lg-side">
          <Steps>
            <button type="button" aria-pressed={proof} onClick={() => mine(() => set({ proof: !proof }))}>Why not fewer?</button>
            <button type="button" onClick={() => mine(() => set({ c: best, last: null, proof: false }))}>Fewest colours</button>
            <button type="button" onClick={() => mine(() => set({ c: worst, last: null, proof: false }))}>{byEdge ? 'Greedy, edge by edge' : `Greedy: ${names[0]} to ${names[n - 1]}`}</button>
            <button type="button" onClick={() => mine(() => pick(which))}>No colours</button>
          </Steps>
          <div className="lg-note">The order of your taps matters: the greedy rule never looks ahead.</div>
        </div>
      </Desk>
    </Shell>
  )
}
