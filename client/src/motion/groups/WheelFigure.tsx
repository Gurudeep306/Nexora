/* The elements of a group of remainders on a circle, and the walk that one of them makes by being used again and again. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { inverse, one, powers, readOp } from './rules/group.ts'
import type { GroupOf } from './spec.ts'

export function WheelFigure({ spec }: { spec: GroupOf<'wheel'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const { names, t } = useMemo(() => readOp(item.add ? { add: item.add } : { times: 'units', mod: item.mod }), [item])
  const times = !item.add
  const first = (i: number) => { const x = spec.items[i]; return readOp(x.add ? { add: x.add } : { times: 'units', mod: x.mod }).names.indexOf(String(x.pick)) }
  const [a, setA] = useState(() => first(0))
  const [step, setStep] = useState(1)
  const [sorted, setSorted] = useState(false)
  const walk = powers(t, a)
  const all = useMemo(() => t.map((_, x) => powers(t, x)), [t])
  const e = one(t)!
  const n = names.length
  const makers = all.flatMap((w, x) => (w.length === n ? [x] : []))
  const pick = (i: number) => { setWhich(i); setA(first(i)); setStep(1); setSorted(false) }
  const box = usePlay(touched, 1000, () => { if (step < walk.length + 2) setStep(step + 1); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const s = Math.min(step, walk.length)
  const order = sorted && walk.length === n ? walk : names.map((_, k) => k)
  const big = n > 10 ? 116 : 104
  const r = n > 12 ? 14 : 16
  const place = (x: number) => { const v = (order.indexOf(x) / n) * 2 * Math.PI - Math.PI / 2; return [160 + big * Math.cos(v), 140 + big * Math.sin(v)] }
  const N = (x: number) => names[x]
  const arrow = (x: number, y: number) => {
    const [[ax, ay], [bx, by]] = [place(x), place(y)]
    const d = Math.hypot(bx - ax, by - ay) || 1
    const [ux, uy] = [(bx - ax) / d, (by - ay) / d]
    const [sx, sy, ex, ey] = [ax + ux * (r + 2), ay + uy * (r + 2), bx - ux * (r + 3), by - uy * (r + 3)]
    return [`M${sx} ${sy}L${ex - ux * 6} ${ey - uy * 6}`, `M${ex} ${ey}L${ex - ux * 9 - uy * 4.5} ${ey - uy * 9 + ux * 4.5}L${ex - ux * 9 + uy * 4.5} ${ey - uy * 9 - ux * 4.5}Z`]
  }
  const seen = walk.slice(0, s)
  const back = s === walk.length
  const inv = inverse(t, a)!
  const cur = walk[(s) % walk.length]
  const up = (k: number) => String(k).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])
  const word = (k: number) => (times ? `${N(a)}${up(k)}` : k === 1 ? N(a) : `${k} · ${N(a)}`)
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={back ? { title: `After ${walk.length} ${walk.length === 1 ? 'step' : 'steps'} the walk is back at ${N(e)}.`, text: `The order of ${N(a)} is ${walk.length}. ${walk.length === n ? `The walk visits all ${n} elements: ${N(a)} is a generator.` : `It visits ${walk.length} of the ${n} elements: a subgroup.`} The last stop before ${N(e)} is the inverse, ${N(inv)}.` } : { title: `${word(s)} = ${N(cur)}.`, text: times ? `${N(walk[s - 1])} times ${N(a)} is ${+N(walk[s - 1]) * +N(a)}, and that is ${N(cur)} modulo ${item.mod}.` : `${N(walk[s - 1])} plus ${N(a)} is ${+N(walk[s - 1]) + +N(a)}, and that is ${N(cur)} modulo ${item.add}.` }}
      facts={<><span>{n} elements</span><span>Order of {N(a)}: {walk.length}</span><span>{makers.length ? `Generators: ${makers.map(N).join(', ')}` : 'No generator: the group is not cyclic'}</span></>}
      top={<Pick label="Group" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <svg className="dz-graph gp-wheel" viewBox="22 2 276 276" role="group" aria-label="The elements on a circle. Tap one to walk with it.">
          <circle className="gp-rim" cx={160} cy={140} r={big} />
          {seen.map((x, k) => { const y = walk[(k + 1) % walk.length]; if (x === y) return null; const [l, p] = arrow(x, y); return <g key={k} className="dz-arrow" data-tone={k === s - 1 ? 'now' : 'blue'}><path d={l} /><path className="dz-tip" d={p} /></g> })}
          {names.map((x, k) => { const [cx, cy] = place(k); return <g key={k} className="dz-node" data-tone={k === cur ? 'now' : k === e || seen.includes(k) ? 'blue' : undefined} transform={`translate(${cx} ${cy})`} role="button" tabIndex={0} aria-label={`${x}${k === a ? ', walking with it' : ''}`} aria-pressed={k === a} onClick={() => mine(() => { setA(k); setStep(1); if (all[k].length < n) setSorted(false) })} onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); mine(() => { setA(k); setStep(1); if (all[k].length < n) setSorted(false) }) } }}><circle className="dz-touch" r={22} /><circle r={r} /><text style={n > 12 ? { fontSize: 12.5 } : undefined}>{x}</text></g> })}
        </svg>
        <div className="lg-side">
          <div className="lg-head">Walking with <b>{N(a)}</b>: {times ? 'multiply' : 'add'} again and again</div>
          <div className="gp-trail" role="group" aria-label="The walk">{walk.map((_, k) => <button key={k} type="button" data-on={k < s || undefined} aria-pressed={k === s - 1} onClick={() => mine(() => setStep(k + 1))}><small>{times ? `${N(a)}${up(k + 1)}` : `${k + 1} · ${N(a)}`}</small>{N(walk[(k + 1) % walk.length])}</button>)}</div>
          <div className="chip-tries lg-left">
            <button type="button" disabled={back} onClick={() => mine(() => setStep(s + 1))}>Next step</button>
            <button type="button" disabled={back} onClick={() => mine(() => setStep(walk.length))}>All steps</button>
            {walk.length === n && n > 2 && <button type="button" aria-pressed={sorted} onClick={() => mine(() => { setSorted(!sorted); setStep(walk.length) })}>Order them by the walk</button>}
          </div>
        </div>
      </Desk>
    </Shell>
  )
}
