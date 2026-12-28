/* Groups of threads take turns on one row of lanes (docs/gate/coa/BEYOND.md, 15-03). The rule is `takeTurns` in ../rules/gpu.ts. */
import { useMemo, useRef, useState } from 'react'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { OnChip, type Token } from '../kit/OnChip.tsx'
import { LANES } from '../kit/scenes.ts'
import { useSteps } from '../kit/useSteps.ts'
import { takeTurns } from '../rules/gpu.ts'
import './rivals.css'

export const PROGRAM = [{ text: 'load x', load: true }, { text: 'x × 3' }, { text: 'x + 1' }, { text: 'load y', load: true }, { text: 'x + y' }, { text: 'store x' }]
export const WAIT = 12
const ALL = Array.from({ length: LANES }, (_, i) => `l${i}`)

export default function WarpLab() {
  const root = useRef<HTMLElement>(null)
  const [warps, setWarps] = useState(1)
  const run = useMemo(() => takeTurns(PROGRAM, warps, WAIT), [warps])
  const steps = useSteps(root, run.length, 600)
  const beat = steps.at ? run[steps.at - 1] : null
  const tokens = Array.from({ length: warps }, (_, w): Token => {
    const [next, until] = beat ? [beat.next[w], beat.until[w]] : [0, 0]
    const at = beat?.warp === w ? 'regs' : until ? 'near' : next >= PROGRAM.length ? null : 'warps'
    return { id: `w${w}`, name: String(w + 1), on: at, tone: at === 'regs' ? 'now' : at === 'near' ? 'wait' : 'done', off: [97, 30] }
  })
  const used = run.filter((b) => b.warp !== null).length
  const busy = beat?.warp != null
  const rivals = useMemo(() => [1, 2, 4, 8].map((n) => { const r = takeTurns(PROGRAM, n, WAIT); return [n, Math.round((r.filter((b) => b.warp !== null).length / r.length) * 100)] as const }), [])
  return (
    <section className="lx" ref={root} aria-label={`${warps} warps on 32 lanes`}>
      <div className="lx-asks"><Pick label="Warps that take turns" value={warps} onPick={(v) => { setWarps(v); steps.restart() }} options={[[1, '1'], [2, '2'], [4, '4'], [8, '8']]} /></div>
      <OnChip scene="lanes" names={{ warps: 'Ready', regs: 'Registers', near: 'Waiting for memory', order: 'One instruction' }} pins={{ warps: [-0.8, -0.9], regs: [-0.72, -0.9], near: [0, 1.25] }} lit={busy ? [...ALL, 'order'] : []} dark={beat && !busy ? ALL : []} tokens={tokens} alt="One group of a graphics chip from above: 32 equal lanes in four rows, one control above them, registers and a cache." />
      <PlayBar steps={steps} last={run.length} unit="Cycle" />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>
        {!beat ? `Each warp is 32 threads that run the same six instructions: ${PROGRAM.map((o) => o.text).join(', ')}. A load takes ${WAIT} cycles more.`
          : steps.at === run.length ? `${warps * LANES} threads are done after ${run.length} cycles. The lanes worked in ${used} of them.`
            : busy ? `Warp ${beat.warp! + 1}: “${PROGRAM[beat.op!].text}”, on all 32 lanes at once.` : 'Every warp waits for memory. 32 lanes stand still.'}
      </p>
      <div className="rv">
        {rivals.map(([n, share]) => <div key={n} data-here={n === warps || undefined}><span>{n === 1 ? '1 warp' : `${n} warps`}</span><i><i style={{ width: `${share}%` }} /></i><b>{share}% busy</b></div>)}
      </div>
    </section>
  )
}
