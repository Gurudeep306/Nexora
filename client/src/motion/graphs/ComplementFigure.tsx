/* A graph and its complement: every pair is an edge on exactly one side. A tap sends an edge across. */
import { useMemo } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Net, Steps, useDesk } from './Net.tsx'
import { complement, count, match, pieces, readNet } from './rules/net.ts'
import { answerOf, type ComplementItem, type GraphOf } from './spec.ts'

export function ComplementFigure({ spec }: { spec: GraphOf<'complement'> }) {
  const { item, which, s, set, pick, next, touched, mine, move } = useDesk(spec.items, (i: ComplementItem) => ({ ...readNet(i), last: null as string | null, turn: 0 }))
  const { names, at, edges } = s
  const n = names.length
  const other = useMemo(() => complement(n, edges), [n, edges])
  const all = (n * (n - 1)) / 2
  const map = useMemo(() => match(n, edges, other), [n, edges, other])
  const send = (e: [number, number], away: boolean) => set({ edges: away ? edges.filter((x) => x !== e) : [...edges, e], last: names[e[0]] + names[e[1]] })
  const box = usePlay(touched, 1500, () => { if (s.turn < 3 && other.length) { send(other[(s.turn * 2) % other.length], false); set({ turn: s.turn + 1 }) } else next() })
  const parts = [edges, other].map((e) => count(pieces(n, e)))
  const says = map ? { title: 'The graph is its own complement.', text: `${names.map((x, v) => `${x}→${names[map[v]]}`).join(', ')} carries every edge of the first to an edge of the second.` }
    : { title: `${edges.length} + ${other.length} = ${all}.`, text: `${s.last ? `The pair ${s.last} has changed sides. ` : ''}${edges.length !== other.length ? 'The two sides do not have the same number of edges, so they are different graphs.' : 'As many edges on both sides, and still two different graphs.'}` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>{all} pairs of vertices{all % 2 ? ': an odd number' : ''}</span><span>Components: {parts[0]} and {parts[1]}</span>{map && <span data-good>Self-complementary</span>}</>}
      top={<Pick label="Graph" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box}>
        <div className="gr-pair">
          <div><div className="gr-cap">The graph</div><Net names={names} at={at} edges={edges} nodes={names.map(() => 'blue')} lines={edges.map((e) => (names[e[0]] + names[e[1]] === s.last ? 'now' : 'blue'))} label="The graph. Tap an edge to send it to the other side." onEdge={(e) => mine(() => send(edges[e], true))} onMove={move} /></div>
          <div><div className="gr-cap">Its complement</div><Net names={names} at={at} edges={other} nodes={names.map(() => 'c3')} lines={other.map((e) => (names[e[0]] + names[e[1]] === s.last ? 'now' : 'c3'))} label="The complement. Tap an edge to send it to the other side." onEdge={(e) => mine(() => send(other[e], false))} onMove={move} /></div>
        </div>
        <div className="lg-side">
          {item.task && <div className="wd-task" data-good={!!map || undefined}>{map ? 'Done. ' : ''}{item.task}</div>}
          <Steps>
            <button type="button" onClick={() => mine(() => set({ edges: other, last: null }))}>Swap sides</button>
            {item.answer && item.answer !== 'never' && <button type="button" onClick={() => mine(() => set({ edges: answerOf(item), last: null }))}>Show one</button>}
            <button type="button" onClick={() => mine(() => pick(which))}>Start again</button>
          </Steps>
          {item.why && <details className="dz-why"><summary>Can it be done?</summary>{item.why}</details>}
        </div>
      </Desk>
    </Shell>
  )
}
