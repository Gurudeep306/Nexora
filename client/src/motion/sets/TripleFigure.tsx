/* The distributive law in a lattice, worked out for three points: x ∨ (y ∧ z) on one side, (x ∨ y) ∧ (x ∨ z) on the other. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Hasse, type Paint } from './Hasse.tsx'
import { covers, places, readOrder, sides, spoilers } from './rules/order.ts'
import type { SetsOf } from './spec.ts'

export function TripleFigure({ spec }: { spec: SetsOf<'triple'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const o = useMemo(() => readOrder(item), [item])
  const at = useMemo(() => places(o, item.at), [o, item])
  const bad = useMemo(() => spoilers(o), [o])
  const start = (i: number) => { const n = readOrder(spec.items[i]).names; return spec.items[i].pick.map((x) => n.indexOf(x)) }
  const [t, setT] = useState(() => start(0))
  /** Which of the three the next tap sets. */
  const [slot, setSlot] = useState(0)
  const [step, setStep] = useState(0)
  const pick = (i: number) => { setWhich(i); setT(start(i)); setSlot(0); setStep(0) }
  const box = usePlay(touched, 1700, () => { if (step < 5) setStep(step + 1); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const [x, y, z] = t
  const s = sides(o, x, y, z)
  const N = (k: number) => o.names[k]
  const rows: { text: string; from: number[]; to: number; why: string }[] = [
    { text: 'y ∧ z', from: [y, z], to: s.yz, why: `${N(y)} and ${N(z)} meet in ${N(s.yz)}` }, { text: 'x ∨ (y ∧ z)', from: [x, s.yz], to: s.left, why: `${N(x)} and ${N(s.yz)} join in ${N(s.left)}. That is the left side` },
    { text: 'x ∨ y', from: [x, y], to: s.xy, why: `${N(x)} and ${N(y)} join in ${N(s.xy)}` }, { text: 'x ∨ z', from: [x, z], to: s.xz, why: `${N(x)} and ${N(z)} join in ${N(s.xz)}` },
    { text: '(x ∨ y) ∧ (x ∨ z)', from: [s.xy, s.xz], to: s.right, why: `${N(s.xy)} and ${N(s.xz)} meet in ${N(s.right)}. That is the right side` },
  ]
  const end = step === 5
  const same = s.left === s.right
  const row = rows[Math.min(step, 4)]
  const tones: Record<number, Paint | undefined> = end ? { [s.left]: same ? 'new' : 'bad', [s.right]: same ? 'new' : 'bad' } : {}
  if (!end) { row.from.forEach((k) => { tones[k] = 'blue' }); tones[row.to] = 'now' }
  const marks = Object.fromEntries(o.names.map((_, k) => [k, ['x', 'y', 'z'].filter((_n, i) => t[i] === k).join(' ')]).filter(([, m]) => m))
  const total = o.names.length ** 3
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={end ? { title: same ? `Both sides give ${N(s.left)}.` : `${N(s.left)} on the left, ${N(s.right)} on the right.`, text: same ? 'The law holds for these three points. One such case proves nothing about the others.' : 'One such case is enough: the lattice is not distributive.' } : { title: `${row.text} = ${N(row.to)}.`, text: `${row.why}.` }}
      facts={<><span>The law fails for {bad.length} of {total} choices</span><span data-good={!bad.length || undefined} data-bad={!!bad.length || undefined}>{bad.length ? 'Not distributive' : 'Distributive'}</span></>}
      top={<Pick label="Lattice" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Hasse o={o} at={at} tones={tones} marks={marks} lines={covers(o).map(([a, b]) => ({ a, b }))} label={`The lattice. Tap a point to make it ${'xyz'[slot]}.`} say={(k) => `${N(k)}${marks[k] ? `, ${marks[k]}` : ''}`} onNode={(k) => mine(() => { setT(t.map((v, i) => (i === slot ? k : v))); setSlot((slot + 1) % 3); setStep(5) })} />
        <div className="lg-side">
          <div className="chip-seg" role="group" aria-label="What the next tap sets">{t.map((k, i) => <button key={i} type="button" aria-pressed={slot === i} onClick={() => mine(() => setSlot(i))}>{'xyz'[i]} = {N(k)}</button>)}</div>
          <div className="lg-list">
            {rows.map((r, i) => <button key={r.text} type="button" className="lg-line dz-line" data-last={i === 1 || i === 4 || undefined} data-first={i === 2 || undefined} aria-pressed={step === i} onClick={() => mine(() => setStep(i))}><span>{r.text}</span><b data-bad={((i === 1 || i === 4) && !same) || undefined}>{N(r.to)}</b></button>)}
            <button type="button" className="lg-line dz-line" data-first aria-pressed={end} onClick={() => mine(() => setStep(5))}><span>Are they equal?</span><b data-bad={!same || undefined}>{same ? 'yes, here' : 'no'}</b></button>
          </div>
          {bad.length > 0 && <div className="chip-tries lg-left"><button type="button" onClick={() => mine(() => { const i = bad.findIndex((b) => b.join() === t.join()); setT(bad[(i + 1) % bad.length]); setStep(5) })}>Next choice that fails</button></div>}
        </div>
      </Desk>
    </Shell>
  )
}
