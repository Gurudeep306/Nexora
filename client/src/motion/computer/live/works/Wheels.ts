/* Three number wheels and, under them, what carries: a finger on each wheel, a star it pushes, and a pinion that turns the next wheel (beyond/rules/wheels.ts). */
import { Color, type Group, type MeshStandardMaterial, type Scene, type Vector3 } from 'three'
import { GAP, stand } from '../../beyond/rules/wheels.ts'
import { Works } from './Works.ts'

const DEG = Math.PI / 180
/** How high the lid goes up with the numbers. */
export const OPEN = 4.3
const [FOOT, TOP] = [-1.6, 0.5]
const GLOW = new Color('#2f8dff')
const smooth = (t: number) => t * t * (3 - 2 * t)
const x = (k: number) => (1 - k) * GAP

interface Wheel { dial: Group; gears: Group; finger: Group; axle: Group; click: Group; hot: MeshStandardMaterial[]; on: number }
export class Wheels extends Works {
  /** Where the wheels stand, in places. */
  private at = [0, 0, 0]
  private total: number
  private job: { from: number; k: number; to: number; t: number; time: number } | null = null
  private open = 0
  private openTo = 0
  private lid: Group
  private wheels: Wheel[]
  private stars: { group: Group; hot: MeshStandardMaterial[]; on: number }[]
  private seen = new Set<number>()

  constructor(world: Scene, file: Group, small: boolean, total: number) {
    super(world, file, small, 11, -2.3)
    this.total = total
    this.at = stand(total)
    this.make('base')
    this.lid = this.make('cover').group
    this.wheels = [0, 1, 2].map((k) => {
      const f = this.make('finger', undefined, true)
      const w = { dial: this.make('dial', String(k)).group, gears: this.make('gears', String(k)).group, finger: f.group, axle: this.make('axle').group, click: this.make('click').group, hot: f.mats, on: 0 }
      for (const g of [w.dial, w.gears, w.finger, w.axle]) g.position.x = x(k)
      // The click holds the wheel from behind; it turns on its own post.
      for (const c of w.click.children) c.position.x += 1.3
      w.click.position.set(x(k) - 1.13, 0, -2.2)
      return w
    })
    this.stars = [0, 1].map((k) => {
      const s = this.make('star', undefined, true)
      s.group.position.x = x(k) - GAP / 2
      return { group: s.group, hot: s.mats, on: 0 }
    })
    for (const m of [...this.wheels, ...this.stars].flatMap((w) => w.hot)) m.emissive.copy(GLOW)
    this.place()
  }

  /** Whether a turn is still going on. */
  get busy() { return !!this.job }
  /** One wheel turns one place when that is all it takes, else all of them run to the new number. */
  go(to: number) {
    const from = this.total
    const k = [0, 1, 2].findIndex((i) => to - from === 10 ** i)
    this.total = to
    this.seen.clear()
    if (this.still || from === to) { this.job = null; this.at = stand(to) }
    else if (k >= 0) {
      const carries = Math.floor(from / 10 ** k) % 10 === 9
      this.job = { from, k, to, t: 0, time: carries ? (this.openTo ? 2.2 : 1) : 0.45 }
    } else this.job = { from, k: -1, to, t: 0, time: Math.min(1.3, 0.35 + Math.abs(to - from) * 0.02) }
    this.place()
    this.wake()
  }
  lift(open: boolean) {
    this.openTo = open ? 1 : 0
    if (this.still) { this.open = this.openTo; this.place() }
    this.wake()
  }

  private place() {
    const up = smooth(this.open) * OPEN
    this.lid.position.y = up
    this.wheels.forEach((w, k) => {
      const a = this.at[k] * 36 * DEG
      w.dial.position.y = up
      w.dial.rotation.y = w.gears.rotation.y = w.finger.rotation.y = a
      w.axle.position.y = FOOT
      w.axle.scale.y = TOP + up - FOOT
      // Between two places a tooth lifts the click.
      w.click.rotation.y = Math.sin(Math.PI * (this.at[k] % 1)) * 0.24 - 0.55
      for (const m of w.hot) m.emissiveIntensity = w.on * 0.9
    })
    this.stars.forEach((s, k) => {
      s.group.rotation.y = -this.at[k + 1] * 60 * DEG
      for (const m of s.hot) m.emissiveIntensity = s.on * 0.32
    })
  }

  frame(dt: number): boolean {
    let moving = false
    if (this.job) {
      const j = this.job
      j.t = this.still ? 1 : Math.min(1, j.t + dt / j.time)
      const s = smooth(j.t)
      if (j.k < 0) {
        const n = j.from + (j.to - j.from) * s
        this.at = stand(Math.floor(n), 0, n % 1)
      } else {
        this.at = stand(j.from, j.k, s)
        this.at.forEach((p, i) => { if (i > j.k && p % 1) this.seen.add(i - 1) })
      }
      if (j.t === 1) { this.at = stand(j.to); this.job = null }
      moving = true
    }
    if (this.open !== this.openTo) {
      const step = dt / 0.9
      this.open = this.still || Math.abs(this.openTo - this.open) <= step ? this.openTo : this.open + Math.sign(this.openTo - this.open) * step
      moving = true
    }
    const k = this.still ? 1 : 1 - Math.exp(-8 * dt)
    ;[...this.wheels.slice(0, 2), ...this.stars].forEach((w, i) => {
      const to = this.job && this.seen.has(i % 2) ? 1 : 0
      if (w.on === to) return
      w.on = Math.abs(w.on - to) < 0.01 ? to : w.on + (to - w.on) * k
      moving = true
    })
    if (moving) this.place()
    return moving
  }

  spot(key: string, to: Vector3): Vector3 | null {
    if (key === 'finger' || key === 'star' || key === 'gear') {
      if (this.open < 0.9) return null
      return key === 'finger' ? to.set(x(0) + 0.1, -0.7, 1.75) : key === 'star' ? to.set(x(0) - GAP / 2, -0.7, 1.75) : to.set(x(1), -1, 2.2)
    }
    return to.set(x(Number(key)), 0.2 + smooth(this.open) * OPEN, 2.55)
  }
}
