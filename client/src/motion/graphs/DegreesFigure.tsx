/* A graph that the reader joins and cuts, with the degree at every vertex: each edge is counted twice, once at each end. */
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { list, Net, plural, Steps, toggled, useDesk } from './Net.tsx'
import { degrees, readNet } from './rules/net.ts'
import { answerOf, reached, type DegreeItem, type GraphOf } from './spec.ts'

export function DegreesFigure({ spec }: { spec: GraphOf<'degrees'> }) {
  const { item, which, s, set, pick, next, touched, mine, move } = useDesk(spec.items, (i: DegreeItem) => { const g = readNet(i); return { ...g, shown: 0, held: null as number | null } })
  const { names, at, edges, held } = s
  const box = usePlay(touched, 900, () => { if (s.shown <= edges.length) set({ shown: s.shown + 1 }); else next() })
  const on = touched ? edges : edges.slice(0, s.shown)
  const d = degrees(names.length, on)
  const sum = d.reduce((a, b) => a + b, 0)
  const odd = d.flatMap((x, v) => (x % 2 ? [v] : []))
  const done = item.want && reached(item.want, degrees(names.length, edges))
  const last = !touched && on.length ? on.at(-1)! : null
  const tap = (v: number) => mine(() => { if (held === null) set({ held: v }); else if (held === v) set({ held: null }); else set({ edges: toggled(edges, held, v), held: null }) })
  const twice = [...new Set(d)].map((x) => d.flatMap((y, v) => (y === x ? [v] : []))).find((l) => l.length > 1)
  const says = held !== null ? { title: `${names[held]} has degree ${d[held]}.`, text: 'Tap a second vertex to join the two, or to cut the edge between them.' }
    : last ? { title: `Edge ${names[last[0]]}${names[last[1]]} is counted at ${names[last[0]]} and at ${names[last[1]]}.`, text: `So the sum of the degrees goes up by two: now ${sum}.` }
      : { title: `The degrees add up to ${sum}: twice the ${plural(on.length, 'edge')}.`, text: `${odd.length ? `${list(odd.map((v) => names[v]))} ${odd.length === 1 ? 'has' : 'have'} odd degree: ${odd.length} vertices, an even number.` : 'No vertex has odd degree.'} ${twice ? `${list(twice.map((v) => names[v]))} have the same degree.` : ''}` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>{plural(names.length, 'vertex', 'vertices')}, {plural(on.length, 'edge')}</span><span>Sum of the degrees: {sum} = 2 · {on.length}</span><span>Odd: {odd.length}</span></>}
      top={<Pick label="Graph" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Net names={names} at={at} edges={on} marks={d} picked={held} nodes={d.map((x, v) => (last?.includes(v) ? 'now' : x % 2 ? 'c0' : undefined))} lines={on.map((e) => (e === last ? 'now' : undefined))} label="The graph. Tap two vertices to join or cut them, drag one to move it." say={(v) => `${names[v]}, degree ${d[v]}`} onNode={tap} onMove={move} />
        <div className="lg-side">
          {item.task && <div className="wd-task" data-good={done || undefined}>{done ? 'Done. ' : ''}{item.task}</div>}
          <div className="gr-bars" role="img" aria-label={`Degrees: ${d.join(', ')}`}>{d.map((x, v) => <div key={v} data-odd={x % 2 ? '' : undefined}><span>{names[v]}</span>{Array.from({ length: x }, (_, k) => <i key={k} />)}</div>)}</div>
          <div className="lg-note">Each bar holds one block for each edge at the vertex. Yellow: odd.</div>
          <Steps>
            <button type="button" onClick={() => mine(() => pick(which))}>Start again</button>
            <button type="button" disabled={!edges.length} onClick={() => mine(() => set({ edges: [], held: null }))}>No edges</button>
            {item.answer && item.answer !== 'never' && <button type="button" onClick={() => mine(() => set({ edges: answerOf(item), held: null }))}>Show one</button>}
          </Steps>
          {item.why && <details className="dz-why"><summary>Can it be done?</summary>{item.why}</details>}
        </div>
      </Desk>
    </Shell>
  )
}
