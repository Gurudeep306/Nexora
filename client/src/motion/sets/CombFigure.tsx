/* An order with every arrow it has, combed step by step until only its Hasse diagram is left. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Own, Pick } from '../logic/kit.tsx'
import { Hasse, type Line } from './Hasse.tsx'
import { between, covers, less, places, readOrder, strict, through, type OrderOf } from './rules/order.ts'
import type { SetsOf } from './spec.ts'

export function CombFigure({ spec }: { spec: SetsOf<'comb'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [own, setOwn] = useState<OrderOf | null>(null)
  const [k, setK] = useState(0)
  const [look, setLook] = useState<[number, number] | null>(null)
  const item = own ?? spec.items[which]
  const o = useMemo(() => readOrder(item), [item])
  const at = useMemo(() => places(o, item.at), [o, item])
  const short = useMemo(() => strict(o).filter(([a, b]) => between(o, a, b).length), [o])
  const need = useMemo(() => covers(o), [o])
  const last = short.length + 2
  const pick = (i: number) => { setOwn(null); setWhich(i); setK(0); setLook(null) }
  const box = usePlay(touched, 1500, () => { if (k < last) setK(k + 1); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const go = (n: number) => mine(() => { setK(Math.max(0, Math.min(last, n))); setLook(null) })
  const left = k < 1 ? short : short.slice(k - 1)
  const eye = look && less(o, look[0], look[1]) ? look : k >= 1 && k <= short.length ? short[k - 1] : null
  const via = eye ? between(o, ...eye) : []
  const N = (x: number) => o.names[x]
  /** A short cut bows out where it would run through a point. */
  const bend = (a: number, b: number) => { const hit = o.names.findIndex((_, c) => c !== a && c !== b && through(at[c], at[a], at[b])); return hit < 0 ? 0 : at[a][0] + at[b][0] > 0 ? 58 : -58 }
  const tip = k < last
  const lines: Line[] = [...need.map(([a, b]) => ({ a, b, tip, tone: eye && ((a === eye[0] && via.includes(b) && between(o, a, b).length === 0 && less(o, b, eye[1])) || (b === eye[1] && via.includes(a))) ? 'now' as const : eye?.[0] === a && eye[1] === b ? 'now' as const : undefined })),
    ...left.map(([a, b]) => ({ a, b, tip, bend: bend(a, b), tone: eye?.[0] === a && eye[1] === b ? 'miss' as const : undefined }))]
  const says = eye ? via.length ? { title: `${N(eye[0])} to ${N(eye[1])} is a short cut.`, text: `The way over ${N(via[0])} says the same, so this arrow can go.` } : { title: `${N(eye[0])} to ${N(eye[1])} stays.`, text: 'Nothing lies between the two. The greater one covers the smaller one.' }
    : k === 0 ? { title: 'Every pair is an arrow.', text: `${o.names.length} loops and ${strict(o).length} arrows upwards. Most of them can be guessed from the others.` }
      : k < last ? { title: 'Only the needed arrows are left.', text: 'No loop, no short cut. All arrows point upwards, so the tips can go too.' }
        : { title: 'The Hasse diagram.', text: `${need.length} lines instead of ${strict(o).length + o.names.length} pairs. Greater is higher, and every way up can be read as “before”.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Drawn: {need.length + left.length + (k ? 0 : o.names.length)}</span><span>Pairs in the order: {strict(o).length + o.names.length}</span><span>Lines of the diagram: {need.length}</span></>}
      top={<>
        <Pick label="Order" names={spec.items.map((i) => i.name)} now={own ? -1 : which} onPick={(i) => mine(() => pick(i))} />
        <Own hint="Your numbers: 1, 2, 3, 6, 12" label="Your own numbers, ordered by divides" keys={[]} max={40} use={(t) => {
          const numbers = t.split(/[\s,;]+/).filter(Boolean).map(Number)
          if (numbers.length < 2 || numbers.length > 10) throw new Error('Write 2 to 10 numbers.')
          const next = { numbers }
          if (Math.max(...Object.values(readOrder(next).names.reduce<Record<number, number>>((m, _, j) => { const h = numbers.filter((x) => numbers[j] % x === 0).length; m[h] = (m[h] ?? 0) + 1; return m }, {}))) > 5) throw new Error('Too many numbers stand side by side. Take some that divide others.')
          mine(() => { setOwn(next); setK(0); setLook(null) })
        }} />
      </>}>
      <Desk box={box} two>
        <Hasse o={o} at={at} lines={lines} loops={k === 0} tones={Object.fromEntries([...(eye ?? []).map((x) => [x, 'now']), ...via.map((x) => [x, 'blue'])])} label={`${o.names.length} points, ${lines.length} lines`} onLine={(a, b) => mine(() => setLook([a, b]))} />
        <div className="lg-side">
          <ol className="dz-steps">
            <li data-on={k > 0 || undefined}>Leave out the loops.</li>
            <li data-on={k > short.length || undefined}>Leave out the short cuts: {Math.min(short.length, Math.max(0, k - 1))} of {short.length}.</li>
            <li data-on={k === last || undefined}>Leave out the tips.</li>
          </ol>
          <div className="chip-tries lg-left">
            <button type="button" disabled={!k} onClick={() => go(k - 1)}>Back</button>
            <button type="button" disabled={k === last} onClick={() => go(k + 1)}>Next</button>
            <button type="button" disabled={k === last} onClick={() => go(last)}>To the end</button>
            <button type="button" disabled={!k} onClick={() => go(0)}>All arrows</button>
          </div>
          <div className="lg-note">Tap an arrow to ask whether it is needed.</div>
        </div>
      </Desk>
    </Shell>
  )
}
