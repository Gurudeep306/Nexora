/* The transitive closure, one middle point after the other: who can be reached if this point may be passed too? */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Graph, Square, tone } from './Graph.tsx'
import { flip, pairsOf, readPairs, rounds, type Rel } from './rules/relation.ts'
import type { SetsOf } from './spec.ts'

export function WarshallFigure({ spec }: { spec: SetsOf<'warshall'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [start, setStart] = useState<Rel>(() => readPairs(spec.items[0].pairs, spec.items[0].n))
  /** 0 is the beginning, k is after round k. */
  const [step, setStep] = useState(0)
  const n = start.length
  const names = useMemo(() => Array.from({ length: n }, (_, i) => `${i + 1}`), [n])
  const all = useMemo(() => rounds(start), [start])
  const now = step ? all[step - 1] : null
  const rel = now ? now.after : start
  const pick = (i: number) => { setWhich(i); setStart(readPairs(spec.items[i].pairs, spec.items[i].n)); setStep(0) }
  const box = usePlay(touched, 2300, () => { if (step < n) setStep(step + 1); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const into = now ? names.filter((_, a) => now.before[a][now.k]) : []
  const out = now ? names.filter((_, b) => now.before[now.k][b]) : []
  const list = (l: string[]) => (l.length ? l.join(', ') : 'nobody')
  const says = !now ? { title: 'Before the first round.', text: `The square holds the ${pairsOf(start).length} arrows of the relation. Tap a cell to change them.` }
    : { title: `Round ${step}: paths may now pass through ${names[now.k]}.`, text: `Column ${names[now.k]} says who can reach it: ${list(into)}. Row ${names[now.k]} says whom it reaches: ${list(out)}. Everyone in the first list is joined to everyone in the second: ${now.fresh.length ? `${now.fresh.length} new ${now.fresh.length === 1 ? 'arrow' : 'arrows'}, ${now.fresh.map(([a, b]) => `(${names[a]}, ${names[b]})`).join(', ')}` : 'nothing new'}.` }
  const tones = now ? { ...tone('now', ...pairsOf(now.before).filter(([a, b]) => a === now.k || b === now.k)), ...tone('new', ...now.fresh) } : {}
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Arrows: {pairsOf(rel).length}</span>{step === n && <span data-good>The transitive closure</span>}</>}
      top={<Pick label="Relation" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Graph rel={rel} names={names} tones={tones} nodes={now ? { [now.k]: 'now' } : {}} label={`${n} points after round ${step}`} />
        <div className="lg-side">
          <Square rel={rel} names={names} tones={now ? tone('new', ...now.fresh) : {}} cross={now?.k} onCell={(a, b) => mine(() => { setStart(flip(start, a, b)); setStep(0) })} />
          <div className="chip-tries lg-left">
            <button type="button" disabled={!step} onClick={() => mine(() => setStep(step - 1))}>Back</button>
            <button type="button" disabled={step === n} onClick={() => mine(() => setStep(step + 1))}>Round {Math.min(step + 1, n)}</button>
            <button type="button" disabled={!step} onClick={() => mine(() => setStep(0))}>Start again</button>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
