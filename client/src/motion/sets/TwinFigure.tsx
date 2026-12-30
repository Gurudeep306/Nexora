/* One relation, drawn twice: arrows and a square. Six properties are judged after every change, each with the arrows that break it. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Graph, Square, tone } from './Graph.tsx'
import { broken, close, copy, empty, flip, kindOf, pairsOf, PROPS, propsOf, readPairs, type Prop, type Rel, type Witness } from './rules/relation.ts'
import type { SetsOf } from './spec.ts'

const ADD: Prop[] = ['reflexive', 'symmetric', 'transitive']
export function reason(p: Prop, w: Witness | null, names: string[], n: number): string {
  const N = ([a, b]: [number, number]) => `(${names[a]}, ${names[b]})`
  if (!w) return { reflexive: `Every point has its loop: ${n} of ${n}.`, irreflexive: 'No point has a loop.', symmetric: 'Every arrow has its way back.', antisymmetric: 'No two different points point at each other. Loops do not matter here.', asymmetric: 'No arrow has a way back, and there is no loop.', transitive: 'Wherever two arrows follow each other, the short cut is there too.' }[p]
  if (p === 'reflexive') return `${names[w.miss![0]]} has no loop. Every point needs one.`
  if (p === 'irreflexive') return `${names[w.have[0][0]]} has a loop. No point may have one.`
  if (p === 'symmetric') return `${N(w.have[0])} is there, but ${N(w.miss!)} is not.`
  if (p === 'transitive') return `${N(w.have[0])} and then ${N(w.have[1])} lead from ${names[w.miss![0]]} to ${names[w.miss![1]]}, but the short cut ${N(w.miss!)} is missing.`
  return w.have.length > 1 ? `${N(w.have[0])} and ${N(w.have[1])} are both there.` : `The loop ${N(w.have[0])} is its own way back.`
}
export function TwinFigure({ spec }: { spec: SetsOf<'twin'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const names = useMemo(() => item.labels ?? Array.from({ length: item.n }, (_, i) => `${i + 1}`), [item])
  const [rel, setRel] = useState<Rel>(() => readPairs(spec.items[0].pairs, spec.items[0].n))
  const [prop, setProp] = useState<Prop>('reflexive')
  const [from, setFrom] = useState<number | null>(null)
  const pick = (i: number) => { setWhich(i); setRel(readPairs(spec.items[i].pairs, spec.items[i].n)); setProp('reflexive'); setFrom(null) }
  const box = usePlay(touched, 2400, () => { const i = PROPS.indexOf(prop); if (i < PROPS.length - 1) setProp(PROPS[i + 1]); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const all = propsOf(rel)
  const w = broken(rel, prop)
  const tones = w ? { ...tone(prop === 'symmetric' || prop === 'transitive' ? 'now' : 'bad', ...w.have) } : {}
  const extra = w?.miss ? [w.miss] : []
  const want = item.want && (Object.entries(item.want) as [Prop, boolean][])
  const done = want?.every(([p, v]) => all[p] === v)
  const tap = (i: number) => mine(() => { if (from === null) setFrom(i); else { setRel(flip(rel, from, i)); setFrom(null) } })
  const name = kindOf(rel)
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={from !== null ? { title: `An arrow from ${names[from]}.`, text: `Tap the point where it ends. Tap ${names[from]} again for a loop. An arrow that is there already goes away.` } : { title: `${prop[0].toUpperCase()}${prop.slice(1)}: ${w ? 'no' : 'yes'}.`, text: reason(prop, w, names, item.n) }}
      facts={<><span>Arrows: {pairsOf(rel).length} of {item.n ** 2}</span>{name && <span data-good>{name}</span>}</>}
      top={<Pick label="Relation" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Graph rel={rel} names={names} tones={tones} extra={extra} picked={from} label={`${item.n} points with ${pairsOf(rel).length} arrows`} onNode={tap} onArrow={(a, b) => mine(() => { setFrom(null); setRel(flip(rel, a, b)) })} />
        <div className="lg-side">
          {item.task && <div className="wd-task" data-good={done || undefined}>{done ? 'Done. ' : ''}{item.task}</div>}
          <Square rel={rel} names={names} tones={tones} extra={extra} onCell={(a, b) => mine(() => { setFrom(null); setRel(flip(rel, a, b)) })} />
          <div className="dz-props">
            {PROPS.map((p) => <button key={p} type="button" className="lg-line" data-one={all[p] || undefined} aria-pressed={prop === p} onClick={() => mine(() => { setProp(p); setFrom(null) })}><span>{p}</span><i>{all[p] ? '✓' : '✕'}</i></button>)}
          </div>
          <div className="chip-tries lg-left">
            {ADD.includes(prop) && <button type="button" disabled={!w} onClick={() => mine(() => { const c = copy(rel); c[w!.miss![0]][w!.miss![1]] = true; setRel(c) })}>Add the missing arrow</button>}
            {ADD.includes(prop) && <button type="button" disabled={!w} onClick={() => mine(() => setRel(close(rel, prop)))}>Add all that is missing</button>}
            <button type="button" onClick={() => mine(() => { setRel(empty(item.n)); setFrom(null) })}>No arrows</button>
            <button type="button" onClick={() => mine(() => pick(which))}>Start again</button>
          </div>
          {item.why && <details className="dz-why"><summary>Can it be done?</summary>{item.why}</details>}
        </div>
      </Desk>
    </Shell>
  )
}
