/*
  Frame tweening (dm.md job E1): between two frames, every numeric geometry
  property glides from its old value to its new one over TWEEN_MS with the
  theme's --ease-standard curve, driven by requestAnimationFrame. Arrows whose
  ends are element ids are re-snapped by the renderer on every tick, so edges
  follow their vertices. Under prefers-reduced-motion, mode="static" and
  print the player never tweens (it shows the target frame directly).

  Only geometry tweens here; opacity / fill / stroke keep their CSS
  transition (viz.css). This module is shared with Node tests — keep it
  dependency-free and erasable-syntax only.
*/
import type { VizElement, VizMotion } from './schema.ts'
import type { VizFrame } from './frames.ts'

export const TWEEN_MS = 450

/** Numeric geometry properties that tween between frames. */
export const TWEEN_KEYS = ['x', 'y', 'w', 'h', 'cx', 'cy', 'r', 'r0', 'start', 'end', 'cell', 'cellW', 'cellH', 'size', 'curve', 'angle', 'cursor', 't0', 't1', 'lineH', 'current', 'max'] as const

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Calm, symmetrical deceleration for authored scenes; never bouncy. */
export const easeSmooth = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const easeSnappy = (t: number) => 1 - Math.pow(1 - t, 3)
export const motionEase = (motion?: VizMotion) => motion?.ease === 'smooth' ? easeSmooth : motion?.ease === 'snappy' ? easeSnappy : easeStandard

/** cubic-bezier(0.2, 0, 0, 1) — the theme's --ease-standard (index.css). */
export function easeStandard(t: number): number {
  const x1 = 0.2, y1 = 0, x2 = 0, y2 = 1
  if (t <= 0) return 0
  if (t >= 1) return 1
  // Newton–Raphson on x(t) = t, then evaluate y.
  let u = t
  for (let i = 0; i < 8; i++) {
    const xu = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u
    const dxu = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2)
    if (Math.abs(dxu) < 1e-6) break
    u -= (xu - t) / dxu
  }
  u = Math.min(1, Math.max(0, u))
  return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u
}

const isPoint = (v: unknown): v is [number, number] => Array.isArray(v) && v.length === 2 && typeof v[0] === 'number' && typeof v[1] === 'number'

function tweenPoints(a: unknown, b: unknown, t: number): unknown {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || a.length === 0) return b
  if (!a.every(isPoint) || !b.every(isPoint)) return b
  return b.map((p, i) => [lerp(a[i][0], p[0], t), lerp(a[i][1], p[1], t)])
}

/** Gentle follow-through for entrances: ~3% overshoot, then settle (never bouncy). */
const easeSettle = (t: number) => {
  const c = 0.9
  const u = t - 1
  return 1 + (c + 1) * u * u * u + c * u * u
}
const phase = (k: number, a: number, b: number) => Math.min(1, Math.max(0, (k - a) / (b - a)))

/**
 * Staged choreography (Heer & Robertson 2007; Stanford CS448B animation notes):
 * exits clear first, travellers move on a slight arc, entrances arrive last with
 * a small scale settle — so the eye always knows what left, what moved, what came.
 * Opacity is tweened here for staged elements; the renderer marks them live so
 * the CSS opacity transition does not double-smooth the choreography.
 */
