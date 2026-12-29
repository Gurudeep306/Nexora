/* The laptop in the reader's hands (18-03, 18-04): its screen shows what the lab paints, its light falls on the keys, and a key that is pressed really goes down. */
import { BoxGeometry, BufferAttribute, CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, PointLight, SRGBColorSpace, type BufferGeometry, type MeshStandardMaterial, type Scene, type Texture, type Vector3 } from 'three'
import { keySpot, LETTERS } from '../../beyond/today/laptopGlass.ts'
import { PAGE_PX } from '../pages.ts'
import { Works } from './Works.ts'

/** The key in the corner that switches the machine on. */
export const POWER = '⏻'
const TRAVEL = 0.05
const HIGH = 0.697
const spot = (l: string) => { const w = (12.3 - 0.07 * 13) / 14; return l === POWER ? { x: 6.15 - w / 2, y: 3.77, w, d: 0.39 } : { ...keySpot(l)!, d: 0.71 } }

export class Notebook extends Works {
  private page = document.createElement('canvas')
  private map: CanvasTexture
  private desk: Texture | null = null
  private glass: MeshBasicMaterial
  private light = new PointLight(new Color('#bcd2ff'), 0, 16, 1.4)
  private shine = 0
  private shineTo = 0
  private tops: { g: BufferGeometry; y: Float32Array }[] = []
  private down = 0
  private held: string | null = null
  private last: string | null = null
  private glow: Mesh<BoxGeometry, MeshBasicMaterial>

  constructor(world: Scene, file: Group, small: boolean, keys: string) {
    super(world, file, small, 11, 0)
    for (const kind of ['case', 'deck~keyboard', 'deck~touchpad', 'ports', 'rest', 'screen']) this.make(kind)
    ;[this.page.width, this.page.height] = PAGE_PX
    this.map = new CanvasTexture(this.page)
    this.map.colorSpace = SRGBColorSpace
    this.map.flipY = false
    this.map.anisotropy = 8
    this.glass = new MeshBasicMaterial({ map: this.map, toneMapped: false, color: 0 })
    this.root.updateMatrixWorld(true)
    this.root.traverse((o) => {
      if (!(o instanceof Mesh)) return
      const m = o.material as MeshStandardMaterial
      // Bare metal under the lamps would outshine the screen.
      if (m.name === 'alu' || m.name === 'pad') { m.envMapIntensity = 0.42; m.roughness = 0.42 }
      if (m.name === 'desktop') {
        this.desk = m.emissiveMap ?? m.map
        o.material = this.glass
        o.castShadow = o.receiveShadow = false
      } else if (m.name === 'key' || m.name === 'legend') {
        // The packed corners become plain numbers, so that single keys can be moved.
        const g = (o.geometry as BufferGeometry).clone()
        const at = g.getAttribute('position')
        const p = new Float32Array(at.count * 3)
        for (let i = 0; i < at.count; i++) { p[i * 3] = at.getX(i); p[i * 3 + 1] = at.getY(i); p[i * 3 + 2] = at.getZ(i) }
        g.setAttribute('position', new BufferAttribute(p, 3))
        g.applyMatrix4(o.matrixWorld)
        o.matrix.identity(); o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.setScalar(1)
        o.geometry = g
        const q = g.getAttribute('position')
        this.tops.push({ g, y: Float32Array.from({ length: q.count }, (_, i) => q.getY(i)) })
        this.junk.push(g)
        if (m.name === 'legend') { m.emissiveIntensity = 1.1; o.castShadow = false }
      }
    })
    const cube = new BoxGeometry(1, 1, 1)
    const none = new MeshBasicMaterial({ colorWrite: false, depthWrite: false })
    for (const l of keys) {
      const k = spot(l)
      const b = new Mesh(cube, none)
      b.scale.set(k.w + 0.06, 0.1, k.d + 0.06)
      b.position.set(k.x, 0.68, -k.y)
      b.userData.part = l
      this.root.add(b)
    }
    this.glow = new Mesh(cube, new MeshBasicMaterial({ color: new Color('#4aa3ff').multiplyScalar(1.4), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }))
    this.light.position.set(0, 4.2, -3.4)
    this.root.add(this.glow, this.light)
    this.junk.push(this.map, this.glass, cube, none, this.glow.material)
  }

  /** `paint` draws the screen, `desktop` shows the picture of the model, `dark` switches it off. */
  show(what: ((g: CanvasRenderingContext2D) => void) | 'desktop' | 'dark') {
    if (typeof what === 'function') {
      const g = this.page.getContext('2d')
      if (g) what(g)
      this.map.needsUpdate = true
    }
    const map = what === 'desktop' ? this.desk ?? this.map : this.map
    if (what !== 'dark' && this.glass.map !== map) { this.glass.map = map; this.glass.needsUpdate = true; this.shine = Math.min(this.shine, 0.3) }
    this.shineTo = what === 'dark' ? 0 : 1
    if (this.still) this.shine = this.shineTo
    this.wake()
  }
  press(key: string | null) {
    this.held = key
    if (key && key !== this.last) { this.move(0); this.last = key }
    this.wake()
  }
  private move(by: number) {
    this.down = by
    const k = this.last ? spot(this.last) : null
    if (!k) return
    for (const { g, y } of this.tops) {
      const at = g.getAttribute('position')
      for (let i = 0; i < y.length; i++) if (Math.abs(at.getX(i) - k.x) < k.w / 2 + 0.02 && Math.abs(at.getZ(i) + k.y) < k.d / 2 + 0.02) at.setY(i, y[i] - by * TRAVEL)
      at.needsUpdate = true
    }
    this.glow.position.set(k.x, HIGH - by * TRAVEL, -k.y)
    this.glow.scale.set(k.w - 0.02, 0.006, k.d - 0.02)
    this.glow.material.opacity = by * 0.6
  }

  frame(dt: number): boolean {
    const ease = (v: number, to: number, k: number) => this.still || Math.abs(to - v) < 0.01 ? to : v + (to - v) * (1 - Math.exp(-k * dt))
    this.shine = ease(this.shine, this.shineTo, 7)
    this.glass.color.setScalar(this.shine)
    this.light.intensity = this.shine * 4
    const to = this.held ? 1 : 0
    if (this.down !== to) this.move(ease(this.down, to, 22))
    return this.shine !== this.shineTo || this.down !== to
  }

  spot(key: string, to: Vector3): Vector3 | null {
    if (key !== POWER && !LETTERS.includes(key)) return null
    const k = spot(key)
    return to.set(k.x, 1.25, -k.y)
  }
}
