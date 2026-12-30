/* Two to four formulas on the same switches: equal in every world, or caught in a world where they differ. */
import { useMemo, useState } from 'react'
import { allVariables, parse, rows, show, table } from '../../gate/notes/labs/logicLogic.ts'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Own, Pick } from './kit.tsx'
import { MAX } from './rules/tree.ts'
import type { Of } from './spec.ts'
import { Worlds } from './Worlds.tsx'

const NAMES = 'ABCD'
export function SameFigure({ spec }: { spec: Of<'same'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const [all, setAll] = useState(spec.items[0].all)
  const [slot, setSlot] = useState(1)
  const [at, setAt] = useState(0)
  const { vars, worlds, forms } = useMemo(() => {
    const fs = all.map(parse)
    const vars = allVariables(fs)
    return { vars, worlds: rows(vars), forms: fs.map((f) => ({ text: show(f), col: table(f, vars) })) }
  }, [all])
  const box = usePlay(touched, 2400, () => setAt((i) => (i + 1) % worlds.length))
  const now = Math.min(at, worlds.length - 1)
  const env = worlds[now]
  const mine = (f: () => void) => { setTouched(true); f() }
  const apart = forms.map((f) => f.col.flatMap((v, i) => (v !== forms[0].col[i] ? [i] : [])))
  const flip = (v: string) => mine(() => setAt(worlds.findIndex((e) => vars.every((x) => e[x] === (x === v ? !env[x] : env[x])))))
  const odd = apart.flatMap((d, k) => (d.includes(now) ? [NAMES[k]] : []))
  const twins = apart.flatMap((d, k) => (k && !d.length ? [NAMES[k]] : []))
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched}
      says={odd.length ? { title: `Here A and ${odd.join(', ')} differ.`, text: `One world like this is enough: ${odd.length > 1 ? 'they are' : 'it is'} not equivalent to A.` } : { title: 'In this world they all agree.', text: 'That alone proves nothing. Two formulas are equivalent only if they agree in every world.' }}
      facts={<>{forms.slice(1).map((_, k) => <span key={k} data-good={!apart[k + 1].length || undefined}>{apart[k + 1].length ? `${NAMES[k + 1]} differs from A in ${apart[k + 1].length} of ${worlds.length} worlds` : `${NAMES[k + 1]} ≡ A`}</span>)}</>}
      top={<>
        <Pick label="Formulas" names={spec.items.map((i) => i.name)} now={all === spec.items[which].all ? which : -1} onPick={(i) => mine(() => { setWhich(i); setAll(spec.items[i].all); setAt(0); setSlot(1) })} />
        <Own hint={`Your own ${NAMES[slot]}: ¬q → ¬p`} label={`Your own formula ${NAMES[slot]}`} button={`Put in ${NAMES[slot]}`} use={(t) => {
          const next = all.map((f, k) => (k === slot ? t : f))
          if (allVariables(next.map(parse)).length > MAX.vars) throw new Error(`At most ${MAX.vars} different letters.`)
          mine(() => { setAll(next); setAt(0) })
        }} />
      </>}>
      <Desk box={box} two>
        <div className="lg-stage">
          <div className="lg-list">
            {forms.map((f, k) => (
              <button key={k} type="button" className="lg-line" data-one={f.col[now] || undefined} data-bad={apart[k].includes(now) || undefined} aria-pressed={slot === k} onClick={() => mine(() => setSlot(k))}>
                <b>{NAMES[k]}</b><span>{f.text}</span><i>{f.col[now] ? 'T' : 'F'}</i>
              </button>
            ))}
          </div>
          <div className="chip-keys" role="group" aria-label="Letters">{vars.map((v) => <button key={v} type="button" aria-pressed={env[v]} onClick={() => flip(v)}>{v} = {env[v] ? 'T' : 'F'}</button>)}</div>
        </div>
        <div className="lg-side">
          <div className="lg-head">{twins.length === forms.length - 1 ? 'Equal in every world' : 'Red: a world where they differ'}</div>
          <Worlds vars={vars} all={worlds} now={now} onPick={(i) => mine(() => setAt(i))} rows={forms.map((f, k) => ({ name: NAMES[k], label: NAMES[k], values: f.col, tone: (i) => (k && apart[k].includes(i) ? 'bad' : undefined) }))} />
        </div>
      </Desk>
    </Shell>
  )
}
