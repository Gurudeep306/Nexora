/*
  Five tasks, four large and four small cores: who does what, and what it costs (docs/gate/coa/BEYOND.md, 14-06). Times
  and energy are worked out by ../rules/cores.ts.
*/
import { useMemo, useRef, useState } from 'react'
import { OnChip, type Token } from '../kit/OnChip.tsx'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { assign, PLANS, spent, sums, TASKS } from '../rules/cores.ts'
import './who-works.css'

type Plan = keyof typeof PLANS
const partOf = (kind: 'large' | 'small', core: number) => `${kind === 'large' ? 'core' : 'small'}${core ? core + 1 : ''}`

export default function WhoWorks() {
  const root = useRef<HTMLElement>(null)
  const [plan, setPlan] = useState<Plan>('large')
  const runs = useMemo(() => assign(TASKS, PLANS[plan].kindOf), [plan])
  const sum = sums(runs)
  // Every plan is shown on the same clock, so that a longer wait looks longer.
  const last = Math.max(...(Object.keys(PLANS) as Plan[]).map((p) => sums(assign(TASKS, PLANS[p].kindOf)).end))
  const steps = useSteps(root, last, 700)
  const t = steps.at
  const tokens = runs.map((r, i): Token => ({ id: r.task.id, name: String(i + 1), on: t >= r.from && t < r.to ? partOf(r.kind, r.core) : null, off: [96, 20], tone: r.task.waited ? 'wait' : 'now' }))
  const all = (Object.keys(PLANS) as Plan[]).map((p) => ({ p, ...sums(assign(TASKS, PLANS[p].kindOf)) }))
  const most = Math.max(...all.map((a) => a.joule))
  return (
    <section className="lx ww" ref={root} aria-label="Five tasks on large and small cores">
      <div className="lx-asks"><Pick label="Who does the work" value={plan} onPick={(p) => { setPlan(p); steps.restart() }} options={(Object.keys(PLANS) as Plan[]).map((p) => [p, PLANS[p].name] as const)} /></div>
      <OnChip scene="chip" names={{ core2: 'Large cores', small2: 'Small cores' }} lit={runs.filter((r) => t >= r.from && t < r.to).map((r) => partOf(r.kind, r.core))} tokens={tokens} alt="The floor of a processor chip with four large and four small cores." />
      <ol className="ww-tasks">
        {runs.map((r, i) => (
          <li key={r.task.id} data-waited={r.task.waited || undefined}>
            <b>{i + 1}</b><span>{r.task.name}</span>
            <i aria-hidden="true"><i style={{ left: `${(r.from / last) * 100}%`, width: `${(Math.max(0, Math.min(t, r.to) - r.from) / last) * 100}%` }} /></i>
            <small>{r.to <= t ? `done after ${r.to} s` : t < r.from ? 'waits for a core' : `${t} of ${r.to} s`}</small>
          </li>
        ))}
      </ol>
      <PlayBar steps={steps} last={last} unit="Second" />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>
        {t < sum.wait ? `You are waiting for the photo. ${spent(runs, t).toFixed(1)} J used so far.` : t < sum.end ? `Your photo was ready after ${sum.wait} s. The rest goes on quietly. ${spent(runs, t).toFixed(1)} J used so far.` : `You waited ${sum.wait} s, everything was done after ${sum.end} s, and it took ${sum.joule.toFixed(1)} J.`}
      </p>
      <div className="ww-sums">
        {all.map((a) => <div key={a.p} data-here={a.p === plan || undefined}><span>{PLANS[a.p].name}</span><i><i style={{ width: `${(a.joule / most) * 100}%` }} /></i><b>{a.joule.toFixed(1)} J, you wait {a.wait} s</b></div>)}
      </div>
    </section>
  )
}
