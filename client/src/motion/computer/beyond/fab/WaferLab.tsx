/* The same faults on a wafer of large and of small chips (docs/gate/coa/BEYOND.md, 17-03). The rules are in ../rules/fab.ts. */
import { useMemo, useRef, useState } from 'react'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { dies, faults, good, hit } from '../rules/fab.ts'
import '../gpu/rivals.css'
import './fab.css'

/** Sides in mm, and how many of them make one processor of about 800 mm². */
const SIZES = [
  { id: '800', w: 25, h: 32, need: 1 },
  { id: '400', w: 20, h: 20, need: 2 },
  { id: '200', w: 14, h: 14, need: 4 },
  { id: '100', w: 10, h: 10, need: 8 },
] as const

export default function WaferLab() {
  const root = useRef<HTMLElement>(null)
  const [dense, setDense] = useState(0.1)
  const [seed, setSeed] = useState(3)
  const steps = useSteps(root, SIZES.length - 1, 4200)
  const all = useMemo(() => {
    const at = faults(dense, seed)
    return { at, ways: SIZES.map((s) => { const list = dies(s.w, s.h).map((d) => ({ ...d, bad: hit(d, at) })); const works = list.filter((d) => !d.bad).length; return { ...s, list, works, made: Math.floor(works / s.need) } }) }
  }, [dense, seed])
  const now = all.ways[steps.at]
  const most = Math.max(...all.ways.map((w) => w.made), 1)
  const area = now.w * now.h
  return (
    <section className="lx fb" ref={root} aria-label="Large and small chips on a wafer">
      <div className="lx-asks">
        <Pick label="One chip is" value={steps.at} onPick={(v) => steps.go(v)} options={SIZES.map((s, i) => [i, `${s.w} × ${s.h} mm`] as const)} />
        <label className="fb-slide"><span>Faults per cm²: <b>{dense.toFixed(2)}</b></span><input type="range" min={0.02} max={0.5} step={0.02} value={dense} onChange={(e) => { steps.own(); setDense(Number(e.target.value)) }} /></label>
        <button type="button" className="lx-btn fb-low" onClick={() => { steps.own(); setSeed((s) => s + 1) }}>Another wafer</button>
      </div>
      <div className="fb-stage fb-disc" data-zoom-skip>
        <img src={`/coa/fab/wafer-${now.id}.webp`} width={1200} height={1200} alt={`A wafer of 300 mm with chips of ${now.w} by ${now.h} mm. ${now.works} of ${now.list.length} have no fault.`} />
        <svg viewBox="-155 -155 310 310" aria-hidden="true">
          {now.list.filter((d) => d.bad).map((d) => <rect key={`${d.x} ${d.y}`} x={d.x + 0.5} y={d.y + 0.5} width={d.w - 1} height={d.h - 1} className="fb-bad" />)}
          {all.at.map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r={1.5} className="fb-dot" />)}
        </svg>
      </div>
      <PlayBar steps={steps} last={SIZES.length - 1} unit="Size" first={1} />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}><b>{now.works} of {now.list.length} chips work: {Math.round((100 * now.works) / now.list.length)}%.</b> The rule e<sup>−A·D</sup> says {Math.round(100 * good(area, dense))}% for {area} mm² on average. The {all.at.length} faults (white points) are the same for every size. Only what they spoil is smaller.</p>
      <div className="rv">
        {all.ways.map((w, i) => <div key={w.id} data-here={i === steps.at || undefined}><span>{w.need === 1 ? '1 large chip' : `${w.need} of ${w.w * w.h} mm²`}</span><i><i style={{ width: `${(100 * w.made) / most}%` }} /></i><b>{w.made} processors</b></div>)}
      </div>
      <div className="fb-note">Processors of about 800 mm² of silicon that one wafer gives. A little is lost on the way: chips must also talk to each other, and that costs area too.</div>
    </section>
  )
}
