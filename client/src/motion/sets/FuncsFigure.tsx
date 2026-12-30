/* Counting functions: each point on the left has its own number of choices. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk } from '../logic/kit.tsx'
import { Arrows } from './MapFigure.tsx'
import { sup } from './rules/choices.ts'
import { amount, choose, list, type Kind } from './rules/map.ts'
import type { SetsOf } from './spec.ts'

const KINDS: { id: Kind; name: string }[] = [{ id: 'all', name: 'All' }, { id: 'one', name: 'One-to-one' }, { id: 'onto', name: 'Onto' }, { id: 'both', name: 'Bijections' }, { id: 'up', name: 'Strictly increasing' }]
export function FuncsFigure({ spec }: { spec: SetsOf<'funcs'> }) {
  const [touched, setTouched] = useState(false)
  const [kind, setKind] = useState<Kind>(spec.items[0].of)
  const [m, setM] = useState(spec.items[0].m)
  const [n, setN] = useState(spec.items[0].n)
  const [i, setI] = useState(0)
  const all = useMemo(() => list(m, n, kind), [m, n, kind])
  const { count, how } = amount(m, n, kind)
  const set = (k: Kind, a: number, b: number) => { setKind(k); setM(a); setN(b); setI(0) }
  const box = usePlay(touched, 900, () => { if (i + 1 < Math.min(all.length, 8)) setI(i + 1); else { const k = KINDS[(KINDS.findIndex((x) => x.id === kind) + 1) % KINDS.length].id; set(k, k === 'both' ? 3 : k === 'onto' ? 4 : 3, k === 'both' || k === 'onto' ? 3 : 4) } })
  const mine = (g: () => void) => { setTouched(true); g() }
  const why = { all: `Each of the ${m} points chooses one of ${n} places, and nobody looks at the others.`, one: m > n ? `${m} points do not fit into ${n} places without sharing one.` : 'Every place that is taken is gone for the next point.', both: m === n ? 'Every place is used exactly once: the points are put in order.' : 'With different sizes no function is one-to-one and onto.', up: `Choose ${m} places out of ${n}. In increasing order they can be handed out in one way only.`, onto: m < n ? `${m} arrows cannot reach ${n} places.` : `All ${n ** m} functions, minus those that miss a place, plus those that miss two, and so on.` }[kind]
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={{ title: `${how} = ${count.toLocaleString('en-IN')}.`, text: why }}
      facts={<><span>{all.length ? `Function ${i + 1} of ${all.length.toLocaleString('en-IN')}` : 'There is none'}</span>{kind === 'onto' && n > 1 && <span>{Array.from({ length: n }, (_, k) => `${k ? (k % 2 ? '− ' : '+ ') : ''}C(${n}, ${k}) · ${n - k}${sup(m)}`).join(' ')}</span>}{kind === 'up' && <span>C({n}, {m}) = {choose(n, m)}</span>}</>}
      top={<div className="chip-seg" role="group" aria-label="Which functions">{KINDS.map((k) => <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => mine(() => set(k.id, m, n))}>{k.name}</button>)}</div>}>
      <Desk box={box} two>
        <Arrows f={all[i] ?? Array<number>(m).fill(-1)} n={n} lines={{}} />
        <div className="lg-side">
          <div className="dz-count">
            <span>|A| = {m}</span><button type="button" disabled={m < 2} aria-label="One less in A" onClick={() => mine(() => set(kind, m - 1, n))}>−</button><button type="button" disabled={m > 4} aria-label="One more in A" onClick={() => mine(() => set(kind, m + 1, n))}>+</button>
            <span>|B| = {n}</span><button type="button" disabled={n < 2} aria-label="One less in B" onClick={() => mine(() => set(kind, m, n - 1))}>−</button><button type="button" disabled={n > 4} aria-label="One more in B" onClick={() => mine(() => set(kind, m, n + 1))}>+</button>
          </div>
          <div className="lg-list">{KINDS.map((k) => <button key={k.id} type="button" className="lg-line dz-line" data-last={k.id === kind || undefined} aria-pressed={k.id === kind} onClick={() => mine(() => set(k.id, m, n))}><span>{k.name}</span><b>{amount(m, n, k.id).count.toLocaleString('en-IN')}</b></button>)}</div>
          <div className="chip-tries lg-left"><button type="button" disabled={all.length < 2} onClick={() => mine(() => setI((i + all.length - 1) % all.length))}>Back</button><button type="button" disabled={all.length < 2} onClick={() => mine(() => setI((i + 1) % all.length))}>Next function</button></div>
        </div>
      </Desk>
    </Shell>
  )
}
