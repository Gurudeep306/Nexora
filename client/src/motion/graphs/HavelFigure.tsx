/* Is there a graph with these degrees? The largest takes its neighbours, and the graph is drawn while the numbers go down. */
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { list, Net, Steps, useDesk } from './Net.tsx'
import { havel, readNet, type Edge } from './rules/net.ts'
import type { GraphOf, HavelItem } from './spec.ts'

const places = (n: number) => readNet({ make: `empty${n}` })
export function HavelFigure({ spec }: { spec: GraphOf<'havel'> }) {
  const { item, which, s, set, pick, next, touched, mine, move } = useDesk(spec.items, (i: HavelItem) => ({ d: [...i.d].sort((a, b) => b - a), step: 0, at: places(i.d.length).at }))
  const { d, step } = s
  const names = places(d.length).names
  const { rows, paid, ok } = havel(d)
  const end = step >= paid.length
  const box = usePlay(touched, 1700, () => { if (!end) set({ step: step + 1 }); else next() })
  const edges = paid.slice(0, step).flatMap((l, r) => l.map((w): Edge => [rows[r][0].v, w]))
  const now = rows[Math.min(step, rows.length - 1)]
  const [first, ...rest] = now
  const last = step ? { v: rows[step - 1][0], l: paid[step - 1] } : null
  const sum = d.reduce((a, b) => a + b, 0)
  const short = rest.filter((x) => x.k > 0).length
  const says = end && ok ? { title: 'Yes, such a graph exists.', text: 'Only zeros are left, and the steps have drawn it.' }
    : end ? { title: 'No simple graph has these degrees.', text: `${names[first.v]} still wants ${first.k} neighbours, but only ${short} of the others ${short === 1 ? 'wants' : 'want'} any.` }
      : { title: last ? `${names[last.v.v]} is joined to ${list(last.l.map((v) => names[v]))}.` : `${names[first.v]} wants the most: ${first.k}.`, text: last ? `Each of them needs one less now. Next is ${names[first.v]} with ${first.k}.` : `It takes the next ${first.k} in the row, the ones that want the most.` }
  const change = (v: number, k: number) => mine(() => set({ d: d.map((x, i) => (i === v ? x + k : x)), step: 0 }))
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Sum {sum}: {sum % 2 ? 'odd, so no graph at all' : `even, ${sum / 2} edges`}</span>{Math.max(...d) >= d.length && <span>{Math.max(...d)} neighbours among {d.length - 1} others: impossible</span>}{end && <span data-good={ok || undefined}>{ok ? 'Graphic' : 'Not graphic'}</span>}</>}
      top={<Pick label="Degrees" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Net names={names} at={s.at} edges={edges} marks={d.map((_, v) => now.find((x) => x.v === v)?.k ?? 0)} nodes={d.map((_, v) => (last && v === last.v.v ? 'now' : last?.l.includes(v) ? 'blue' : !now.some((x) => x.v === v) ? 'dim' : undefined))} lines={edges.map((e) => (last && e[0] === last.v.v ? 'now' : undefined))} label="The graph that the steps draw. The number is what a vertex still wants." onMove={move} />
        <div className="lg-side">
          <div className="gr-rows">
            {rows.slice(0, step + 1).map((r, i) => <div key={i} role="group" aria-label={`Row ${i + 1}`}>{r.map((x, j) => <b key={x.v} title={names[x.v]} data-tone={i === rows.length - 1 && !ok && end ? (j <= x.k && j === 0 ? 'bad' : undefined) : j === 0 && r[0].k ? 'now' : j <= r[0].k ? 'blue' : undefined}>{x.k}</b>)}</div>)}
          </div>
          <Steps>
            <button type="button" disabled={end} onClick={() => mine(() => set({ step: step + 1 }))}>Next step</button>
            <button type="button" disabled={!step} onClick={() => mine(() => set({ step: step - 1 }))}>One back</button>
            <button type="button" disabled={end} onClick={() => mine(() => set({ step: paid.length }))}>To the end</button>
          </Steps>
          <div className="lg-note">Change a degree:</div>
          <div className="gr-rows gr-edit"><div>{d.map((x, v) => <span key={v}><button type="button" aria-label={`${names[v]} one more`} disabled={x > 7} onClick={() => change(v, 1)}>+</button><b>{x}</b><button type="button" aria-label={`${names[v]} one less`} disabled={x < 1} onClick={() => change(v, -1)}>−</button></span>)}</div></div>
          {item.d.join() !== d.join() && <Steps><button type="button" onClick={() => mine(() => pick(which))}>Start again</button></Steps>}
        </div>
      </Desk>
    </Shell>
  )
}
