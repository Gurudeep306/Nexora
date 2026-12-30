/* A small operation table and its laws. The reader changes a result and sees which laws break, each with the evidence. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { cell, Grid, type Tints } from './Grid.tsx'
import { inverse, leftOnes, one, outside, readOp, rightOnes, rung, spoilt, STEPS, unfair } from './rules/group.ts'
import type { GroupOf } from './spec.ts'

export function TableFigure({ spec }: { spec: GroupOf<'table'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [law, setLaw] = useState(0)
  const item = spec.items[which]
  const op = useMemo(() => readOp(item), [item])
  const [t, setT] = useState(op.t)
  const [look, setLook] = useState(0)
  const pick = (i: number) => { setWhich(i); setT(readOp(spec.items[i]).t); setLaw(0); setLook(0) }
  const box = usePlay(touched, 2300, () => { if (law < 4) setLaw(law + 1); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const S = item.sign ?? '·'
  const N = (k: number) => op.names[k]
  const changed = t !== op.t
  const hole = outside(t)
  const bad = useMemo(() => (hole ? [] : spoilt(t)), [t, hole])
  const e = one(t)
  const lone = e === null ? [] : t.map((_, a) => a).filter((a) => inverse(t, a) === null)
  const pair = unfair(t)
  const tints: Tints = {}
  const heads: Record<number, 'now' | 'blue' | 'bad' | undefined> = {}
  const v = (a: number, b: number) => (t[a][b] < 0 ? (op.out?.(a, b) ?? 'outside') : N(t[a][b]))
  const laws: { name: string; good: boolean | null; title: string; text: string; show: () => void }[] = [
    { name: 'closed', good: !hole, title: hole ? `${N(hole[0])} ${S} ${N(hole[1])} = ${v(...hole)} is not in the set.` : 'Closed.', text: hole ? 'The table has a hole, so this is no operation on the set.' : 'Every result is again an element of the set.', show: () => t.forEach((r, a) => r.forEach((x, b) => { if (x < 0) tints[cell(a, b)] = 'bad' })) },
    { name: 'associative', good: hole ? null : !bad.length, ...(() => {
      if (hole) return { title: 'Not asked.', text: 'First every result must be in the set.', show: () => {} }
      if (!bad.length) return { title: 'Associative.', text: `All ${t.length}³ = ${t.length ** 3} triples were tried. Brackets do not matter.`, show: () => {} }
      const [a, b, c] = bad[look % bad.length]
      return { title: `(${N(a)} ${S} ${N(b)}) ${S} ${N(c)} = ${N(t[t[a][b]][c])}, but ${N(a)} ${S} (${N(b)} ${S} ${N(c)}) = ${N(t[a][t[b][c]])}.`, text: `Blue: ${N(a)} ${S} ${N(b)} = ${N(t[a][b])} and ${N(b)} ${S} ${N(c)} = ${N(t[b][c])}. Red: the two results.`, show: () => { tints[cell(a, b)] = 'blue'; tints[cell(b, c)] = 'blue'; tints[cell(t[a][b], c)] = 'bad'; tints[cell(a, t[b][c])] = 'bad' } }
    })() },
    { name: 'identity', good: e !== null, title: e !== null ? `${N(e)} is the identity.` : 'No identity.', text: e !== null ? 'Its row repeats the head of the table, and its column repeats the side.' : leftOnes(t).length ? `The row of ${N(leftOnes(t)[0])} repeats the head, but its column does not repeat the side.` : rightOnes(t).length ? `The column of ${N(rightOnes(t)[0])} repeats the side, but its row does not repeat the head.` : 'No row repeats the head of the table.', show: () => { const x = e ?? leftOnes(t)[0] ?? rightOnes(t)[0]; if (x === undefined) return; heads[x] = 'now'; t.forEach((_, k) => { tints[cell(x, k)] = t[x][k] === k ? 'now' : 'bad'; tints[cell(k, x)] = t[k][x] === k ? 'now' : 'bad' }) } },
    { name: 'inverses', good: e === null ? null : !lone.length, title: e === null ? 'Not asked.' : lone.length ? `${lone.map(N).join(', ')} ${lone.length === 1 ? 'has' : 'have'} no inverse.` : 'Every element has an inverse.', text: e === null ? 'Without an identity there is nothing to come back to.' : lone.length ? `No partner gives ${N(e)} from both sides.` : t.map((_, a) => `${N(a)}⁻¹ = ${N(inverse(t, a)!)}`).join(', ') + '.', show: () => { if (e === null) return; lone.forEach((a) => { heads[a] = 'bad' }); t.forEach((r, a) => r.forEach((x, b) => { if (x === e) tints[cell(a, b)] = t[b][a] === e ? 'new' : 'blue' })) } },
    { name: 'commutative', good: !pair, title: pair ? `${N(pair[0])} ${S} ${N(pair[1])} = ${v(...pair)}, but ${N(pair[1])} ${S} ${N(pair[0])} = ${v(pair[1], pair[0])}.` : 'Commutative.', text: pair ? 'Two cells that mirror each other differ.' : 'The table is its own mirror image in the falling diagonal.', show: () => { if (pair) { tints[cell(...pair)] = 'bad'; tints[cell(pair[1], pair[0])] = 'bad' } else t.forEach((_, a) => { tints[cell(a, a)] = 'dim' }) } },
  ]
  const now = laws[law]
  now.show()
  const step = rung(t)
  const turn = (a: number, b: number) => mine(() => { setT(t.map((r, x) => (x === a ? r.map((k, y) => (y === b ? (k + 1) % t.length : k)) : r))); setLook(0) })
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={now}
      facts={<><span data-good={step >= 4 || undefined}>This is {step ? STEPS[step] : 'no operation on the set'}{step === 1 ? ', not a semigroup' : step === 2 ? ', not a monoid' : step === 3 ? ', not a group' : ''}</span>{item.about && !changed && <span>{item.about}</span>}</>}
      top={<Pick label="Operation" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <div className="gp-stage"><Grid names={op.names} t={t} sign={S} tints={tints} heads={heads} label="The table. Tap a result to change it." value={(a, b) => (t[a][b] < 0 ? (op.out?.(a, b) ?? '?') : N(t[a][b]))} onCell={turn} /></div>
        <div className="lg-side">
          <div className="lg-list">{laws.map((l, i) => <button key={l.name} type="button" className="lg-line dz-line" aria-pressed={law === i} onClick={() => mine(() => { setLaw(i); setLook(0) })}><span>{l.name}</span><b data-bad={l.good === false || undefined} data-good={l.good || undefined}>{l.good === null ? '–' : l.good ? 'yes' : 'no'}</b></button>)}</div>
          <div className="chip-tries lg-left">
            {law === 1 && bad.length > 1 && <button type="button" onClick={() => mine(() => setLook(look + 1))}>Next of {bad.length} triples</button>}
            <button type="button" disabled={!changed} onClick={() => mine(() => { setT(op.t); setLook(0) })}>Table as it was</button>
          </div>
          <div className="lg-note">Tap a result in the table to change it.</div>
        </div>
      </Desk>
    </Shell>
  )
}
