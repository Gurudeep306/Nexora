/* The energy of one addition beside that of fetching its number: one lamp for each 0.1 pJ (docs/gate/coa/BEYOND.md, 16-02). */
import { useEffect, useRef } from 'react'
import { usePrefersReduced } from '../../../MotionStage.tsx'
import { PlayBar } from '../kit/Controls.tsx'
import { useSteps } from '../kit/useSteps.ts'
import { COST } from '../rules/storage.ts'
import './mem.css'

const [COLS, S] = [128, 9]
const lamps = (pj: number) => Math.round(pj / COST.add)
const STAGES = [
  { n: 1, name: 'Add two numbers', says: `${COST.add} pJ. One lamp, at the upper left.` },
  { n: lamps(COST.near), name: 'Fetch one from the cache', says: `${COST.near} pJ, ${lamps(COST.near)} lamps. The small memory lies less than a millimetre away.` },
  { n: lamps(COST.far), name: 'Fetch one from the main memory', says: `${COST.far} pJ, ${lamps(COST.far).toLocaleString('en')} lamps. A whole row is opened, and the bits travel over centimetres of wire.` },
]
const ROWS = Math.ceil(lamps(COST.far) / COLS)

export default function OneReadLab() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const shown = useRef(0)
  const reduced = usePrefersReduced()
  const steps = useSteps(root, STAGES.length - 1, 3200)
  const stage = STAGES[steps.at]
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    // One lamp, lit and dark, drawn once.
    const lamp = (on: boolean) => {
      const c = document.createElement('canvas')
      c.width = c.height = S * 2
      const g = c.getContext('2d')!
      g.fillStyle = '#0b0c0f'
      g.fillRect(0, 0, S * 2, S * 2)
      const r = g.createRadialGradient(S * 0.9, S * 0.8, 0, S, S, S * 0.85)
      for (const [at, color] of on ? [[0, '#fffbe8'], [0.4, '#ffd27a'], [0.75, '#e08a1e'], [1, 'rgba(120,60,0,0)']] as const : [[0, '#3a3d45'], [0.7, '#1f2126'], [1, 'rgba(0,0,0,0)']] as const) r.addColorStop(at, color)
      g.fillStyle = r
      g.fillRect(0, 0, S * 2, S * 2)
      return c
    }
    const [lit, dark] = [lamp(true), lamp(false)]
    const paint = (n: number) => { for (let i = 0; i < COLS * ROWS; i++) ctx.drawImage(i < n ? lit : dark, (i % COLS) * S * 2, Math.floor(i / COLS) * S * 2) }
    const from = shown.current
    if (reduced) { shown.current = stage.n; paint(stage.n); return }
    const begun = performance.now()
    const long = Math.abs(stage.n - from) > 1000 ? 1600 : 400
    let id = requestAnimationFrame(function go(t) {
      const f = Math.min(1, Math.max(0, (t - begun) / long))
      shown.current = Math.round(from + (stage.n - from) * f)
      paint(shown.current)
      if (f < 1) id = requestAnimationFrame(go)
    })
    return () => cancelAnimationFrame(id)
  }, [stage, reduced])
  return (
    <section className="lx" ref={root} aria-label="Energy to add a number and to fetch it">
      <canvas ref={canvas} className="mw-wall" width={COLS * S * 2} height={ROWS * S * 2} role="img" aria-label={`A wall of ${lamps(COST.far)} small lamps. ${stage.n} of them shine.`} />
      <div className="mw-tabs" role="group" aria-label="What is done">{STAGES.map((s, i) => <button key={s.name} type="button" aria-pressed={i === steps.at} onClick={() => steps.go(i)}>{s.name}</button>)}</div>
      <PlayBar steps={steps} last={STAGES.length - 1} first={1} unit="Stage" />
      <p className="lx-says" aria-live={steps.playing ? 'off' : 'polite'}><b>{stage.name}:</b> {stage.says}</p>
    </section>
  )
}
