/* A cup, from corners to light (docs/gate/coa/BEYOND.md, 15-01): the reader's own graphics processor draws it. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { usePrefersReduced } from '../../../MotionStage.tsx'
import { Pick, PlayBar } from '../kit/Controls.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { measure, model } from './cup.ts'
import { cupPicture, type CupPicture, type Look } from './cupPicture.ts'
import './cup.css'

const STAGES: { look: Look; name: string; says: (n: { corners: number; triangles: number; pixels: number; wanted: number }) => string }[] = [
  { look: 'corners', name: 'Corners', says: (n) => `The model is a list of ${n.corners.toLocaleString('en')} corners. Each is turned and moved to its place on the screen: the same sum for every corner.` },
  { look: 'lines', name: 'Triangles', says: (n) => `Three corners make a triangle, ${n.triangles.toLocaleString('en')} in all. A triangle is always flat, so nothing can go wrong with it.` },
  { look: 'pixels', name: 'Pixels', says: (n) => `Each triangle asks which pixels it covers: ${n.wanted.toLocaleString('en')} answers. But whoever is drawn last lies on top, so the back shines through the front.` },
  { look: 'nearest', name: 'The nearest', says: (n) => `Each pixel remembers how far away its colour is, and only something nearer may replace it. ${n.pixels.toLocaleString('en')} pixels are left, and the cup is solid.` },
  { look: 'light', name: 'Light', says: () => 'Each pixel now asks: where is the lamp, does something stand in between, what is mirrored in me? No pixel needs the answer of another.' },
]
const START = -0.62

export default function CupLab() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const picture = useRef<CupPicture | null>(null)
  const [none, setNone] = useState(false)
  const [round, setRound] = useState(24)
  const [across, setAcross] = useState(0)
  const [angle, setAngle] = useState(START)
  const [wide, setWide] = useState(0)
  const reduced = usePrefersReduced()
  const steps = useSteps(root, STAGES.length - 1, 2800)
  const stage = STAGES[steps.at]
  const drag = useRef<{ x: number; from: number } | null>(null)

  useEffect(() => {
    const el = canvas.current!
    try { picture.current = cupPicture(el) } catch { picture.current = null }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- known only once the canvas is there
    if (!picture.current) setNone(true)
    const see = new ResizeObserver(([e]) => setWide(Math.round(e.contentRect.width * Math.min(2, devicePixelRatio))))
    see.observe(el)
    return () => { see.disconnect(); picture.current = null }
  }, [])
  // "As your screen" follows the size on the page; the coarse ones show the pixels.
  const width = across || Math.min(1600, Math.max(320, wide))
  useEffect(() => { if (wide) picture.current?.draw(width, Math.round(width * 0.75), angle, stage.look, round) }, [width, wide, angle, stage.look, round])
  // It turns by itself a little while it plays.
  useEffect(() => {
    if (!steps.playing || reduced) return
    let id = 0
    let last = performance.now()
    const go = (now: number) => { setAngle((a) => a + Math.max(0, Math.min(50, now - last)) * 0.00022); last = now; id = requestAnimationFrame(go) }
    id = requestAnimationFrame(go)
    return () => cancelAnimationFrame(id)
  }, [steps.playing, reduced])
  const counts = useMemo(() => { const m = model(round); return { corners: m.at.length, triangles: m.tri.length, ...measure(m, across || 960, Math.round((across || 960) * 0.75), START) } }, [round, across])

  return (
    <section className="lx cup" ref={root} aria-label="A cup drawn in five stages">
      <div className="lx-asks">
        <Pick label="Model" value={round} onPick={(v) => { steps.own(); setRound(v) }} options={[[8, 'rough'], [24, 'fine'], [96, 'very fine']]} />
        <Pick label="Pixels in one row" value={across} onPick={(v) => { steps.own(); setAcross(v) }} options={[[48, '48'], [160, '160'], [0, 'as your screen']]} />
      </div>
      <div className="cup-stage" data-zoom-skip data-coarse={across > 0 || undefined}>
        {none ? <img src="/coa/gpu/cup.webp" width={1440} height={1080} alt="A blue cup with coffee on a white saucer on a wooden table." />
          : <canvas ref={canvas} role="img" aria-label="A blue cup with coffee on a white saucer. Drag to turn it."
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, from: angle }; steps.own() }}
              onPointerMove={(e) => drag.current && setAngle(drag.current.from + (e.clientX - drag.current.x) * 0.008)}
              onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }} />}
      </div>
      <div className="cup-tabs" role="group" aria-label="Stage">
        {STAGES.map((s, i) => <button key={s.look} type="button" aria-pressed={i === steps.at} onClick={() => steps.go(i)}><b>{i + 1}</b>{s.name}</button>)}
      </div>
      <PlayBar steps={steps} last={STAGES.length - 1} unit="Stage" first={1} />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}>{none ? 'This device does not show the stages. Here is the finished picture. ' : ''}{stage.says(counts)}</p>
      <label className="cup-turn">Turn<input type="range" min={-3.14} max={3.14} step={0.02} value={((angle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI} onChange={(e) => { steps.own(); setAngle(Number(e.target.value)) }} /></label>
    </section>
  )
}
