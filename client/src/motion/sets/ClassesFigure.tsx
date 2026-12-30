/* A set cut into classes, and the relation "in the same class" as a square: put class by class, it is made of full blocks. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Square, type Tones } from './Graph.tsx'
import { blocks, partitions, relOf, tidy } from './rules/relation.ts'
import type { ClassItem, SetsOf } from './spec.ts'

/** The classes of an item: written down, or by a rule on its numbers. */
export const startOf = (i: ClassItem) => tidy(i.part ?? i.labels.map((l) => { const v = Number(l); return i.rule!.mod ? ((v % i.rule!.mod) + i.rule!.mod) % i.rule!.mod : squareFree(v) }))
function squareFree(v: number) { let r = v; for (let k = 2; k * k <= r; k++) while (r % (k * k) === 0) r /= k * k; return r }

export function ClassesFigure({ spec }: { spec: SetsOf<'classes'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const [part, setPart] = useState(() => startOf(spec.items[0]))
  const [held, setHeld] = useState<number | null>(null)
  const [sorted, setSorted] = useState(false)
  const n = part.length
  const names = item.labels
  const all = useMemo(() => (n <= 5 ? partitions(n) : null), [n])
  const list = blocks(part)
  const number = all ? all.findIndex((p) => p.join() === part.join()) : -1
  const pick = (i: number) => { setWhich(i); setPart(startOf(spec.items[i])); setHeld(null); setSorted(false) }
  const box = usePlay(touched, 2200, () => { if (!sorted) setSorted(true); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const move = (c: number) => { if (held === null) return; setPart(tidy(part.map((d, i) => (i === held ? c : d)))); setHeld(null) }
  const sizes = list.map((b) => b.length)
  const tones: Tones = Object.fromEntries(held === null ? [] : list[part[held]].flatMap((a) => list[part[held]].map((b) => [`${a}>${b}`, 'now' as const])))
  const set = (l: number[]) => `{${l.map((i) => names[i]).join(', ')}}`
  const says = held !== null ? { title: `The class of ${names[held]} is ${set(list[part[held]])}.`, text: `${names[held]} is related to ${list[part[held]].length === 1 ? 'itself only' : `everyone in it, itself included`}. Tap another class to move it there.` }
    : { title: `${list.length} ${list.length === 1 ? 'class' : 'classes'}: ${list.map(set).join(' ')}.`, text: `A class of k elements gives k² ones in the square: ${sizes.map((k) => `${k}²`).join(' + ')} = ${sizes.reduce((s, k) => s + k * k, 0)} pairs.${sorted ? ' Class by class the ones stand in full blocks.' : ' Put the square in order of the classes to see them.'}` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={all ? <><span>Partition {number + 1} of {all.length}</span><span>so a set of {n} elements has {all.length} equivalence relations</span></> : <span>{item.about}</span>}
      top={<Pick label="Set" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <div className="dz-classes">
          {list.map((b, c) => (
            <div key={c} className="dz-class" data-aim={(held !== null && part[held] !== c) || undefined} onClick={() => { if (held !== null) mine(() => move(c)) }}>
              {b.map((i) => <button key={i} type="button" aria-pressed={held === i} aria-label={`${names[i]}, in the class ${set(b)}`} onClick={(e) => { if (held === null || held === i || part[held] === c) { e.stopPropagation(); mine(() => setHeld(held === i ? null : i)) } }}>{names[i]}</button>)}
            </div>
          ))}
          {held !== null && list[part[held]].length > 1 && <button type="button" className="dz-class dz-own" onClick={() => mine(() => move(list.length))}>A class of its own</button>}
        </div>
        <div className="lg-side">
          <Square rel={relOf(part)} names={names} tones={tones} order={sorted ? list.flat() : undefined} />
          <div className="chip-tries lg-left">
            <button type="button" aria-pressed={sorted} onClick={() => mine(() => setSorted(!sorted))}>Class by class</button>
            {all && <button type="button" onClick={() => mine(() => { setHeld(null); setPart(all[(number + 1) % all.length]) })}>Next partition</button>}
            <button type="button" onClick={() => mine(() => { setHeld(null); setPart(part.map(() => 0)) })}>Largest</button>
            <button type="button" onClick={() => mine(() => { setHeld(null); setPart(part.map((_, i) => i)) })}>Smallest</button>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
