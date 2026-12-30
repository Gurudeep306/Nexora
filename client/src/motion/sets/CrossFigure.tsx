/* Two equivalence relations at once: same row, same column. Their "and" is one cell; their "or" breaks at the corner. */
import { useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { blocks, join, tidy } from './rules/relation.ts'
import type { SetsOf } from './spec.ts'

export type Mode = 'and' | 'or' | 'close'
/** a and b share a row, b and c a column, a and c neither. */
export function corner(p: number[], q: number[]): [number, number, number] | null {
  for (let b = 0; b < p.length; b++) for (let a = 0; a < p.length; a++) for (let c = 0; c < p.length; c++) if (p[a] === p[b] && q[b] === q[c] && p[a] !== p[c] && q[a] !== q[c]) return [a, b, c]
  return null
}
export const both = (p: number[], q: number[]) => tidy(p.map((r, i) => r * 10 + q[i]))
const TONES = ['a', 'b', 'c', 'd']
export function CrossFigure({ spec }: { spec: SetsOf<'cross'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [{ p, q }, setBoth] = useState(() => ({ p: spec.items[0].rows, q: spec.items[0].cols }))
  const [mode, setMode] = useState<Mode>('and')
  const [held, setHeld] = useState<number | null>(null)
  const pick = (i: number) => { setWhich(i); setBoth({ p: spec.items[i].rows, q: spec.items[i].cols }); setMode('and'); setHeld(null) }
  const box = usePlay(touched, 2800, () => { if (mode === 'and') setMode('or'); else if (mode === 'or') setMode('close'); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const [rows, cols] = [Math.max(3, ...p.map((x) => x + 1)), Math.max(3, ...q.map((x) => x + 1))]
  const bad = mode === 'or' ? corner(p, q) : null
  const part = mode === 'and' ? both(p, q) : join(p, q)
  const text = (x: number[]) => blocks(x).map((b) => `{${b.map((i) => i + 1).join(', ')}}`).join(' ')
  const put = (r: number, c: number) => { if (held === null) return; setBoth({ p: p.map((x, i) => (i === held ? r : x)), q: q.map((x, i) => (i === held ? c : x)) }); setHeld(null) }
  const says = held !== null ? { title: `${held + 1} is in your hand.`, text: 'Tap a cell to put it there.' }
    : mode === 'and' ? { title: 'R ∩ S is an equivalence relation.', text: `Related means the same row and the same column, so the same cell. Its classes are the cells: ${text(part)}.` }
      : mode === 'or' ? (bad ? { title: 'R ∪ S is not transitive here.', text: `${bad[0] + 1} and ${bad[1] + 1} share a row, ${bad[1] + 1} and ${bad[2] + 1} share a column, but ${bad[0] + 1} and ${bad[2] + 1} share neither.` } : { title: 'Here R ∪ S happens to be transitive.', text: 'No three numbers stand in a corner. Move one so that a row and a column meet.' })
        : { title: 'The smallest equivalence relation that holds both.', text: `Follow rows and columns as far as they lead. Everyone who can be reached is one class: ${text(part)}.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Classes of R (rows): {text(tidy(p))}</span><span>of S (columns): {text(tidy(q))}</span></>}
      top={<Pick label="Example" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box}>
        <div className="dz-cross" style={{ gridTemplateColumns: `64px repeat(${cols}, minmax(0, 1fr))` }}>
          <i />{Array.from({ length: cols }, (_, c) => <i key={c}>S {c + 1}</i>)}
          {Array.from({ length: rows }, (_, r) => [<i key={`r${r}`}>R {r + 1}</i>, ...Array.from({ length: cols }, (__, c) => (
            <div key={`${r}${c}`} data-aim={held !== null || undefined} onClick={() => { if (held !== null) mine(() => put(r, c)) }}>
              {p.map((x, i) => (x === r && q[i] === c ? <button key={i} type="button" data-bad={bad?.includes(i) || undefined} data-part={mode !== 'or' ? TONES[part[i] % 4] : undefined} aria-pressed={held === i} aria-label={`${i + 1}, row ${r + 1}, column ${c + 1}`} onClick={(e) => { if (held === null || held === i) { e.stopPropagation(); mine(() => setHeld(held === i ? null : i)) } }}>{i + 1}</button> : null))}
              {held !== null && !p.some((x, i) => x === r && q[i] === c) && <button type="button" className="dz-here" aria-label={`Put it in row ${r + 1}, column ${c + 1}`} />}
            </div>
          ))])}
        </div>
        <div className="chip-keys">
          {([['and', 'R ∩ S'], ['or', 'R ∪ S'], ['close', 'Closure of R ∪ S']] as [Mode, string][]).map(([m, t]) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => mine(() => { setMode(m); setHeld(null) })}>{t}</button>)}
        </div>
      </Desk>
    </Shell>
  )
}
