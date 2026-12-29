/* Flat, fin and sheets (docs/gate/coa/BEYOND.md, 17-01): close the gate, shorten it, cut it open, turn it. The live picture is
   ../../live/works/Gate.ts. */
import { useEffect, useRef, useState } from 'react'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { leak, SHAPES, swing, type Shape } from '../rules/fab.ts'
import { Gate } from '../../live/works/Gate.ts'
import { LiveWorks, type Word } from '../../live/works/LiveWorks.tsx'
import './fab.css'

interface Set { shape: Shape; length: number; closed: boolean; cut: boolean }
const STORY: (Set & { says: string })[] = [
  { shape: 'flat', length: 28, closed: false, cut: false, says: 'A flat transistor. The gate (grey) is under voltage, so electrons run below it from the source in front to the drain behind.' },
  { shape: 'flat', length: 28, closed: true, cut: false, says: 'The voltage is gone, and the way is shut. The gate is long, so the drain is too far away to disturb.' },
  { shape: 'flat', length: 12, closed: true, cut: true, says: 'Now the gate is short, and we have cut through its middle. Red: silicon that lies far from the gate. The drain pulls electrons through down there, though the gate says no.' },
  { shape: 'fin', length: 12, closed: true, cut: true, says: 'Stand the channel up as a fin, and the gate reaches over it from three sides. No place is far from it any more.' },
  { shape: 'sheets', length: 12, closed: true, cut: true, says: 'Cut the fin into sheets that lie, and the gate goes all the way round each one. Nothing is left that it cannot reach.' },
  { shape: 'sheets', length: 12, closed: false, cut: false, says: 'Open again: three sheets above each other carry the current, on the ground of one.' },
]
const one = (v: number) => { const n = 1 / v; const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return (Math.round(n / p) * p).toLocaleString('en') }
const WORDS: Word[] = ['gate', 'insulator', 'channel', 'source', 'drain'].map((key) => ({ key, text: key }))
const BEHIND: Word[] = [...WORDS.slice(0, 4), { key: 'drain', text: 'drain, behind the gate' }]

export default function GateLab() {
  const root = useRef<HTMLElement>(null)
  const [works, setWorks] = useState<Gate | null>(null)
  const [mine, setMine] = useState<Set | null>(null)
  const steps = useSteps(root, STORY.length - 1, 5200)
  const now = mine ?? STORY[steps.at]
  const change = (to: Partial<Set>) => { steps.own(); if (steps.playing) steps.toggle(); setMine({ ...now, ...to }) }
  const share = leak(now.shape, now.length)
  /** 0 when almost nothing leaks, 1 when one electron in thirty does. */
  const reach = Math.min(1, Math.max(0, (Math.log10(share) + 5.2) / 3.7))
  const { shape, length, closed, cut } = now
  useEffect(() => { works?.show({ shape, length, closed, cut, reach }) }, [works, shape, length, closed, cut, reach])

  const verdict = closed
    ? `Closed, 1 electron in ${one(share)} still gets through. ${share > 1e-3 ? 'With billions of transistors that is a stove that is never off.' : share > 3e-5 ? 'It works, but it wastes power all day.' : 'That is as good as shut.'}`
    : `Open. The gate holds the channel from ${SHAPES[shape].sides === 1 ? 'one side' : `${SHAPES[shape].sides} sides`}. Close it to see what that is worth.`
  return (
    <section className="lx fb" ref={root} aria-label="Three shapes of a transistor">
      <div className="lx-asks">
        <Pick label="Shape" value={shape} onPick={(v) => change({ shape: v })} options={(Object.keys(SHAPES) as Shape[]).map((k) => [k, SHAPES[k].name] as const)} />
        <Pick label="Gate" value={closed ? 'closed' : 'open'} onPick={(v) => change({ closed: v === 'closed' })} options={[['open', 'open'], ['closed', 'closed']]} />
        <Pick label="View" value={cut ? 'cut' : 'whole'} onPick={(v) => change({ cut: v === 'cut' })} options={[['whole', 'whole'], ['cut', 'cut open']]} />
        <label className="fb-slide"><span>Length of the gate: <b>{length} nm</b></span><input type="range" min={10} max={30} step={1} value={length} onChange={(e) => change({ length: Number(e.target.value) })} /></label>
      </div>
      <LiveWorks<Gate>
        alt={`A transistor, shape: ${SHAPES[shape].name}. The gate is ${closed ? 'closed' : 'open'}${cut ? ', and the front half is cut away' : ''}.`} at={[0, 0.4, 0]} eye={[-5.3, 6.6, 10.4]} words={shape === 'flat' ? BEHIND : WORDS}
        make={(world, _, small) => new Gate(world, small, { shape, length, closed, cut, reach })} onReady={setWorks}
        flat={<div className="fb-stage" data-zoom-skip><img src="/coa/fab/shapes.webp" width={1600} height={760} alt="Three transistors cut open: a flat one with the gate on top, two fins with the gate on three sides, three sheets with the gate all round." /></div>}
      />
      <PlayBar steps={{ ...steps, go: (to) => { setMine(null); steps.go(to) }, toggle: () => { setMine(null); steps.toggle() } }} last={STORY.length - 1} unit="Step" first={1} />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>{mine ? verdict : STORY[steps.at].says}</p>
      <table className="fb-table">
        <caption>Gate closed, {length} nm long: what still flows (a simple model)</caption>
        <thead><tr><th scope="col">Shape</th><th scope="col">Gets through</th><th scope="col">Ten times less costs</th></tr></thead>
        <tbody>{(Object.keys(SHAPES) as Shape[]).map((k) => <tr key={k} data-here={k === shape || undefined}><th scope="row">{SHAPES[k].name}</th><td>1 in {one(leak(k, length))}</td><td>{Math.round(swing(k, length))} mV</td></tr>)}</tbody>
      </table>
    </section>
  )
}
