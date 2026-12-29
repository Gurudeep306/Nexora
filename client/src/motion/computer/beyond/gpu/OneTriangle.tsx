/* One triangle on a screen under a magnifying glass (docs/gate/coa/BEYOND.md, 15-01). The rule is `cover` in ../rules/gpu.ts. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { usePrefersReduced } from '../../../MotionStage.tsx'
import { cover, type Point } from '../rules/gpu.ts'
import '../kit/kit.css'
import './triangle.css'

const [W, H] = [30, 20]
const NAMES = ['red', 'green', 'blue'] as const
const START: [Point, Point, Point] = [[4.2, 16.6], [13.4, 2.4], [26.3, 13.2]]
/** Pixels of the drawing for one pixel of the screen that it shows. */
const S = 36

/** One pixel of a screen is three strips of light, red, green and blue. */
function paint(ctx: CanvasRenderingContext2D, light: Float32Array) {
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = '#060709'
  ctx.fillRect(0, 0, W * S, H * S)
  const strip = (x: number, y: number, k: number, grow: number) => { ctx.beginPath(); ctx.roundRect(x * S + 3 + k * (S / 3 - 0.6) - grow, y * S + 3.5 - grow, S / 3 - 4.4 + 2 * grow, S - 7 + 2 * grow, 3 + grow); ctx.fill() }
  const tone = (k: number, v: number) => { const a = Math.round(255 * Math.min(1, v)); const b = Math.round(Math.max(0, v - 0.55) * 210); return `rgb(${k === 0 ? a : b} ${k === 1 ? a : b * 0.9} ${k === 2 ? a : b})` }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) {
    const v = light[3 * (y * W + x) + k]
    ctx.fillStyle = v > 0.02 ? tone(k, 0.12 + 0.88 * v) : ['#170b0c', '#0a130c', '#0b0d1a'][k]
    strip(x, y, k, 0)
  }
  // The glow round each strip.
  ctx.globalCompositeOperation = 'lighter'
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) {
    const v = light[3 * (y * W + x) + k]
    if (v < 0.05) continue
    ctx.fillStyle = `rgb(${k === 0 ? 255 : 30} ${k === 1 ? 255 : 30} ${k === 2 ? 255 : 40} / ${0.10 * v})`
    strip(x, y, k, 3); strip(x, y, k, 7)
  }
}

export default function OneTriangle() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [corners, setCorners] = useState(START)
  const [asked, setAsked] = useState<[number, number]>([14, 9])
  const held = useRef<number | null>(null)
  const reduced = usePrefersReduced()
  const pixels = useMemo(() => cover(corners, W, H), [corners])
  const light = useMemo(() => { const l = new Float32Array(W * H * 3); for (const p of pixels) p.share.forEach((s, k) => { l[3 * (p.y * W + p.x) + k] = Math.min(1, s * 1.8) }); return l }, [pixels])
  const shown = useRef<Float32Array | null>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    // A real screen does not jump: its pixels take a moment to change.
    const from = shown.current ?? light
    if (reduced || from === light) { shown.current = light; paint(ctx, light); return }
    const begun = performance.now()
    let id = requestAnimationFrame(function go(now) {
      const t = Math.min(1, (now - begun) / 90)
      const mix = from.map((v, i) => v + (light[i] - v) * t)
      shown.current = mix
      paint(ctx, mix)
      if (t < 1) id = requestAnimationFrame(go)
    })
    return () => cancelAnimationFrame(id)
  }, [light, reduced])

  const put = (i: number, p: Point) => setCorners((c) => c.map((q, k) => (k === i ? [Math.min(W, Math.max(0, p[0])), Math.min(H, Math.max(0, p[1]))] : q)) as typeof c)
  const spot = (e: React.MouseEvent): Point => { const r = box.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H] }
  const pct = ([x, y]: Point) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` })
  const [ax, ay] = asked
  const hit = pixels.find((p) => p.x === ax && p.y === ay)

  return (
    <section className="lx ot" aria-label="A triangle on a screen of 30 by 20 pixels">
      <div className="ot-stage" data-zoom-skip ref={box}
        onPointerMove={(e) => { if (held.current !== null) put(held.current, spot(e)) }}
        onPointerUp={() => { held.current = null }} onPointerCancel={() => { held.current = null }}
        onClick={(e) => { if (e.target instanceof HTMLButtonElement) return; const p = spot(e); setAsked([Math.floor(p[0]), Math.floor(p[1])]) }}>
        <canvas ref={canvas} width={W * S} height={H * S} role="img" aria-label={`A screen seen very close. The triangle covers ${pixels.length} pixels.`} />
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <polygon points={corners.map((c) => c.join()).join(' ')} />
          <circle cx={ax + 0.5} cy={ay + 0.5} r="0.16" />
          <rect x={ax} y={ay} width="1" height="1" />
        </svg>
        {corners.map((c, i) => (
          <button key={i} type="button" style={pct(c)} data-c={NAMES[i]} aria-label={`The ${NAMES[i]} corner. Move it with the arrow keys.`}
            onPointerDown={(e) => { e.preventDefault(); e.currentTarget.focus(); held.current = i; box.current!.setPointerCapture(e.pointerId) }}
            onKeyDown={(e) => { const d = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] }[e.key]; if (d) { e.preventDefault(); put(i, [c[0] + d[0], c[1] + d[1]]) } }} />
        ))}
      </div>
      <div className="ot-row">
        <p className="lx-says" aria-live="polite">
          {hit ? 'The middle of the framed pixel lies inside the triangle. The nearer a corner, the more it has of its colour.' : 'The middle of the framed pixel lies outside. This triangle leaves it alone.'}
        </p>
        <dl>
          {NAMES.map((n, k) => <div key={n} data-c={n}><dt>{n}</dt><dd><i style={{ width: `${(hit?.share[k] ?? 0) * 100}%` }} /></dd><dd>{hit ? `${Math.round(hit.share[k] * 100)}%` : '0%'}</dd></div>)}
        </dl>
      </div>
      <p className="ot-count"><b>{pixels.length}</b> of {W * H} pixels covered</p>
    </section>
  )
}
