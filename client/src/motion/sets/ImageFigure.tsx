/* Two sets on one side of a function. Is it the same to combine them first, or to send them over first? */
import { useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Arrows, type Dot } from './MapFigure.tsx'
import { back, image } from './rules/map.ts'
import type { ImageItem, SetsOf } from './spec.ts'

type Sign = '∩' | '∪'
const mix = (op: Sign, a: number[], b: number[]) => (op === '∩' ? a.filter((x) => b.includes(x)) : [...new Set([...a, ...b])].sort((x, y) => x - y))
export const sides = (f: number[], side: ImageItem['side'], op: Sign, E: number[], F: number[]) => { const go = (s: number[]) => (side === 'A' ? image(f, s) : back(f, s)); return { first: go(mix(op, E, F)), then: mix(op, go(E), go(F)), e: go(E), f: go(F) } }
export function ImageFigure({ spec }: { spec: SetsOf<'image'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const [f, setF] = useState(spec.items[0].f)
  const [sets, setSets] = useState([spec.items[0].first, spec.items[0].second])
  const [op, setOp] = useState<Sign>(spec.items[0].op)
  /** 0 and 1: the two sets; 2 combine first; 3 send first. */
  const [line, setLine] = useState(0)
  const [from, setFrom] = useState<number | null>(null)
  const pick = (i: number) => { const it = spec.items[i]; setWhich(i); setF(it.f); setSets([it.first, it.second]); setOp(it.op); setLine(0); setFrom(null) }
  const box = usePlay(touched, 2300, () => { if (line < 3) setLine(line + 1); else pick((which + 1) % spec.items.length) })
  const mine = (g: () => void) => { setTouched(true); g() }
  const A = item.side === 'A'
  const [X, Y] = A ? ['E', 'F'] : ['S', 'T']
  const go = A ? 'f' : 'f⁻¹'
  const s = sides(f, item.side, op, sets[0], sets[1])
  const same = s.first.join() === s.then.join()
  const [here, there] = A ? [(i: number) => `${i + 1}`, (i: number) => 'abcdef'[i]] : [(i: number) => 'abcdef'[i], (i: number) => `${i + 1}`]
  const show = (l: number[], t: (i: number) => string) => (l.length ? `{${l.map(t).join(', ')}}` : '∅')
  const input = line < 2 ? sets[line] : line === 2 ? mix(op, sets[0], sets[1]) : sets.flat()
  const output = line === 0 ? s.e : line === 1 ? s.f : line === 2 ? s.first : s.then
  const dots = (l: number[], t: Dot) => Object.fromEntries(l.map((i) => [i, t]))
  const lit = f.flatMap((y, x) => (A ? input.includes(x) : input.includes(y)) ? [x] : [])
  const extra = line === 3 ? s.then.filter((x) => !s.first.includes(x)) : []
  const lines = [
    { l: `${go}(${X})`, r: show(s.e, there) }, { l: `${go}(${Y})`, r: show(s.f, there) },
    { l: `${go}(${X} ${op} ${Y})`, r: show(s.first, there) }, { l: `${go}(${X}) ${op} ${go}(${Y})`, r: show(s.then, there) },
  ]
  const says = line < 2 ? { title: `${line ? Y : X} = ${show(sets[line], here)}.`, text: `Tap points on the ${A ? 'left' : 'right'} to change it. ${A ? 'Its image' : 'Its preimage'} is ${lines[line].r}: ${A ? 'the places its arrows reach' : 'all the points whose arrows end in it'}.` }
    : line === 2 ? { title: 'Combine first, then send.', text: `${X} ${op} ${Y} = ${show(input, here)}, and it goes to ${lines[2].r}.` }
      : { title: same ? 'The same here.' : 'Not the same.', text: same ? (A && op === '∩' ? 'But for ∩ and images that is luck, unless the function is one-to-one. Send two different points to one place.' : 'And it always is: change the arrows and the sets as you like.') : `${show(extra, there)} is in both images, but it is reached from two different points: one in ${X} only, one in ${Y} only.` }
  const mark = (l: number) => (i: number) => mine(() => { setFrom(null); setSets(sets.map((t, k) => (k === l ? (t.includes(i) ? t.filter((x) => x !== i) : [...t, i].sort((a, b) => a - b)) : t))) })
  const edit = from !== null
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={edit ? { title: `Where shall ${from + 1} go?`, text: 'Tap a point on the right.' } : says}
      facts={<><span>{lines[2].l} {same ? '=' : '⊂'} {lines[3].l}</span></>}
      top={<Pick label="Law" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Arrows f={f} n={item.n} lines={edit ? { [from]: 'blue' } : dots(lit, 'now')}
          left={edit ? { [from]: 'pick' } : A ? dots(input, 'now') : { ...dots(output, 'blue') }} right={edit ? {} : A ? { ...dots(output, 'blue'), ...dots(extra, 'bad') } : dots(input, 'now')}
          onLeft={edit || !A || line > 1 ? (i) => mine(() => setFrom(from === i ? null : i)) : mark(line)}
          onRight={edit ? (y) => mine(() => { setF(f.map((v, x) => (x === from ? y : v))); setFrom(null) }) : !A && line < 2 ? mark(line) : undefined} />
        <div className="lg-side">
          <div className="lg-list">{lines.map((l, i) => <button key={i} type="button" className="lg-line dz-line" data-last={i > 1 || undefined} data-first={i === 2 || undefined} aria-pressed={!edit && line === i} onClick={() => mine(() => { setLine(i); setFrom(null) })}><span>{l.l}</span><b data-bad={(i === 3 && !same) || undefined}>{l.r}</b></button>)}</div>
          <div className="chip-tries lg-left">{(['∩', '∪'] as const).map((o) => <button key={o} type="button" aria-pressed={op === o} onClick={() => mine(() => setOp(o))}>With {o}</button>)}<button type="button" onClick={() => mine(() => { setLine(3); setFrom(0) })}>Move an arrow</button></div>
          <div className="lg-note">On the first two lines, tap points to change the set. On the last two, tap a point on the left to move its arrow.</div>
        </div>
      </Desk>
    </Shell>
  )
}
