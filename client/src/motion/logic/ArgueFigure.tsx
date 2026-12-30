/* An argument as a sieve: each premise throws worlds out, and the conclusion has to hold in all that are left. */
import { useMemo, useState } from 'react'
import { allVariables, parse, rows, show, table } from '../../gate/notes/labs/logicLogic.ts'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Own, Pick } from './kit.tsx'
import { MAX } from './rules/tree.ts'
import { premise, type Of } from './spec.ts'
import { Worlds } from './Worlds.tsx'

export function ArgueFigure({ spec }: { spec: Of<'argue'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [own, setOwn] = useState<string | null>(null)
  const [on, setOn] = useState<boolean[]>(() => spec.items[0].premises.map(() => false))
  const [at, setAt] = useState<number | null>(null)
  const item = spec.items[which]
  const { vars, worlds, ps, then } = useMemo(() => {
    const [fs, last] = [item.premises.map((p) => parse(premise(p))), own ?? item.then]
    const c = last ? parse(last) : null
    const vars = allVariables([...fs, ...(c ? [c] : [])])
    return { vars, worlds: rows(vars), ps: fs.map((f, k) => ({ text: show(f), said: typeof item.premises[k] === 'string' ? '' : item.premises[k][1], col: table(f, vars) })), then: c && { text: show(c), col: table(c, vars) } }
  }, [item, own])
  const mine = (f: () => void) => { setTouched(true); f() }
  const box = usePlay(touched, 2200, () => setOn((o) => { const k = o.indexOf(false); return k < 0 ? o.map(() => false) : o.map((x, i) => x || i === k) }))
  const out = (i: number) => ps.some((p, k) => on[k] && !p.col[i])
  const left = worlds.map((_, i) => i).filter((i) => !out(i))
  const counter = then ? left.filter((i) => !then.col[i]) : []
  const every = on.every(Boolean)
  const count = on.filter(Boolean).length
  const now = at !== null && at < worlds.length ? at : counter[0] ?? left[0] ?? 0
  const means = (i: number) => vars.map((v) => (item.means?.[v] ? `${item.means[v]}: ${worlds[i][v] ? 'yes' : 'no'}` : `${v} is ${worlds[i][v] ? 'true' : 'false'}`)).join(', ')
  const says = !every ? { title: count ? `${left.length} of ${worlds.length} worlds are left.` : 'Nothing is known yet, so every world is possible.', text: then && count ? (counter.length ? `The conclusion is still false in ${counter.length === 1 ? 'one of them' : `${counter.length} of them`}, so it does not follow yet.` : 'The conclusion already holds in all of them. The other premises are not needed.') : 'Switch on a premise: every world in which it is false falls away.' }
    : !left.length ? { title: 'No world is left.', text: then ? 'The premises contradict each other. Then every conclusion follows, and that is worth nothing.' : 'These statements cannot all be as they are said.' }
      : !then ? { title: left.length === 1 ? 'One world is left, so that is how it is.' : `${left.length} worlds are left.`, text: left.map((i) => `${means(i)}.`).join(' Or: ') }
        : counter.length ? { title: 'Not valid.', text: `In the red world every premise is true and the conclusion is false: ${means(counter[0])}.` } : { title: 'Valid.', text: `In every world that is left the conclusion is true. No world makes the premises true and the conclusion false.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>{left.length} of {worlds.length} worlds left</span>{then && <span data-good={(every && !counter.length) || undefined}>{counter.length ? `Counterexamples: ${counter.length}` : 'No counterexample'}</span>}</>}
      top={<>
        <Pick label="Argument" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => { setWhich(i); setOwn(null); setAt(null); setOn(spec.items[i].premises.map(() => false)) })} />
        {item.then && <Own hint="Another conclusion: ¬p" label="Another conclusion" use={(t) => {
          if (allVariables([...item.premises.map((p) => parse(premise(p))), parse(t)]).length > MAX.vars) throw new Error(`At most ${MAX.vars} different letters.`)
          mine(() => { setOwn(t); setAt(null) })
        }} />}
      </>}>
      <Desk box={box} two>
        <div className="lg-stage">
          <div className="lg-list">
            {ps.map((p, k) => (
              <button key={k} type="button" className="lg-line" role="switch" aria-checked={on[k]} data-on={on[k] || undefined} onClick={() => mine(() => { setAt(null); setOn(on.map((x, i) => (i === k ? !x : x))) })}>
                <em aria-hidden="true" /><span>{p.said && <small>{p.said}</small>}{p.text}</span>
              </button>
            ))}
            {then && <div className="lg-line lg-then" data-one={(!counter.length && left.length > 0) || undefined} data-bad={(every && counter.length > 0) || undefined}><b>∴</b><span>{then.text}</span></div>}
          </div>
          <div className="chip-tries"><button type="button" onClick={() => mine(() => { setAt(null); setOn(ps.map(() => !every)) })}>{every ? 'All off' : 'All on'}</button></div>
        </div>
        <div className="lg-side">
          <div className="lg-head">{then ? 'Worlds the premises allow' : 'Who can be telling the truth?'}</div>
          <Worlds vars={vars} all={worlds} now={now} off={out} onPick={(i) => mine(() => setAt(i))} rows={then ? [{ name: '∴', label: 'conclusion', values: then.col, tone: (i) => (out(i) ? undefined : then.col[i] ? 'good' : 'bad') }] : []} />
          {item.means && <div className="lg-note">{vars.filter((v) => item.means![v]).map((v) => `${v}: ${item.means![v]}`).join(' · ')}</div>}
        </div>
      </Desk>
    </Shell>
  )
}
