/*
  The zoom, played: pictures made beforehand with real light (scripts/coa/parts/zoom.py) on one canvas. Between two
  pictures of the way in, the nearer one grows round the point that stands still, so the travel is smooth. Signals are
  pictures too: the light of one wire alone, added on top. Names and outlines are worked out by camera.ts.
*/
import { area, holds, onTheWay, outline, point, REST, seen, STEPS, TURNABLE, TURNS, type Cam } from './camera.ts'
import type { Live } from './live.ts'
import { STOPS, type Part } from './stops.ts'

export interface Spot { id: string; x: number; y: number }

const HOME = `${import.meta.env?.BASE_URL ?? '/'}coa/zoom/`
const RATIO = 4 / 3
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
/** Milliseconds from one stop to the next. */
const WAY = 1900

class Pictures {
  private all = new Map<string, { img: HTMLImageElement; ok: boolean }>()
  private changed: () => void
  constructor(changed: () => void) { this.changed = changed }
  /** The picture if it is here; it is asked for either way. */
  get(name: string): HTMLImageElement | null {
    let e = this.all.get(name)
    if (!e) {
      const img = new Image()
      e = { img, ok: false }
      this.all.set(name, e)
      img.decoding = 'async'
      img.src = `${HOME}${name}.webp`
      img.decode().then(() => { e!.ok = true; this.changed() }, () => {})
    }
    return e.ok ? e.img : null
  }
  has(names: string[]) { return names.map((n) => this.get(n)).every(Boolean) }
}

/** Which lights are on for the live state of a stop. */
export function lights(stop: string, live: Live | null): string[] {
  if (!live) return []
  if (stop === 'bit') return [...live.on]
  if (stop === 'gate') return ['vdd', 'a', 'b', 'out'].filter((id) => live.on.has(id)).concat(live.on.has('out') && live.on.has('na') ? ['mid'] : [])
  if (stop === 'transistor') return live.on.has('gate') ? ['gate', 'fin'] : []
  return []
}
const LIT: Record<number, string[]> = { 6: ['a', 'b', 'c', ...Array.from({ length: 9 }, (_, i) => `g${i + 1}`)], 7: ['a', 'b', 'out', 'mid', 'vdd'], 8: ['gate', 'fin'] }

export class ZoomFilm {
  onPlace: (spots: Spot[]) => void = () => {}
  onPick: (part: string | null) => void = () => {}
  onArrive: (stop: number) => void = () => {}
  private ctx: CanvasRenderingContext2D
  private pics: Pictures
  private w = 1
  private h = 1
  private dpr = 1
  private z = 0
  private to = 0
  private open = 0
  private openTo = 0
  /** Degrees from the rest view, and where the reader has pulled it. */
  private turn = 0
  private turnTo = 0
  private held = false
  private live = new Map<number, Live | null>()
  private picked: string | null = null
  private frame = 0
  private last = 0
  private clock = 0
  private waited = 0
  private still = false
  private awake = true
  private gone = false
  private placed = ''
  private said = ''
  private shown = ''

  constructor(canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!
    this.pics = new Pictures(() => this.wake())
  }

  /* ------------------------------------------------------- what is asked */

  size(w: number, h: number) {
    ;[this.w, this.h, this.dpr] = [Math.max(1, w), Math.max(1, h), Math.min(window.devicePixelRatio || 1, 2)]
    this.ctx.canvas.width = Math.round(this.w * this.dpr)
    this.ctx.canvas.height = Math.round(this.h * this.dpr)
    this.placed = ''
    this.wake()
  }
  calm(still: boolean) { this.still = still; this.wake() }
  active(on: boolean) { this.awake = on; if (on) this.wake() }
  go(stop: number) { this.to = clamp(stop, 0, STOPS.length - 1); this.turnTo = 0; this.waited = 0; this.wake() }
  /** Only the laptop opens; when it is left, it stays open. */
  takeApart(share: number) { if (this.to === 0) this.openTo = share; this.wake() }
  rotate(dx: number) { if (this.z !== this.to || this.z >= TURNABLE) return; this.turnTo = clamp(this.turnTo - dx * 0.18, TURNS[0], TURNS[TURNS.length - 1]); this.turn = this.turnTo; this.wake() }
  straight() { this.turnTo = 0; this.wake() }
  show(stop: number, live: Live | null) { this.live.set(stop, live); this.wake() }
  pick(part: string | null) { this.picked = part; this.wake() }
  dispose() { this.gone = true; cancelAnimationFrame(this.frame) }

