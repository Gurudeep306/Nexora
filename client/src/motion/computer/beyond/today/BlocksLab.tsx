/* An app wakes only the blocks of the chip that it needs (docs/gate/coa/BEYOND.md, 18-02). The rule is APPS in ../rules/today.ts. */
import { useRef, useState } from 'react'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { OnChip } from '../kit/OnChip.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { APPS, BLOCKS, CORES, SPECIAL, worker, type AppId, type Special } from '../rules/today.ts'
import '../gpu/rivals.css'

export default function BlocksLab() {
  const root = useRef<HTMLElement>(null)
  const [app, setApp] = useState<AppId>('film')
  const [off, setOff] = useState<ReadonlySet<Special>>(new Set())
  const { hops } = APPS[app]
  const steps = useSteps(root, hops.length, 2600)
  const hop = steps.at ? hops[steps.at - 1] : null
  const now = hop && worker(hop, off)
  const changed = hop && hop.by && off.has(hop.by)
  const awake = new Set(hops.flatMap((h) => worker(h, off).at))
  const toggle = (s: Special) => { const next = new Set(off); if (!next.delete(s)) next.add(s); setOff(next); if (!steps.at) steps.go(1); steps.own() }
  const tap = (id: string) => { const s: Special | null = id === 'media' || id === 'npu' ? id : id.startsWith('gpu') ? 'gpu' : null; if (s) toggle(s) }
  const gone = [...off].flatMap((s) => (s === 'gpu' ? BLOCKS.filter((b) => b.startsWith('gpu')) : [s]))
  return (
    <section className="lx" ref={root} aria-label="Which blocks of a chip an app wakes">
      <div className="lx-asks"><Pick label="You" value={app} onPick={(v) => { setApp(v); steps.restart() }} options={(Object.keys(APPS) as AppId[]).map((k) => [k, APPS[k].name] as const)} /></div>
      <OnChip scene="whole" onTap={tap} lit={now?.cores ? [] : now?.at} warm={now?.cores ? now.at : []} dark={gone}
        names={{ core: 'Large cores', small: 'Small cores', npu: 'Neural engine', slc: 'Cache for all', gpu: 'GPU', media: 'Video, display', io: 'Input', ram: 'Memory control' }}
        pins={{ core: [0.9, 0.9], small: [1.6, 0.85], npu: [0, 0.5], slc: [0, 0.1], gpu: [1, 1], io: [0.5, 1.6], ram: [0, -0.9], media: [-0.3, -0.3] }}
        alt="The floor of a chip from above: four large and four small cores on the left, a cache in the middle, eight GPU cores on the right, a neural engine, a video block and the inputs below." />
      <PlayBar steps={steps} last={hops.length} unit="Step" />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>
        {!hop ? <>Choose what you do. Then switch a block off and see who must do its work.</>
          : changed ? <><b>{SPECIAL[hop.by!]} missing.</b> {now!.cores ? 'Now all eight cores do this in software. It works, but they must run at full speed for it, and your battery feels it.' : 'The GPU can do this too. It needs more energy, because it is built for many things and not only for this one.'}</>
            : <><b>{hop.name}.</b> {hop.says}</>}
      </p>
      <div className="lx-asks">
        <div className="lx-pick" role="group" aria-label="Without"><span aria-hidden="true">Without</span><div>{(Object.keys(SPECIAL) as Special[]).map((s) => <button key={s} type="button" aria-pressed={off.has(s)} onClick={() => toggle(s)}>{SPECIAL[s]}</button>)}</div></div>
      </div>
      <div className="rv">
        <div data-here=""><span>Cores that must wake</span><i><i style={{ width: `${(CORES.filter((c) => awake.has(c)).length / CORES.length) * 100}%` }} /></i><b>{CORES.filter((c) => awake.has(c)).length} of {CORES.length}</b></div>
      </div>
    </section>
  )
}
