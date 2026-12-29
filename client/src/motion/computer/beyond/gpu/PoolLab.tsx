/* Places that can do one kind of work, or any (docs/gate/coa/BEYOND.md, 15-02). The rule is `share` in ../rules/gpu.ts. */
import { useMemo, useRef, useState } from 'react'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { OnChip } from '../kit/OnChip.tsx'
import { GROUPS } from '../kit/scenes.ts'
import { useSteps } from '../kit/useSteps.ts'
import { share, type Frame } from '../rules/gpu.ts'
import './rivals.css'

export const FRAMES: Record<string, Frame & { name: string; says: string }> = {
  usual: { corner: 28, pixel: 84, name: 'a usual scene', says: 'One corner job for three pixel jobs. The fixed chip was built for exactly this.' },
  leaves: { corner: 72, pixel: 40, name: 'a tree with leaves', says: 'Thousands of tiny triangles: many corners, few pixels each.' },
  wall: { corner: 4, pixel: 108, name: 'a wall close by', says: 'Two large triangles fill the screen: hardly any corners, very many pixels.' },
}
/** Four places for corners and twelve for pixels: one to three, as the fixed chips had it. */
export const SPLIT = 4

export default function PoolLab() {
  const root = useRef<HTMLElement>(null)
  const [scene, setScene] = useState('leaves')
  const [kind, setKind] = useState<'fixed' | 'same'>('fixed')
  const frame = FRAMES[scene]
  const runs = useMemo(() => ({ fixed: share(frame, GROUPS, SPLIT), same: share(frame, GROUPS) }), [frame])
  const run = runs[kind]
  const steps = useSteps(root, run.length, 650)
  const now = steps.at ? run[steps.at - 1] : Array(GROUPS).fill(null)
  const ids = (w: string) => now.flatMap((v, i) => (v === w ? [`g${i}`] : []))
  const [c, p, idle] = [ids('corner'), ids('pixel'), steps.at ? now.flatMap((v, i) => (v ? [] : [`g${i}`])) : []]
  const full = (k: 'fixed' | 'same') => (frame.corner + frame.pixel) / (runs[k].length * GROUPS)
  const names: Record<string, string> = kind === 'fixed' ? { g0: 'Corners', g1: 'Corners', g2: 'Corners', g3: 'Corners', g4: 'Pixels', g6: 'Pixels', g13: 'Pixels', g15: 'Pixels' } : { g0: 'Any work', g3: 'Any work', g12: 'Any work', g15: 'Any work' }
  const long = Math.max(runs.fixed.length, runs.same.length)
  return (
    <section className="lx" ref={root} aria-label={`A graphics chip with ${kind === 'fixed' ? 'two kinds of places' : 'sixteen equal places'} draws ${frame.name}`}>
      <div className="lx-asks">
        <Pick label="The picture" value={scene} onPick={(v) => { setScene(v); steps.restart() }} options={Object.entries(FRAMES).map(([k, f]) => [k, f.name] as const)} />
        <Pick label="The chip" value={kind} onPick={(v) => { setKind(v); steps.restart() }} options={[['fixed', 'two kinds of places'], ['same', 'one kind for all']]} />
      </div>
      <OnChip scene="gpu" names={names} lit={p} warm={c} dark={idle} alt="A graphics chip from above: sixteen equal groups of small calculating units, a shared cache in the middle." />
      <PlayBar steps={steps} last={run.length} unit="Step" />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>{steps.at === 0 ? frame.says : steps.at === run.length ? `The picture is done after ${run.length} steps. On average ${Math.round(full(kind) * GROUPS)} of 16 places had work.` : `${c.length} on corners, ${p.length} on pixels, ${idle.length} without work.`}</p>
      <p className="rv-key"><span data-k="warm">corner work</span><span data-k="lit">pixel work</span><span data-k="dark">no work</span></p>
      <div className="rv">
        {(['fixed', 'same'] as const).map((k) => <div key={k} data-here={k === kind || undefined}><span>{k === 'fixed' ? 'Two kinds of places' : 'One kind for all'}</span><i><i style={{ width: `${(runs[k].length / long) * 100}%` }} /></i><b>{runs[k].length} steps</b></div>)}
      </div>
    </section>
  )
}