  /** The part under a point of the canvas: the smallest outline that holds it. */
  part(x: number, y: number): string | null {
    if (this.z !== this.to) return null
    const [u, v] = [(x - this.w / 2) / this.unit, (y - this.h / 2) / this.unit]
    const hits = this.parts().map((p) => ({ p, o: this.outline(p) })).filter(({ o }) => holds(o, u, v)).sort((a, b) => area(a.o) - area(b.o))
    return (hits.find(({ p }) => !p.quiet) ?? hits[0])?.p.id ?? null
  }
  at(x: number, y: number) { this.onPick(this.part(x, y)) }

  /* ------------------------------------------------------------- drawing */

  /** Half the height of the whole picture, in pixels of the page. It fills the stage; what is over is cut off evenly. */
  private get unit() { return Math.max(this.w / RATIO, this.h) / 2 }
  private get stop() { return Math.round(this.z) }
  private cam(): Cam { const r = REST[this.stop]; return { ...r, turn: r.turn + this.turn } }
  /** What can be seen: with the deck closed, nothing that lies under it. */
  private parts(): Part[] { return STOPS[this.stop].parts.filter((p) => this.stop > 0 || p.deck || p.tilt || this.open > 0.6) }
  private outline(p: Part) { return outline(this.stop, p, this.cam(), this.open) }

