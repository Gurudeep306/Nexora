/* An SSD hides that flash is erased in whole blocks and wears out (docs/gate/coa/BEYOND.md, 16-03). The rule is `ssd` in ../rules/storage.ts. */
import { useMemo, useRef, useState } from 'react'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { OnChip } from '../kit/OnChip.tsx'
import { BLOCKS, PAGES } from '../kit/scenes.ts'
import { useSteps } from '../kit/useSteps.ts'
import { ssd } from '../rules/storage.ts'
import '../gpu/rivals.css'
import './mem.css'

const [FULL, HOT, WRITES] = [72, 8, 160]

export default function WearLab() {
  const root = useRef<HTMLElement>(null)
  const [how, setHow] = useState<'same' | 'spread'>('same')
  const runs = useMemo(() => ({ same: ssd(BLOCKS, PAGES, FULL, HOT, WRITES, false), spread: ssd(BLOCKS, PAGES, FULL, HOT, WRITES, true) }), [])
  const run = runs[how]
  const steps = useSteps(root, run.length - 1, 110)
  const now = run[steps.at]
  const ids = (what: string) => now.pages.flatMap((b, i) => b.flatMap((s, k) => (s === what ? [`p${i}-${k}`] : [])))
  const most = Math.max(...now.erased)
  const ends = (['same', 'spread'] as const).map((k) => { const e = runs[k].at(-1)!; return { k, worst: Math.max(...e.erased), extra: e.done - e.asked } })
  return (
    <section className="lx" ref={root} aria-label="A flash chip of twelve blocks while one file is saved again and again">
      <div className="lx-asks"><Pick label="The controller takes" value={how} onPick={(v) => { setHow(v); steps.restart() }} options={[['same', 'any free block'], ['spread', 'the least worn block']]} /></div>
      <OnChip scene="flash" names={{ buffer: 'Page buffer', ...(steps.at ? {} : { b8: 'One block', 'p1-1': 'One page' }) }} pins={{ buffer: [-0.8, 0], b8: [0, 0] }} lit={ids('valid')} warm={ids('old')} marks={steps.at ? Object.fromEntries(now.erased.map((n, i) => [`b${i}`, String(n)])) : {}}
        alt="A flash chip from above: twelve blocks with eight pages each, and a page buffer below them." />
      <PlayBar steps={steps} last={run.length - 1} unit="Action" />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>{now.says}</p>
      <p className="rv-key"><span data-k="lit">in use</span><span data-k="warm">old, no longer needed</span><span data-k="dark">erased, free</span>{steps.at > 0 && <b>Number on a block: how often it was erased, {most} at most</b>}</p>
      <div className="rv mw-rv">
        {ends.map(({ k, worst, extra }) => <div key={k} data-here={k === how || undefined}><span>{k === 'same' ? 'any free: worst block' : 'least worn: worst block'}</span><i><i style={{ width: `${(worst / Math.max(...ends.map((e) => e.worst))) * 100}%` }} /></i><b>{worst} erasures{extra ? `, ${extra} moves` : ''}</b></div>)}
      </div>
    </section>
  )
}
