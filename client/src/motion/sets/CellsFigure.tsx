/* How many relations have a property? Loops choose alone, mirrored cells choose in pairs, and the choices multiply. */
import { useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { choices, countOf, empty, PROPS, type Prop, type Rel } from './rules/relation.ts'
import type { SetsOf } from './spec.ts'
import { sup } from './rules/choices.ts'

const RULES = PROPS.filter((p) => p !== 'transitive')
/** The first relation that keeps the rules, as an odometer of choices. */
type Dial = { loop: number[]; two: number[] }
const zero = (n: number): Dial => ({ loop: Array(n).fill(0), two: Array((n * (n - 1)) / 2).fill(0) })
export function CellsFigure({ spec }: { spec: SetsOf<'cells'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [n, setN] = useState(spec.items[0].n)
  const [rules, setRules] = useState<Prop[]>(spec.items[0].rules)
  const [dial, setDial] = useState(() => zero(spec.items[0].n))
  /** Which cell the sentence speaks about. */
  const [at, setAt] = useState<[number, number]>([0, 0])
  const { loop, two } = choices(rules)
  const count = countOf(rules, n)
  const pairs = Array.from({ length: n }, (_, a) => Array.from({ length: n - a - 1 }, (__, k) => [a, a + k + 1])).flat()
  const rel: Rel = empty(n)
  if (loop.length) dial.loop.forEach((c, a) => { rel[a][a] = loop[c % loop.length] })
  dial.two.forEach((c, i) => { const [a, b] = pairs[i]; [rel[a][b], rel[b][a]] = two[c % two.length] })
  const turn = (a: number, b: number) => {
    setAt([a, b])
    if (a === b) { if (loop.length) setDial({ ...dial, loop: dial.loop.map((c, i) => (i === a ? (c + 1) % loop.length : c)) }) } else {
      const i = pairs.findIndex(([x, y]) => x === Math.min(a, b) && y === Math.max(a, b))
      setDial({ ...dial, two: dial.two.map((c, k) => (k === i ? (c + 1) % two.length : c)) })
    }
  }
  const pick = (i: number) => { const it = spec.items[i]; setWhich(i); setN(it.n); setRules(it.rules); setDial(zero(it.n)); setAt([0, 0]) }
  const [beat, setBeat] = useState(0)
  const box = usePlay(touched, 1000, () => { if (beat === 9) { setBeat(0); pick((which + 1) % spec.items.length) } else { setBeat(beat + 1); const k = beat % (n * n); turn(Math.floor(k / n), k % n) } })
  const mine = (f: () => void) => { setTouched(true); f() }
  const same = (a: number, b: number) => (at[0] === a && at[1] === b) || (at[0] === b && at[1] === a)
  const off = (n * (n - 1)) / 2
  const both = (t: [boolean, boolean]) => `${t[0] ? 1 : 0}${t[1] ? 1 : 0}`
  const says = !loop.length ? { title: 'None at all.', text: 'A loop cannot be there and not there at once. Two of the rules contradict each other.' }
    : at[0] === at[1] ? { title: `The loop at ${at[0] + 1} has ${loop.length} ${loop.length === 1 ? 'choice' : 'choices'}: ${loop.map((x) => (x ? 1 : 0)).join(' or ')}.`, text: `There are ${n} loops, so they give ${loop.length}${sup(n)} = ${loop.length ** n}.` }
      : { title: `The two cells (${at[0] + 1}, ${at[1] + 1}) and (${at[1] + 1}, ${at[0] + 1}) choose together: ${two.length} ${two.length === 1 ? 'way' : 'ways'}.`, text: `They can be ${two.map(both).join(', ')}. There are ${off} such pairs, so they give ${two.length}${sup(off)} = ${(two.length ** off).toLocaleString('en-IN')}.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>{loop.length}{sup(n)} × {two.length}{sup(off)} = {count.toLocaleString('en-IN')} relations</span><span>Without a rule: 2{sup(n * n)} = {(2n ** BigInt(n * n)).toLocaleString('en-IN')}</span></>}
      top={<Pick label="Rules" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <div className="dz-cells" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 58px))` }}>
          {rel.map((r, a) => r.map((x, b) => <button key={`${a}${b}`} type="button" data-on={x || undefined} data-loop={a === b || undefined} data-now={same(a, b) || undefined} aria-label={`${x ? 1 : 0}: ${a + 1} to ${b + 1}. Next choice`} onClick={() => mine(() => turn(a, b))}>{x ? 1 : 0}</button>))}
        </div>
        <div className="lg-side">
          <div className="lg-note">Switch the rules. Tap a cell: a loop chooses alone, two mirrored cells choose together.</div>
          <div className="dz-props dz-rules">
            {RULES.map((p) => { const on = rules.includes(p); return <button key={p} type="button" role="switch" aria-checked={on} className="lg-line" data-on={on || undefined} onClick={() => mine(() => { setWhich(-1); setRules(on ? rules.filter((x) => x !== p) : [...rules, p]); setDial(zero(n)) })}><span>{p}</span><em /></button> })}
          </div>
          <div className="chip-tries lg-left">
            <button type="button" disabled={n < 3} onClick={() => mine(() => { setN(n - 1); setDial(zero(n - 1)); setAt([0, 0]) })}>One element less</button>
            <button type="button" disabled={n > 4} onClick={() => mine(() => { setN(n + 1); setDial(zero(n + 1)); setAt([0, 0]) })}>One more</button>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
