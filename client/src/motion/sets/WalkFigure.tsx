/* An endless square, walked so that every cell gets a number. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { sup } from './rules/choices.ts'
import { pairNumber, powerNumber, walk } from './rules/infinite.ts'
import type { SetsOf } from './spec.ts'

const [SIZE, U] = [5, 50]
export function WalkFigure({ spec }: { spec: SetsOf<'walk'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [at, setAt] = useState(0)
  const kind = spec.items[which].by
  const way = useMemo(() => walk(kind, SIZE), [kind])
  /** Numbers are given only to cells that count. */
  const number = useMemo(() => { let k = 0; return way.map((c) => (c.skip ? null : kind === 'power' ? powerNumber(c.a, c.b) : k++)) }, [way, kind])
  const pick = (i: number) => { setWhich(i); setAt(0) }
  const last = kind === 'power' ? 14 : (SIZE * (SIZE + 1)) / 2 - 1
  const box = usePlay(touched, 650, () => { if (at < last) setAt(at + 1); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const c = way[at]
  const name = (a: number, b: number) => (kind === 'fractions' ? `${a + 1}/${b + 1}` : `(${a},${b})`)
  const mid = (x: number) => x * U + U / 2
  const says = c.skip ? { title: `${name(c.a, c.b)} is skipped.`, text: 'It can be shortened, so this fraction has its number already.' }
    : kind === 'power' ? { title: `${name(c.a, c.b)} gets ${number[at]}.`, text: `(2 · ${c.a} + 1) · 2${sup(c.b)} − 1 = ${2 * c.a + 1} · ${2 ** c.b} − 1 = ${number[at]}. Every number has one odd part and one power of 2, so no number is used twice and none is left out.` }
      : kind === 'pairs' ? { title: `${name(c.a, c.b)} gets ${number[at]}.`, text: `Diagonal ${c.a + c.b} comes after ${((c.a + c.b) * (c.a + c.b + 1)) / 2} earlier ${c.a + c.b === 1 ? 'pair' : 'pairs'}, and this is number ${c.b} on it: ${((c.a + c.b) * (c.a + c.b + 1)) / 2} + ${c.b} = ${pairNumber(c.a, c.b)}.` }
        : { title: `${name(c.a, c.b)} gets ${number[at]}.`, text: 'Every positive fraction stands in some row and column, so the walk reaches it after finitely many steps.' }
  const seen = new Set(way.slice(0, at + 1).map((x) => `${x.a},${x.b}`))
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<span>The square goes on for ever to the right and down.</span>}
      top={<Pick label="Walk" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <svg className="dz-graph dz-walk" viewBox={`0 0 ${SIZE * U} ${SIZE * U}`} role="group" aria-label="The first rows and columns of an endless square">
          {way.map((x, i) => {
            const k = `${x.a},${x.b}`
            const on = seen.has(k)
            return (
              <g key={k} className="dz-cell" data-on={on || undefined} data-skip={(on && x.skip) || undefined} data-now={i === at || undefined} role="button" tabIndex={0} aria-label={`${name(x.a, x.b)}: ${x.skip ? 'skipped' : `number ${number[i]}`}`} transform={`translate(${x.b * U} ${x.a * U})`} onClick={() => mine(() => setAt(i))} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mine(() => setAt(i)) } }}>
                <rect x={2} y={2} width={U - 4} height={U - 4} rx={7} />
              </g>
            )
          })}
          {kind !== 'power' && <path className="dz-way" d={way.slice(Math.max(0, at - 7), at + 1).map((x, i) => `${i ? 'L' : 'M'}${mid(x.b)} ${mid(x.a)}`).join('')} />}
          {way.map((x, i) => {
            const on = seen.has(`${x.a},${x.b}`)
            return (
              <g key={`${x.a},${x.b}`} className="dz-names" data-skip={(on && x.skip) || undefined} transform={`translate(${x.b * U} ${x.a * U})`}>
                <text x={U / 2} y={15}>{name(x.a, x.b)}</text>{on && !x.skip && <text className="dz-big"  x={U / 2} y={32}>{number[i]}</text>}
              </g>
            )
          })}
        </svg>
        <div className="lg-side">
          <div className="lg-note">Tap any cell: its number comes at once. Or walk step by step.</div>
          <div className="chip-tries lg-left"><button type="button" disabled={!at} onClick={() => mine(() => setAt(at - 1))}>Back</button><button type="button" disabled={at === way.length - 1} onClick={() => mine(() => setAt(at + 1))}>Next cell</button><button type="button" onClick={() => mine(() => setAt(0))}>Start again</button></div>
        </div>
      </Desk>
    </Shell>
  )
}
