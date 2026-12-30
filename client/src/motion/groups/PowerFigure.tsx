/* A power modulo n worked out by hand: a smaller base, a smaller exponent, and the squares that the exponent asks for. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Own, Pick } from '../logic/kit.tsx'
import { power, readPower } from './rules/number.ts'
import { gcd } from './rules/group.ts'
import type { GroupOf } from './spec.ts'

const up = (k: number) => String(k).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])
export function PowerFigure({ spec }: { spec: GroupOf<'power'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [own, setOwn] = useState<[number, number, number] | null>(null)
  const item = spec.items[which]
  const [a, k, n] = own ?? [item.a, item.k, item.n]
  const w = useMemo(() => power(a, k, n), [a, k, n])
  const [step, setStep] = useState(0)
  const pick = (i: number) => { setWhich(i); setOwn(null); setStep(0) }
  const B = w.base
  const used = w.squares.filter((s) => s.used)
  const rows: { name: string; value: string; title: string; text: string; tone?: 'used' | 'skip' | 'end' }[] = [
    { name: 'base', value: String(B), title: `${a} leaves ${B} when divided by ${n}.`, text: a === B ? 'The base is small already.' : `So every ${a} may be replaced by ${B}.` },
    { name: 'exponent', value: String(w.rest), title: w.phi === null ? `${B} and ${n} share the factor ${gcd(B, n)}.` : `${B}${up(w.phi)} = 1 modulo ${n}.`, text: w.phi === null ? `No power of ${B} comes back to 1, so the exponent stays ${k}.` : `There are ${w.phi} numbers below ${n} without a common factor with ${n}. ${k} = ${Math.floor(k / w.phi)} · ${w.phi} + ${w.rest}, so only ${w.rest} ${w.rest === 1 ? 'factor is' : 'factors are'} left.` },
    ...w.squares.map((s, i) => ({ name: `${B}${up(s.e)}`, value: String(s.value), tone: s.used ? 'used' as const : 'skip' as const, title: `${B}${up(s.e)} = ${s.value}.`, text: `${i ? `${w.squares[i - 1].value} · ${w.squares[i - 1].value} = ${w.squares[i - 1].value ** 2}, and that is ${s.value} modulo ${n}. ` : ''}${s.used ? `${w.rest} needs a ${s.e}, so this one is used.` : `${w.rest} needs no ${s.e}: only a step to the next square.`}` })),
    { name: 'result', value: String(w.value), tone: 'end', title: `${a}${up(k)} leaves ${w.value} when divided by ${n}.`, text: used.length ? `${w.rest} = ${used.map((s) => s.e).join(' + ')}, so multiply ${used.map((s) => s.value).join(' · ')} modulo ${n}.` : 'The exponent is 0, and any power with it is 1.' },
  ]
  const s = Math.min(step, rows.length - 1)
  const box = usePlay(touched, 2100, () => { if (s < rows.length - 1) setStep(s + 1); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={rows[s]}
      facts={<><span>Multiplications: {Math.max(0, w.squares.length - 1 + used.length - 1)} instead of {k - 1}</span></>}
      top={<><Pick label="Power" names={spec.items.map((i) => i.name)} now={own ? -1 : which} onPick={(i) => mine(() => pick(i))} /><Own hint="Yours: 7^123 mod 11" label="Your own power" keys={['^', ' mod ']} max={26} use={(x) => { const p = readPower(x); mine(() => { setOwn(p); setStep(0) }) }} /></>}>
      <Desk box={box}>
        <div className="gp-power">
          <div className="gp-rule">{a}{up(k)} mod {n}</div>
          <div className="gp-ladder">{rows.map((r, i) => <button key={r.name + i} type="button" data-tone={r.tone} data-off={i > s || undefined} aria-pressed={i === s} onClick={() => mine(() => setStep(i))}><span>{r.name}</span><b>{i > s ? '?' : r.value}</b></button>)}</div>
          <div className="chip-tries"><button type="button" disabled={!s} onClick={() => mine(() => setStep(s - 1))}>Back</button><button type="button" disabled={s === rows.length - 1} onClick={() => mine(() => setStep(s + 1))}>Next</button><button type="button" disabled={s === rows.length - 1} onClick={() => mine(() => setStep(rows.length - 1))}>To the end</button></div>
        </div>
      </Desk>
    </Shell>
  )
}
