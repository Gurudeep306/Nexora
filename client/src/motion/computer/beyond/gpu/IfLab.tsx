/* An `if` on 32 lanes with one voice (docs/gate/coa/BEYOND.md, 15-04). The rule is `lockstep` in ../rules/gpu.ts. */
import { useMemo, useRef, useState } from 'react'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { OnChip } from '../kit/OnChip.tsx'
import { LANES } from '../kit/scenes.ts'
import { useSteps } from '../kit/useSteps.ts'
import { lockstep, type Lane, type Stmt } from '../rules/gpu.ts'
import './rivals.css'

const set = (text: string): Stmt => ({ text, run: () => {} })
/** Bright pixels get one treatment, dark ones another; four instructions each. */
export const TREAT: Stmt[] = [set('load v'), { text: 'is v bright?', when: (l) => l.v > 127, then: ['dim 1', 'dim 2', 'dim 3', 'dim 4'].map(set), other: ['lift 1', 'lift 2', 'lift 3', 'lift 4'].map(set) }, set('store v')]
const [BRIGHT, DARK] = [220, 40]
export const PATTERNS = { same: 'all alike', half: 'left and right half', every: 'every other one', one: 'only one differs' } as const
export type Pattern = keyof typeof PATTERNS
export const valuesOf = (p: Pattern): number[] => Array.from({ length: LANES }, (_, i) => ({ same: true, half: i % 8 < 4, every: (i + Math.floor(i / 8)) % 2 === 0, one: i === 13 })[p] ? BRIGHT : DARK)

export default function IfLab() {
  const root = useRef<HTMLElement>(null)
  const [pattern, setPattern] = useState<Pattern | null>('every')
  const [values, setValues] = useState(() => valuesOf('every'))
  const { beats, busy } = useMemo(() => lockstep(TREAT, values.map((v): Lane => ({ v }))), [values])
  const steps = useSteps(root, beats.length, 900)
  const beat = steps.at ? beats[steps.at - 1] : null
  const lanes = values.map((_, i) => `l${i}`)
  const on = beat ? lanes.filter((_, i) => beat.mask[i]) : []
  const off = beat ? lanes.filter((_, i) => !beat.mask[i]) : []
  const flip = (id: string) => {
    if (!/^l\d+$/.test(id)) return
    const k = Number(id.slice(1))
    setPattern(null)
    setValues((v) => v.map((x, i) => (i === k ? (x > 127 ? DARK : BRIGHT) : x)))
    steps.go(0)
  }
  const bright = values.filter((v) => v > 127).length
  return (
    <section className="lx" ref={root} aria-label="An if on 32 lanes">
      <div className="lx-asks"><Pick label="The 32 pixels" value={pattern ?? ''} onPick={(v) => { setPattern(v as Pattern); setValues(valuesOf(v as Pattern)); steps.restart() }} options={Object.entries(PATTERNS)} /></div>
      <OnChip scene="lanes" names={{ order: beat ? beat.text : 'One instruction' }} lit={on} dark={off} marks={Object.fromEntries(values.map((v, i) => [`l${i}`, String(v)]))} onTap={flip} alt={`32 lanes: ${bright} hold a bright pixel, ${LANES - bright} a dark one.`} />
      <PlayBar steps={steps} last={beats.length} unit="Instruction" />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>
        {!beat ? 'Each lane holds one pixel: 220 is bright, 40 is dark. Bright ones are dimmed, dark ones are lifted. Tap a lane to change it.'
          : steps.at === beats.length ? `${beats.length} instructions for all. The lanes did useful work ${Math.round(busy * 100)}% of the time.`
            : off.length ? `“${beat.text}”: ${on.length} lanes work, ${off.length} hold still. They hear the instruction too, but it is not for them.` : `“${beat.text}”: all 32 lanes work.`}
      </p>
      <div className="rv">
        {(Object.keys(PATTERNS) as Pattern[]).map((p) => { const r = lockstep(TREAT, valuesOf(p).map((v): Lane => ({ v }))); return <div key={p} data-here={p === pattern || undefined}><span>{PATTERNS[p]}</span><i><i style={{ width: `${r.beats.length * 10}%` }} /></i><b>{r.beats.length} instructions</b></div> })}
      </div>
    </section>
  )
}