export function interpolateFrames(from: VizFrame, to: VizFrame, t: number, motion?: VizMotion): VizFrame {
  if (t >= 1) return to
  if (t <= 0) return from
  const prev = new Map(from.elements.map((e) => [e.id, e]))
  const k = Math.min(1, Math.max(0, t))
  const duration = motion?.duration ?? TWEEN_MS
  const stagger = Math.min(motion?.stagger ?? 0, duration * 0.35 / Math.max(1, to.changed.length - 1))
  const lastDelay = Math.max(0, to.changed.length - 1) * stagger
  const tweenWindow = Math.max(1, duration - lastDelay)
  const order = new Map(to.changed.map((id, index) => [id, index]))
  const ease = motionEase(motion)
  const elements = to.elements.map((el) => {
    const p = prev.get(el.id)
    if (!p || (p as VizElement).type !== el.type) return el
    const a = p as unknown as Record<string, unknown>
    const b = el as unknown as Record<string, unknown>
    const delay = (order.get(el.id) ?? 0) * stagger
    const local = Math.min(1, Math.max(0, (k * duration - delay) / tweenWindow))

    const wasHidden = !!a.hidden || (a.opacity as number ?? 1) === 0
    const nowHidden = !!b.hidden || (b.opacity as number ?? 1) === 0
    const exiting = !wasHidden && nowHidden
    const entering = wasHidden && !nowHidden

    const tweened: Record<string, unknown> = {}
    let live = false

    if (exiting) {
      // Stage 1 — leave: fade and shrink away before anything else travels.
      const e = ease(phase(local, 0, 0.34))
      tweened.hidden = false
      tweened.opacity = (1 - e) * ((a.opacity as number) ?? 1)
      live = true
      for (const key of TWEEN_KEYS) {
        const va = a[key], vb = b[key]
        if (typeof va === 'number' && typeof vb === 'number' && va !== vb) tweened[key] = va
      }
      if ('points' in a) tweened.points = a.points
    } else if (entering) {
      // Stage 3 — arrive: grow in with a soft settle once travellers are underway.
      const e = easeSettle(phase(local, 0.5, 1))
      const o = ease(phase(local, 0.5, 0.86))
      tweened.hidden = false
      tweened.opacity = o * ((b.opacity as number) ?? 1)
      live = true
      const s = 0.82 + 0.18 * e
      if (typeof b.w === 'number' && typeof b.h === 'number' && typeof b.x === 'number' && typeof b.y === 'number') {
        tweened.w = b.w * s; tweened.h = b.h * s
        tweened.x = b.x + (b.w * (1 - s)) / 2; tweened.y = b.y + (b.h * (1 - s)) / 2
      } else if (typeof b.r === 'number') {
        tweened.r = b.r * s
      }
    } else {
      // Stage 2 — travel: eased glide with a slight arc for perceptible craft.
      const eased = ease(phase(local, 0.06, 0.94))
      let dx = 0, dy = 0
      if (typeof a.x === 'number' && typeof b.x === 'number') dx = (b.x as number) - (a.x as number)
      if (typeof a.y === 'number' && typeof b.y === 'number') dy = (b.y as number) - (a.y as number)
      if (typeof a.cx === 'number' && typeof b.cx === 'number') dx = (b.cx as number) - (a.cx as number)
      if (typeof a.cy === 'number' && typeof b.cy === 'number') dy = (b.cy as number) - (a.cy as number)
      const dist = Math.hypot(dx, dy)
      const arc = dist > 24 && (el.type === 'box' || el.type === 'circle' || el.type === 'node' || el.type === 'text')
        ? -Math.sin(Math.PI * eased) * Math.min(16, dist * 0.1) : 0
      for (const key of TWEEN_KEYS) {
        const va = a[key], vb = b[key]
        if (typeof va === 'number' && typeof vb === 'number' && va !== vb) {
          tweened[key] = lerp(va as number, vb as number, eased)
        }
      }
      // The arc lifts the traveller even when its resting height is unchanged.
      if (arc !== 0) {
        for (const key of ['y', 'cy'] as const) {
          if (typeof b[key] === 'number') tweened[key] = ((tweened[key] as number) ?? (b[key] as number)) + arc
        }
      }
      if ('points' in a || 'points' in b) {
        const pts = tweenPoints(a.points, b.points, eased)
        if (pts !== b.points) tweened.points = pts
      }
    }

    if (Object.keys(tweened).length === 0) return el
    const out = { ...el, ...tweened } as VizElement
    if (live) (out as unknown as Record<string, unknown>).__live = true
    return out
  })
  return { ...to, elements }
}