  private wake() {
    if (this.frame || this.gone || !this.awake) return
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.tick)
  }

  private way(i: number) { return Array.from({ length: STEPS.go - 1 }, (_, k) => `go-${i}-${k + 1}`) }

  private tick = (now: number) => {
    this.frame = 0
    if (this.gone) return
    // The time of a frame can lie a little before the moment at which it was asked for.
    const dt = clamp(now - this.last, 0, 60)
    this.last = now
    let more = false
    if (this.still) {
      this.z = this.to
      this.open = this.openTo
      this.turn = this.turnTo
    }
    // Back to the straight view and open before the travel starts, so that it begins where its pictures begin.
    const leaving = this.z !== this.to
    if (leaving && this.z === 0) this.openTo = 1
    if (Math.abs(this.open - this.openTo) > 0.004) {
      this.open += clamp(this.openTo - this.open, -dt / 700, dt / 700)
      more = true
    } else this.open = this.openTo
    // Let go, it comes to rest on a picture, never between two.
    if (!this.held && !leaving) this.turnTo = TURNS.reduce((a, b) => (Math.abs(b - this.turnTo) < Math.abs(a - this.turnTo) ? b : a))
    if (Math.abs(this.turn - this.turnTo) > 0.02) {
      this.turn += (this.turnTo - this.turn) * Math.min(1, dt / 120)
      more = true
    } else this.turn = this.turnTo
    if (leaving && this.turn === 0 && this.open === this.openTo) {
      const dir = Math.sign(this.to - this.z)
      const leg = dir > 0 ? Math.floor(this.z) : Math.ceil(this.z) - 1
      const fresh = this.z === leg || this.z === leg + 1
      // The pictures of the way are fetched before the start; after a while it goes with those that are here.
      if (fresh && !this.pics.has(this.way(leg)) && this.waited < 4000) this.waited += dt
      else {
        const goal = dir > 0 ? Math.min(leg + 1, this.to) : Math.max(leg, this.to)
        const step = (dt / WAY) * Math.max(1, Math.abs(this.to - this.z) * 0.8)
        this.z = Math.abs(goal - this.z) <= step ? goal : this.z + dir * step
        if (this.z === goal) this.waited = 0
        if (this.z === this.to) this.onArrive(this.to)
      }
      more = true
    }
    const flow = this.z === this.to && this.live.get(this.z)?.flow.length
    if (flow && !this.still) {
      this.clock += dt / 1000
      more = true
    }
    this.draw()
    if (more && this.awake) this.frame = requestAnimationFrame(this.tick)
  }

  /** One picture, filling the stage; grown by `by`, so that its point `from` comes to lie at `to` (in half heights). */
  private put(img: HTMLImageElement, alpha = 1, by = 1, from = { x: 0, y: 0 }, to = from, mode: GlobalCompositeOperation = 'source-over') {
    const { ctx } = this
    const u = this.unit
    ctx.globalAlpha = alpha
    ctx.globalCompositeOperation = mode
    const [cx, cy] = [this.w / 2 + (to.x - from.x * by) * u, this.h / 2 + (to.y - from.y * by) * u]
    ctx.drawImage(img, cx - u * RATIO * by, cy - u * by, 2 * u * RATIO * by, 2 * u * by)
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }

  /** Two neighbours of a row of pictures, the later one laid over the earlier. */
  private blend(names: (k: number) => string, at: number, top: number) {
    const k = clamp(Math.floor(at), 0, top)
    const [a, b] = [this.pics.get(names(k)), k < top ? this.pics.get(names(k + 1)) : null]
    if (a) this.put(a)
    if (b && (at > k || !a)) this.put(b, a ? at - k : 1)
    return a || b
  }

  private draw() {
    const { ctx } = this
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.imageSmoothingQuality = 'high'
    const leg = Math.min(Math.floor(this.z), STOPS.length - 2)
    const t = this.z - leg
    if (t > 0 && t < 1) {
      this.names([])
      const at = t * STEPS.go
      const k = Math.floor(at)
      const name = (n: number) => (n === 0 ? `rest-${leg}` : n === STEPS.go ? `rest-${leg + 1}` : `go-${leg}-${n}`)
      const now = onTheWay(leg, t)
      for (const [n, alpha] of [[k, 1], [k + 1, at - k]] as const) {
        const img = this.pics.get(name(n))
        if (!img || !alpha) continue
        const c = onTheWay(leg, n / STEPS.go)
        this.put(img, alpha, c.grow / now.grow, seen(c, c.fixed), seen(now, now.fixed))
      }
      return
    }
    const i = this.stop
    if (i === 0 && this.open < 1) this.blend((n) => (n === STEPS.lift ? 'rest-0' : `lift-${n}`), this.open * STEPS.lift, STEPS.lift)
    else if (this.turn) this.blend((n) => (TURNS[n] === 0 ? `rest-${i}` : `turn-${i}-${n}`), (this.turn - TURNS[0]) / (TURNS[1] - TURNS[0]), TURNS.length - 1)
    else {
      const img = this.pics.get(`rest-${i}`)
      if (img) this.put(img)
    }
    this.ahead(i)
    const live = this.live.get(i) ?? null
    for (const l of lights(STOPS[i].id, live)) {
      const img = this.pics.get(`light-${i}-${l}`)
      if (img) this.put(img, 1, 1, undefined, undefined, 'lighter')
    }
    if (STOPS[i].id === 'adder' && live) this.cells(i, live)
    if (live?.flow.length) this.flow(i, live)
    if (this.picked) this.mark(i)
    const view = [this.z, this.open > 0.6, this.open === this.openTo, this.turn, this.w, this.h].join()
    if (view !== this.placed) {
      this.placed = view
      this.names(this.open === this.openTo ? this.spots(i) : [])
    }
  }

  /** What will be needed next, fetched while the reader looks at this stop. */
  private ahead(i: number) {
    if (this.z !== this.to || this.shown === `${i}`) return
    if (!this.pics.get(i === 0 && this.open < 0.5 ? 'lift-0' : `rest-${i}`)) return
    this.shown = `${i}`
    for (const l of LIT[i] ?? []) this.pics.get(`light-${i}-${l}`)
    if (i === 0) for (let k = 1; k < STEPS.lift; k++) this.pics.get(`lift-${k}`)
    this.pics.get(`rest-${i}`)
    if (i < STOPS.length - 1) { this.pics.get(`rest-${i + 1}`); this.pics.has(this.way(i)) }
  }
  /** The pictures for walking round, once the reader takes hold. */
  grab() { this.held = true; const i = this.stop; if (i < TURNABLE) TURNS.forEach((d, k) => d && this.pics.get(`turn-${i}-${k}`)) }

  letGo() { this.held = false; this.wake() }

  private px(p: { x: number; y: number }): [number, number] { return [this.w / 2 + p.x * this.unit, this.h / 2 + p.y * this.unit] }
  private trace(poly: [number, number][]) {
    this.ctx.beginPath()
    poly.forEach(([x, y], n) => this.ctx[n ? 'lineTo' : 'moveTo'](...this.px({ x, y })))
    this.ctx.closePath()
  }

  /** The columns of the adder that give a 1. */
  private cells(i: number, live: Live) {
    const { ctx } = this
    ctx.globalCompositeOperation = 'lighter'
    for (const p of STOPS[i].parts) {
      if (!live.on.has(p.id)) continue
      this.trace(this.outline({ ...p, h: 0.02 }))
      ctx.fillStyle = 'rgba(20, 130, 255, 0.5)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(120, 200, 255, 0.95)'
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    ctx.globalCompositeOperation = 'source-over'
  }

  /** The way the current takes, as small lights that move along it. */
  private flow(i: number, live: Live) {
    const { ctx } = this
    const cam = this.cam()
    ctx.globalCompositeOperation = 'lighter'
    for (const { points, y, hidden } of live.flow) {
      const parts = points.slice(1).map((q, n) => Math.hypot(q[0] - points[n][0], q[1] - points[n][1]))
      const long = parts.reduce((a, b) => a + b, 0)
      const count = Math.max(1, Math.round(long / 1.3))
      for (let d = 0; d < count; d++) {
        let left = ((d / count + (this.clock * 1.5) / long) % 1) * long
        let n = 0
        while (n < parts.length - 1 && left > parts[n]) left -= parts[n++]
        const f = left / (parts[n] || 1)
        const [x, z] = [0, 1].map((k) => points[n][k] + (points[n + 1][k] - points[n][k]) * f)
        const s = seen(cam, point(i, null, x, y, z))
        const [u, v] = this.px(s)
        const r = (this.unit * 0.42) / s.depth
        const g = ctx.createRadialGradient(u, v, 0, u, v, r * 2.6)
        g.addColorStop(0, 'rgba(235, 248, 255, 1)')
        g.addColorStop(0.3, 'rgba(110, 195, 255, 0.85)')
        g.addColorStop(1, 'rgba(20, 110, 255, 0)')
        ctx.globalAlpha = hidden?.some(([a, b]) => x > a && x < b) ? 0.3 : 1
        ctx.fillStyle = g
        ctx.fillRect(u - r * 2.6, v - r * 2.6, r * 5.2, r * 5.2)
      }
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }

  /** The chosen part keeps its light, the rest steps back. */
  private mark(i: number) {
    const p = this.parts().find((q) => q.id === this.picked)
    if (!p || STOPS[i].parts[0] === p) return
    const { ctx } = this
    ctx.beginPath()
    ctx.rect(0, 0, this.w, this.h)
    const poly = this.outline(p)
    poly.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](...this.px({ x, y })))
    ctx.closePath()
    ctx.fillStyle = 'rgba(4, 6, 10, 0.5)'
    ctx.fill('evenodd')
    this.trace(poly)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.stroke()
  }

  /** Where the names go: over the middle of each part's top. */
  private spots(i: number): Spot[] {
    const cam = this.cam()
    return this.parts().filter((p) => !p.quiet).map((p) => {
      const deck = p.deck && this.open > 0.5
      // Of the screen only the upper edge looks out over the raised deck.
      const h = p.tilt ? p.h * (this.open > 0.5 ? 0.95 : 0.6) : deck ? 0 : p.h
      const [x, y] = this.px(seen(cam, point(i, p, p.x, p.y + h, p.z, this.open)))
      return { id: p.id, x, y }
    })
  }
  private names(s: Spot[]) {
    if (!s.length) this.placed = ''
    const key = s.map((q) => `${q.id}${Math.round(q.x)}${Math.round(q.y)}`).join()
    if (key !== this.said) { this.said = key; this.onPlace(s) }
  }
}
