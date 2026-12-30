/* A rule for numbers, written by the reader: both ways to bracket three numbers as two trees, and a search for what breaks its laws. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Own, Pick } from '../logic/kit.tsx'
import { badPair, badSpread, badTriple, neutral, outside, readRule, type Rule } from './rules/number.ts'
import type { GroupOf } from './spec.ts'

const say = (x: number) => (Number.isFinite(x) ? (Math.abs(x) > 99999 ? x.toExponential(1) : String(Math.round(x * 100) / 100)).replace('-', '−') : '?')
/** Two joinings of three numbers; `left`: the first two go together first. */
function Tree({ of, inner, end, signs, left, tone }: { of: number[]; inner: number; end: number; signs: [string, string]; left: boolean; tone?: 'new' | 'bad' }) {
  const x = [34, 98, 162]
  const [m, far] = left ? [66, 2] : [130, 0]
  const near = left ? [0, 1] : [1, 2]
  const node = (cx: number, cy: number, v: string, k: string, t?: string) => <g key={k} className="gp-node" data-tone={t}><rect x={cx - Math.max(17, v.length * 5.7 + 7)} y={cy - 15} width={2 * Math.max(17, v.length * 5.7 + 7)} height={30} rx={8} /><text x={cx} y={cy}>{v}</text></g>
  return (
    <svg className="gp-tree" viewBox="0 0 196 206" role="img" aria-label={left ? 'First the left pair' : 'First the right pair'}>
      {near.map((k) => <path key={k} d={`M${x[k]} 170V146Q${x[k]} 138 ${(x[k] + m) / 2} 132L${m} 112`} />)}
      <path d={`M${m} 104V78L98 40`} /><path d={`M${x[far]} 170V78L98 40`} />
      <text className="gp-sign" x={m} y={133}>{signs[0]}</text><text className="gp-sign" x={98} y={62}>{signs[1]}</text>
      {of.map((v, k) => node(x[k], 184, say(v), `l${k}`))}{node(m, 100, say(inner), 'm', 'blue')}{node(98, 24, say(end), 't', tone)}
    </svg>
  )
}
export function RuleFigure({ spec }: { spec: GroupOf<'rule'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [own, setOwn] = useState<string | null>(null)
  const item = spec.items[which]
  const [t, setT] = useState(item.try)
  const rule = own ?? item.rule
  const f = useMemo(() => readRule(rule), [rule])
  const second = own === null ? item.second : undefined
  const g = useMemo(() => (second ? readRule(second) : null), [second])
  const pick = (i: number) => { setWhich(i); setOwn(null); setT(spec.items[i].try) }
  const box = usePlay(touched, 3600, () => pick((which + 1) % spec.items.length))
  const mine = (h: () => void) => { setTouched(true); h() }
  const from = item.from
  const [a, b, c] = t
  const [l1, r1] = [f(a, b), f(b, c)]
  const [L, R] = [f(l1, c), f(a, r1)]
  const same = L === R
  const facts = useMemo(() => ({ out: outside(f, from), triple: badTriple(f, from), pair: badPair(f, from), e: neutral(f, from), over: g && badSpread(f, g, from), under: g && badSpread(g, f, from) }), [f, g, from])
  const where = from < 0 ? 'whole numbers' : from ? 'positive whole numbers' : 'whole numbers from 0'
  const P = (l: number[]) => `(${l.map(say).join(', ')})`
  const line = (name: string, good: boolean, note: string, go?: number[]) => <button key={name} type="button" className="lg-line dz-line" disabled={!go} onClick={() => go && mine(() => setT([go[0], go[1], go[2] ?? t[2]]))}><span>{name}<small>{note}</small></span><b data-bad={!good || undefined} data-good={good || undefined}>{good ? 'yes' : 'no'}</b></button>
  const spread = (name: string, x: Rule, y: Rule, bad: number[] | null, [p, q]: [string, string]) => line(name, !bad, bad ? `a = ${say(bad[0])}, b = ${say(bad[1])}, c = ${say(bad[2])}: a ${p} (b ${q} c) = ${say(x(bad[0], y(bad[1], bad[2])))}, (a ${p} b) ${q} (a ${p} c) = ${say(y(x(bad[0], bad[1]), x(bad[0], bad[2])))}` : 'no counterexample among those tried')
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={{ title: same ? `Both ways give ${say(L)}.` : `${say(L)} on the left, ${say(R)} on the right.`, text: same ? (facts.triple ? `For ${P(t)} the brackets do not matter. For ${P(facts.triple)} they do.` : 'The brackets do not matter here, and the search finds no triple for which they do. A proof must still cover all numbers.') : 'One such triple is enough: the operation is not associative.' }}
      facts={<><span>On the {where}</span><span>Searched: {from < 0 ? '−6 to 6' : `${from} to 6`}</span></>}
      top={<><Pick label="Rule" names={spec.items.map((i) => i.name)} now={own === null ? which : -1} onPick={(i) => mine(() => pick(i))} /><Own hint="Your rule: a + b - ab" label="Your own rule in a and b" keys={['a', 'b', '²', '·', 'max(', 'min(']} max={40} use={(x) => { readRule(x); mine(() => setOwn(x)) }} /></>}>
      <Desk box={box}>
        <div className="gp-rule">a ∗ b = {rule}{second && <span>a ◦ b = {second}</span>}</div>
        <div className="chip-two gp-two">
          <div className="gp-stage">
            <div className="gp-trees"><div><Tree of={t} inner={l1} end={L} signs={['∗', '∗']} left tone={same ? 'new' : 'bad'} /><span>(a ∗ b) ∗ c</span></div><div><Tree of={t} inner={r1} end={R} signs={['∗', '∗']} left={false} tone={same ? 'new' : 'bad'} /><span>a ∗ (b ∗ c)</span></div></div>
            <div className="gp-steps">{t.map((x, i) => <span key={i} role="group" aria-label={`Number ${'abc'[i]}`}><button type="button" aria-label={`Smaller ${'abc'[i]}`} disabled={x <= from} onClick={() => mine(() => setT(t.map((y, k) => (k === i ? y - 1 : y)) as typeof t))}>−</button><b>{'abc'[i]} = {say(x)}</b><button type="button" aria-label={`Greater ${'abc'[i]}`} disabled={x >= 6} onClick={() => mine(() => setT(t.map((y, k) => (k === i ? y + 1 : y)) as typeof t))}>+</button></span>)}</div>
          </div>
          <div className="lg-side"><div className="lg-list">
            {line('closed', !facts.out, facts.out ? `${say(facts.out[0])} ∗ ${say(facts.out[1])} = ${say(f(facts.out[0], facts.out[1]))} is not in the set` : 'every result tried is in the set', facts.out ?? undefined)}
            {line('associative', !facts.triple, facts.triple ? `fails for ${P(facts.triple)}; tap to see it` : 'no counterexample among those tried', facts.triple ?? undefined)}
            {line('commutative', !facts.pair, facts.pair ? `${say(facts.pair[0])} ∗ ${say(facts.pair[1])} = ${say(f(facts.pair[0], facts.pair[1]))}, ${say(facts.pair[1])} ∗ ${say(facts.pair[0])} = ${say(f(facts.pair[1], facts.pair[0]))}` : 'no counterexample among those tried', facts.pair ?? undefined)}
            {!g && line('identity', facts.e !== null, facts.e !== null ? `${say(facts.e)} changes nothing, on either side` : 'no number changes nothing on both sides')}
            {g && spread('∗ spreads over ◦', f, g, facts.over, ['∗', '◦'])}{g && spread('◦ spreads over ∗', g, f, facts.under, ['◦', '∗'])}
          </div></div>
        </div>
      </Desk>
    </Shell>
  )
}
