/* One job for four processors, with the way there (docs/gate/coa/BEYOND.md, 15-06). The rule is `timeOn` in ../rules/gpu.ts. */
import { useMemo, useState } from 'react'
import { Pick } from '../kit/Controls.tsx'
import { OnChip } from '../kit/OnChip.tsx'
import { DOERS, timeOn, type DoerId } from '../rules/gpu.ts'
import './rivals.css'
import './choose.css'

const NAME: Record<DoerId, string> = { cpu: 'CPU', gpu: 'GPU in the laptop chip', npu: 'NPU', card: 'Graphics card' }
const JOBS = [[1, 'one sum each'], [100, 'a hundred sums'], [10000, 'ten thousand sums']] as const
const PARTS: Partial<Record<DoerId, string[]>> = { cpu: ['core', 'core2', 'core3', 'core4'], gpu: Array.from({ length: 8 }, (_, i) => `gpu${i + 1}`), npu: ['npu'] }
export const spell = (s: number) => (s < 1e-6 ? `${+(s * 1e9).toPrecision(2)} ns` : s < 1e-3 ? `${+(s * 1e6).toPrecision(2)} µs` : s < 1 ? `${+(s * 1e3).toPrecision(2)} ms` : `${+s.toPrecision(2)} s`)
const joules = (j: number) => (j < 1e-3 ? `${+(j * 1e6).toPrecision(2)} µJ` : j < 1 ? `${+(j * 1e3).toPrecision(2)} mJ` : `${+j.toPrecision(2)} J`)
const count = (n: number) => (n >= 1e9 ? `${n / 1e9} billion` : n >= 1e6 ? `${n / 1e6} million` : n.toLocaleString('en'))

export default function ChooseLab() {
  const [power, setPower] = useState(4)
  const [sums, setSums] = useState<number>(100)
  const [goal, setGoal] = useState<'total' | 'joule'>('total')
  const n = 10 ** power
  const times = useMemo(() => (Object.keys(DOERS) as DoerId[]).map((id) => ({ id, ...timeOn(DOERS[id], n, sums) })), [n, sums])
  const best = times.reduce((a, b) => (b[goal] < a[goal] ? b : a))
  const long = Math.max(...times.map((t) => t[goal]))
  /** Waking and copying, then working: seconds, or the joules they cost. */
  const pct = (id: DoerId, v: number) => `${((goal === 'joule' ? v * DOERS[id].watt : v) / long) * 100}%`
  const says = goal === 'joule' ? {
    cpu: 'So little work that waking anybody else costs more than doing it.',
    gpu: 'It is done soon and goes back to sleep. Nothing has to travel to another chip.',
    npu: 'Not the fastest, but it does nothing except multiply and add, and that costs little. This is why a laptop has one.',
    card: 'So much work that even a hungry card pays, because it is done so soon.',
  }[best.id] : {
    cpu: 'The CPU is done before the others are awake and know what to do.',
    gpu: 'Large enough to wake the GPU, and it reads the same memory as the CPU: nothing has to be copied.',
    npu: 'Many sums for each number, all of the kind the NPU was built for.',
    card: 'So much work for each number that even the way to the card and back is worth it.',
  }[best.id]
  return (
    <section className="lx ch" aria-label="Which processor should do it?">
      <div className="lx-asks">
        <label className="ch-size"><span>How many numbers: <b>{count(n)}</b></span><input type="range" min={3} max={9} step={1} value={power} aria-valuetext={count(n)} onChange={(e) => setPower(Number(e.target.value))} /></label>
        <Pick label="Work for each number" value={sums} onPick={setSums} options={JOBS} />
        <Pick label="What counts" value={goal} onPick={setGoal} options={[['total', 'time'], ['joule', 'energy']]} />
      </div>
      <div className="ch-two">
        <div data-on={best.id !== 'card' || undefined}>
          <OnChip scene="whole" names={{ core2: 'CPU', gpu4: 'GPU', npu: 'NPU' }} lit={PARTS[best.id] ?? []} alt="The chip of a laptop from above, with CPU cores, GPU cores and the grid of the NPU." />
          <p>One chip, one memory for all</p>
        </div>
        <div data-on={best.id === 'card' || undefined}>
          <div className="lx-chip"><img src="/coa/gpu/card.webp" width={1440} height={1080} alt="A graphics card without its cooler: a large chip with eight memory chips round it." /></div>
          <p>A card with a memory of its own</p>
        </div>
      </div>
      <p className="lx-says" aria-live="polite"><b>{NAME[best.id]}: {spell(best.total)}, {joules(best.joule)}.</b> {says}</p>
      <div className="rv">
        {times.map((t) => <div key={t.id} data-here={t.id === best.id || undefined}><span>{NAME[t.id]}</span><i><i data-copy="" style={{ width: pct(t.id, t.start + t.copy) }} /><i style={{ width: pct(t.id, t.work) }} /></i><b>{goal === 'joule' ? joules(t.joule) : spell(t.total)}</b></div>)}
      </div>
      <p className="rv-key"><span data-k="warm">waking and copying</span><span data-k="lit">working</span></p>
    </section>
  )
}
