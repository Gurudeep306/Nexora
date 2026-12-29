/*
  Two processors, each with its own memory, and four pieces of data that can lie in either (docs/gate/coa/BEYOND.md, 14-07).
  The reader moves the pieces; the times come from ../rules/together.ts.
*/
import { useMemo, useRef, useState } from 'react'
import { OnChip, type Token } from '../kit/OnChip.tsx'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { FAR, NEAR, PIECES, ready, trips, type Homes } from '../rules/together.ts'
import '../gpu/rivals.css'
import './whose-memory.css'

const TICK = 20
const WAYS: Record<string, Homes> = { one: [0, 0, 0, 0], own: [0, 0, 1, 1] }
const BEST = ready(WAYS.own)

export default function WhoseMemory() {
  const root = useRef<HTMLElement>(null)
  const [homes, setHomes] = useState<Homes>(WAYS.one)
  const runs = useMemo(() => trips(homes), [homes])
  const end = ready(homes)
  const steps = useSteps(root, end / TICK, 320)
  const t = steps.at * TICK
  const now = runs.filter((r) => t > r.from && t < r.to)
  const place = (h: Homes) => { setHomes(h); steps.restart() }
  const where = (r: (typeof runs)[number]) => {
    if (t <= r.from) return `mem${r.home + 1}`
    if (t >= r.to) return `cpu${r.cpu + 1}`
    // A far piece spends the time between a quarter and the end of its way on the wires between the processors.
    return r.far && t - r.from >= FAR / 4 ? 'link' : `mem${r.home + 1}`
  }
  const tokens = runs.map((r): Token => ({ id: PIECES[r.piece], name: PIECES[r.piece], on: where(r), tone: t >= r.to ? 'done' : now.includes(r) ? 'now' : 'wait' }))
  const way = Object.keys(WAYS).find((k) => WAYS[k].join() === homes.join()) ?? ''
  const far = runs.filter((r) => r.far).length
  return (
    <section className="lx wm" ref={root} aria-label="Two processors with a memory each">
      <div className="lx-asks"><Pick label="Who filled the memory" value={way} onPick={(k) => place(WAYS[k])} options={[['one', 'one thread, all of it'], ['own', 'each thread its own part']]} /></div>
      <OnChip scene="sockets" names={{ cpu1: 'Processor 1', cpu2: 'Processor 2', mem1: 'Memory 1', mem2: 'Memory 2' }} pins={{ cpu1: [0, 1.25], cpu2: [0, 1.25], mem1: [0, 1.12], mem2: [-0.25, 1.35] }} lit={now.flatMap((r) => [`mem${r.home + 1}`, `cpu${r.cpu + 1}`])} warm={now.some((r) => r.far) ? ['link'] : []} tokens={tokens} alt="A server board with two processors side by side. Each has its own row of memory modules on its outer side." />
      <PlayBar steps={steps} last={end / TICK} unit="Step" />
      <div className="wm-move">{PIECES.map((p, i) => <button key={p} type="button" className="lx-btn" onClick={() => place(homes.map((h, k) => (k === i ? 1 - h : h)))} aria-label={`${p} in memory ${homes[i] + 1}, move it to memory ${2 - homes[i]}`}><b>{p}</b> in memory {homes[i] + 1}</button>)}</div>
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>
        {t === 0 ? <>Processor 1 needs A and B, processor 2 needs C and D. {far ? `${far === 1 ? 'One piece lies' : `${far} pieces lie`} at the wrong processor.` : 'Every piece lies where it is needed.'}</>
          : t < end ? <>{now.map((r) => `${PIECES[r.piece]} ${r.far ? `goes the long way, ${FAR} ns` : `comes from next door, ${NEAR} ns`}`).join('. ')}.{new Set(runs.map((r) => r.home)).size === 1 ? ' The other memory has nothing to do.' : ''}</>
            : <><b>All is there after {end} ns.</b> {end === BEST ? 'Both memories worked at the same time, and nothing went the long way.' : `The best places need only ${BEST} ns. Move the pieces with the buttons.`}</>}
      </p>
      <div className="rv">
        {[['One thread filled it', ready(WAYS.one), 'one'], ['Each its own part', BEST, 'own'], ...(way ? [] : [['Your places', end, '']])].map(([name, ns, k]) => <div key={k} data-here={k === way || undefined}><span>{name}</span><i><i style={{ width: `${(Number(ns) / ready(WAYS.one)) * 100}%` }} /></i><b>{ns} ns</b></div>)}
      </div>
    </section>
  )
}
