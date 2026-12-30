/* One choice, two readings: the chosen vertices are independent exactly when all the others together touch every edge. */
import { useMemo } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { list, Net, Steps, useDesk } from './Net.tsx'
import { degrees, readNet } from './rules/net.ts'
import { free, full, maximal } from './rules/paint.ts'
import type { GraphOf, SetItem } from './spec.ts'

export function SetFigure({ spec }: { spec: GraphOf<'set'> }) {
  const { which, s, set, pick, next, touched, mine, move } = useDesk(spec.items, (i: SetItem) => ({ ...readNet(i), got: [] as number[], turn: 0 }))
  const { names, at, edges, got } = s
  const n = names.length
  const { small, large } = useMemo(() => maximal(n, edges), [n, edges])
  const box = usePlay(touched, 2300, () => { if (s.turn < 2) set({ got: s.turn ? large : small, turn: s.turn + 1 }); else next() })
  const inside = edges.filter(([a, b]) => got.includes(a) && got.includes(b))
  const rest = names.flatMap((_, v) => (got.includes(v) ? [] : [v]))
  const L = (l: number[]) => (l.length ? `{${l.map((v) => names[v]).join(', ')}}` : '∅')
  const more = rest.filter((v) => free(edges, [...got, v]))
  const d = degrees(n, edges)
  const k = n - large.length
  const must = d.flatMap((x, v) => (x > k ? [v] : []))
  const says = !got.length ? { title: 'Choose vertices.', text: 'Tap them one after the other. No two may be joined.' }
    : inside.length ? { title: `${names[inside[0][0]]} and ${names[inside[0][1]]} are joined.`, text: `So ${L(got)} is not independent, and the others, ${L(rest)}, miss that edge.` }
      : full(n, edges, got) ? { title: `${L(got)} is independent, and nothing can be added.`, text: `It is maximal with ${got.length}${got.length === large.length ? ', and it is also a largest one.' : `, but the largest has ${large.length}.`} The others, ${L(rest)}, touch every edge.` }
        : { title: `${L(got)} is independent.`, text: `${list(more.map((v) => names[v]))} could still come in. The others, ${L(rest)}, touch every edge.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Largest independent set: {large.length}</span><span>Smallest cover: {k}</span><span>{large.length} + {k} = {n} vertices</span><span>Smallest maximal set: {small.length}</span></>}
      top={<Pick label="Graph" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Net names={names} at={at} edges={edges} marks={must.length ? d.map((x) => (x > k ? x : undefined)) : undefined} nodes={names.map((_, v) => (inside.some((e) => e.includes(v)) ? 'bad' : got.includes(v) ? 'now' : got.length ? 'blue' : undefined))} lines={edges.map((e) => (inside.includes(e) ? 'bad' : undefined))} label="The graph. Tap vertices to choose them." onNode={(v) => mine(() => set({ got: got.includes(v) ? got.filter((x) => x !== v) : [...got, v].sort((a, b) => a - b) }))} onMove={move} />
        <div className="lg-side">
          <div className="lg-list">
            <div className="lg-line" data-one={(got.length > 0 && !inside.length) || undefined}><span>{L(got)}<small>chosen: no edge inside?</small></span><i>{inside.length ? '✕' : '✓'}</i></div>
            <div className="lg-line" data-one={!inside.length || undefined}><span>{L(rest)}<small>the others: do they touch every edge?</small></span><i>{inside.length ? '✕' : '✓'}</i></div>
          </div>
          <Steps>
            <button type="button" onClick={() => mine(() => set({ got: large }))}>A largest one</button>
            <button type="button" onClick={() => mine(() => set({ got: small }))}>Smallest maximal one</button>
            <button type="button" disabled={!got.length} onClick={() => mine(() => set({ got: [] }))}>None</button>
          </Steps>
          {!!must.length && <div className="lg-note">{list(must.map((v) => names[v]))} {must.length === 1 ? 'has' : 'have'} more than {k} neighbours, so every smallest cover holds {must.length === 1 ? 'it' : 'them'}.</div>}
        </div>
      </Desk>
    </Shell>
  )
}
