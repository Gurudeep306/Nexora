/* The remainders modulo n with + and ×: which rows of the product table hold a 1, and where two numbers other than 0 give 0. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { cell, Grid, type Tint, type Tints } from './Grid.tsx'
import { gcd } from './rules/group.ts'
import type { GroupOf } from './spec.ts'

export function RingFigure({ spec }: { spec: GroupOf<'ring'> }) {
  const [touched, setTouched] = useState(false)
  const [n, setN] = useState(spec.items[0].n)
  const [row, setRow] = useState(spec.items[0].row)
  const which = spec.items.findIndex((i) => i.n === n)
  const { names, t } = useMemo(() => { const l = Array.from({ length: n }, (_, k) => k); return { names: l.map(String), t: l.map((a) => l.map((b) => (a * b) % n)) } }, [n])
  const pick = (m: number, r?: number) => { setN(m); setRow(r ?? Math.min(row, m - 1)) }
  const box = usePlay(touched, 2100, () => { if (row < n - 1) setRow(row + 1); else { const i = spec.items[(which + 1) % spec.items.length]; pick(i.n, i.row) } })
  const mine = (f: () => void) => { setTouched(true); f() }
  const units = names.map((_, a) => a).filter((a) => gcd(a, n) === 1)
  const zeros = t.flatMap((r, a) => r.flatMap((x, b) => (a && b && !x ? [[a, b]] : [])))
  const tints: Tints = {}
  t.forEach((r, a) => r.forEach((x, b) => { if (x === 1) tints[cell(a, b)] = 'new'; else if (!x && a && b) tints[cell(a, b)] = 'bad'; else if (!a || !b) tints[cell(a, b)] = 'dim' }))
  const heads: Record<number, Tint | undefined> = { [row]: 'now' }
  t[row].forEach((_, b) => { tints[cell(row, b)] ??= 'blue' })
  const inv = t[row].indexOf(1 % n)
  const kill = row ? t[row].findIndex((x, b) => b > 0 && !x) : -1
  const g = gcd(row, n)
  const says = !row ? { title: 'The row of 0 holds only 0.', text: '0 never has an inverse for ×, in no ring with more than one element.' }
    : inv > 0 ? { title: `${row} · ${inv} = ${row * inv}, and that is 1 modulo ${n}.`, text: `The row of ${row} holds every number once, so also a 1. The inverse of ${row} is ${inv}${inv === row ? ', itself' : ''}.` }
      : { title: `${row} · ${kill} = ${row * kill}, and that is 0 modulo ${n}.`, text: `${row} and ${n} share the factor ${g}. Its row holds only multiples of ${g}, so never a 1: no inverse.` }
  const field = units.length === n - 1
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>With an inverse: {units.length} of {n - 1} numbers other than 0</span><span data-good={field || undefined} data-bad={!field || undefined}>{field ? `A field: ${n} is prime` : `No field, no integral domain: ${zeros[0][0]} · ${zeros[0][1]} = 0`}</span></>}
      top={<Pick label="Modulus" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(spec.items[i].n, spec.items[i].row))} />}>
      <Desk box={box} two>
        <div className="gp-stage"><Grid names={names} t={t} sign="×" tints={tints} heads={heads} label={`Products modulo ${n}. Tap a row.`} onCell={(a) => mine(() => setRow(a))} onHead={(a) => mine(() => setRow(a))} /></div>
        <div className="lg-side">
          <div className="gp-steps"><span role="group" aria-label="Modulus"><button type="button" aria-label="Smaller modulus" disabled={n <= 2} onClick={() => mine(() => pick(n - 1))}>−</button><b>n = {n}</b><button type="button" aria-label="Greater modulus" disabled={n >= 12} onClick={() => mine(() => pick(n + 1))}>+</button></span></div>
          <div className="lg-list">
            <div className="lg-line dz-line"><span>numbers with an inverse</span><b>{units.join(', ')}</b></div>
            <div className="lg-line dz-line"><span>products that are 0 without a 0</span><b data-bad={!!zeros.length || undefined}>{zeros.length || 'none'}</b></div>
          </div>
          <div className="lg-note">Green is 1, red is 0 without a 0. Tap a row, or change n.</div>
        </div>
      </Desk>
    </Shell>
  )
}
