/* "Try to make it false": the wish at the top forces values downwards, until they clash or a world is found. */
import { useMemo, useState } from 'react'
import { show } from '../../gate/notes/labs/logicLogic.ts'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Own, Pick, TreeDrawing } from './kit.tsx'
import { other, search, type Choice } from './rules/force.ts'
import { treeOf } from './rules/tree.ts'
import type { Of } from './spec.ts'

const word = (v: boolean) => (v ? 'true' : 'false')
export function FalsifyFigure({ spec }: { spec: Of<'falsify'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [own, setOwn] = useState<string | null>(null)
  const [want, setWant] = useState(false)
  const [choices, setChoices] = useState<Choice[]>([])
  /** How many forced values are shown. */
  const [seen, setSeen] = useState(1)
  const [closed, setClosed] = useState(0)
  const [over, setOver] = useState(false)
  const tree = useMemo(() => treeOf(own ?? spec.items[which].text), [own, spec, which])
  const { marks, end } = useMemo(() => search(tree, want, choices), [tree, want, choices])
  const at = new Map(tree.nodes.map((n) => [n.id, n]))
  const n = Math.min(seen, marks.length)
  const done = n === marks.length
  const known = new Map(marks.slice(0, n).map((m) => [m.id, m]))
  const last = marks[n - 1]
  const text = (id: string) => show(at.get(id)!.f)
  const reset = () => { setChoices([]); setSeen(1); setClosed(0); setOver(false) }
  const choose = (value: boolean) => { setChoices([...choices, { id: (end as { id: string }).id, value }]); setSeen(n + 1) }
  const turn = () => {
    const next = other(choices)
    setClosed(closed + 1)
    if (!next) { setOver(true); return }
    // What came before the choice stays as it is.
    const keep = search(tree, want, next.slice(0, -1)).marks.length
    setChoices(next)
    setSeen(keep + 1)
  }
  const step = () => {
    if (over) return
    if (!done) setSeen(n + 1)
    else if (end.kind === 'ask') choose(true)
    else if (end.kind === 'clash') turn()
  }
  const box = usePlay(touched, 1700, () => { if (over || (done && end.kind === 'found')) reset(); else step() })
  const mine = (f: () => void) => { setTouched(true); f() }
  const aim = want ? 'true' : 'false'
  const name = want ? 'contradiction' : 'tautology'
  const says = over ? { title: `It cannot be made ${aim}.`, text: `Every way ended in a clash, so ${tree.text} is ${want ? 'false' : 'true'} in every world: a ${name}.` }
    : !done || end.kind !== 'clash' ? (
      done && end.kind === 'found' ? { title: `Found: it can be ${aim}.`, text: `With ${tree.vars.map((v) => `${v} ${word(end.env[v])}`).join(', ')} the whole formula is ${aim}, so it is no ${name}.` }
        : done && end.kind === 'ask' ? { title: 'Here nothing is forced.', text: `${text(end.for)} can be ${word(known.get(end.for)!.value)} in more than one way. Try ${text(end.id)} true or false. Both ways have to be looked at.` }
          : !last.by ? (last.chosen ? { title: `Suppose ${text(last.id)} is ${word(last.value)}.`, text: 'This is a choice, so if it clashes the other way is still open.' } : { title: `The wish: the whole formula is ${aim}.`, text: 'Now see what that forces further down.' })
            : last.same ? { title: `This ${at.get(last.id)!.sign} is ${word(last.value)} too.`, text: 'A letter has the same value wherever it stands.' }
              : { title: `So ${text(last.id)} must be ${word(last.value)}.`, text: last.id.startsWith(last.by) && last.id !== last.by ? `Otherwise ${text(last.by)} could not be ${word(known.get(last.by)!.value)}.` : 'It follows from the values under it.' })
      : { title: 'Clash.', text: at.get(end.id)!.f.k === 'var' && end.at !== end.id ? `${at.get(end.id)!.sign} would have to be true and false at once. This way is closed.` : `${text(end.at)} cannot have this value with what stands under it. This way is closed.` }
  const next = over || (done && end.kind === 'found') ? null : done && end.kind === 'clash' ? (choices.some((c) => !c.last) ? 'Try the other way' : 'So what?') : done && end.kind === 'ask' ? null : 'What follows?'
  const bad = done && end.kind === 'clash' && !over ? new Set([end.id, end.at]) : new Set<string>()
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Ways closed by a clash: {closed}</span>{over && <span data-good>{want ? 'Contradiction' : 'Tautology'}</span>}</>}
      top={<>
        <Pick label="Formula" names={spec.items.map((i) => i.name)} now={own === null ? which : -1} onPick={(i) => mine(() => { setOwn(null); setWhich(i); reset() })} />
        <Own hint="Your own: p → (q → p)" label="Your own formula" use={(t) => { treeOf(t); mine(() => { setOwn(t); reset() }) }} />
      </>}>
      <Desk box={box}>
        <div className="lg-stage">
          <div className="lg-formula">{tree.text}</div>
          <TreeDrawing tree={tree} look={(x) => { const m = known.get(x.id); return { one: m?.value, dark: !m, tone: bad.has(x.id) ? 'bad' : (done && end.kind === 'ask' && end.id === x.id) || (m && m === last && !over) ? 'now' : undefined } }}
            label={(x) => `${show(x.f)}: ${known.has(x.id) ? word(known.get(x.id)!.value) : 'not known yet'}`} />
          <div className="chip-keys">
            {done && end.kind === 'ask' && !over && [true, false].map((v) => <button key={String(v)} type="button" onClick={() => mine(() => choose(v))}>{text(end.id)} = {v ? 'T' : 'F'}</button>)}
            {next && <button type="button" onClick={() => mine(step)}>{next}</button>}
          </div>
          <div className="chip-tries">
            <button type="button" disabled={n === 1 && !choices.length && !over} onClick={() => mine(reset)}>Start again</button>
            <button type="button" onClick={() => mine(() => { setWant(!want); reset() })}>Try to make it {want ? 'false' : 'true'} instead</button>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
