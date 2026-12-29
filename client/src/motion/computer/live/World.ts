/*
  The computer as one 3D world, from a laptop to one transistor, drawn live. Every stop is a model of its own
  (scripts/coa/parts/live.py); the next one stands inside it, in its door. The camera is a single number, `z`: at 2 it
  rests at the third stop, at 2.4 it is on its way into the fourth. The stop it is at is always drawn at the same size,
  and all others round it, so nothing ever gets too small for the graphics card to count with.
*/
import {
  BoxGeometry, CanvasTexture, Color, DirectionalLight, DynamicDrawUsage, Group, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  Quaternion, Raycaster, SphereGeometry, SRGBColorSpace, Vector2, Vector3, type BufferGeometry, type Material, type Object3D, type PerspectiveCamera, type Scene, type Texture,
} from 'three'
import { DOOR_BIT } from '../beyond/zoom/logic.ts'
import { FOV, inner, onTheWay } from '../beyond/zoom/camera.ts'
import { cellAt, STOPS, type Part, type Role } from '../beyond/zoom/stops.ts'
import type { PoolOf } from '../../three/pool.ts'
import { model } from '../../three/models.ts'
import { cells, grainy } from '../../three/surface.ts'
import type { Route, Signals } from './signals.ts'

export interface Spot { id: string; x: number; y: number; behind: boolean }

const HOME = `${import.meta.env?.BASE_URL ?? '/'}coa/live/`
const LAST = STOPS.length - 1
export const TONE: Record<Role, string> = { input: '#ffb636', output: '#ff5fae', memory: '#3f9dff', control: '#9a7dff', arithmetic: '#2fdc93', other: '#c9d2e0' }
const LIT = new Color(0.05, 0.42, 1.25)
const GLASS = new Color(0.1, 0.42, 1)
const smooth = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k) }
const near = (from: number, to: number, dt: number, speed: number) => (Math.abs(to - from) < 0.0015 ? to : from + (to - from) * (1 - Math.exp(-dt * speed)))

/** At every stop: the lamp, the light of the room, how far the picture leans away from where the old camera stood, and how dark the surroundings are. */
const AIR: { key: number; room: number; turn: number; tip: number; dark: number; soft: number }[] = [
  { key: 1.9, room: 0.95, turn: -6, tip: -13, dark: 1, soft: 10 }, { key: 1.6, room: 0.75, turn: 0, tip: -4, dark: 0.9, soft: 5 }, { key: 1.9, room: 0.7, turn: 0, tip: -4, dark: 0.93, soft: 4 },
  { key: 1.5, room: 0.6, turn: 0, tip: -6, dark: 0.95, soft: 4 }, { key: 1.4, room: 0.55, turn: 0, tip: -6, dark: 0.95, soft: 4 }, { key: 1.5, room: 0.75, turn: 0, tip: -4, dark: 1, soft: 1.7 },
  { key: 1.1, room: 0.5, turn: 0, tip: -4, dark: 0.95, soft: 4 }, { key: 1.1, room: 0.5, turn: 0, tip: -6, dark: 0.95, soft: 4 }, { key: 1.2, room: 0.55, turn: 0, tip: -4, dark: 0.96, soft: 4 },
]
const air = (z: number) => {
  const i = Math.min(Math.floor(z), LAST - 1)
  const t = smooth(z - i)
  const mix = (k: 'key' | 'room' | 'turn' | 'tip' | 'dark' | 'soft') => AIR[i][k] + (AIR[i + 1][k] - AIR[i][k]) * t
  return { key: mix('key'), room: mix('room'), turn: mix('turn'), tip: mix('tip'), dark: mix('dark'), soft: mix('soft') }
}

/** How far a part lifts when the stop is pulled apart. */
const LIFT: Record<string, Record<string, number>> = {
  laptop: { board: 1.9, fan: 2.7, ports: 1.6, battery: 0.9 },
  board: { package: 1.3, ssd: 0.9, ssd2: 0.9, firmware: 0.55, power: 0.8, wifi: 1.1, usb: 0.6, sound: 0.55 },
  package: { chip: 2.2, ram1: 1.2, ram2: 1.2 },
  gate: { vdd: 1.6, out: 1.6, gnd: 1.6 },
  transistor: { gate: 1.9, source: 0.8, drain: 0.8 },
}
const TALL: Record<Role, number> = { input: 0.1, output: 0.12, memory: 0.2, control: 0.14, arithmetic: 0.26, other: 0.08 }

interface Glow { m: MeshStandardMaterial; now: number; to: number; tone: Color; power: number; /** How much of a frame shows when nothing happens. */ rest?: number }
interface Piece { group: Group; proxy: Mesh | null; part: Part; lift: number; up: number; upTo: number }
interface Stop {
  root: Group
  /** In the units of stops.ts. */
  body: Group
  pieces: Map<string, Piece>
  glows: Map<string, Glow>
  /** Hidden while the next stop itself stands there. */
  stand: Object3D[]
  lights: Lights
  deck?: Group
  ready: boolean
  apart: number
  say?: (s: Signals) => void
}

/** Lights that run along the wires, and the wires themselves. */
class Lights {
  group = new Group()
  private wires: InstancedMesh
  private dots: InstancedMesh
  private routes: { pts: Vector3[]; long: number[]; total: number; size: number; count: number }[] = []
  private clock = 0
  moving = false
  constructor(cube: BoxGeometry, ball: SphereGeometry) {
    const wire = new MeshBasicMaterial({ color: new Color(0.07, 0.36, 0.85), transparent: true, opacity: 0.85, toneMapped: false })
    const dot = new MeshBasicMaterial({ color: new Color(0.55, 1.5, 3), toneMapped: false })
    this.wires = new InstancedMesh(cube, wire, 220)
    this.dots = new InstancedMesh(ball, dot, 420)
    for (const m of [this.wires, this.dots]) { m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(DynamicDrawUsage); this.group.add(m) }
  }
  set(list: Route[]) {
    this.routes = []
    const [m, q] = [new Matrix4(), new Quaternion()]
    let n = 0
    for (const r of list) {
      const lanes = r.lanes ?? 1
      for (let l = 0; l < lanes; l++) {
        const off = (l - (lanes - 1) / 2) * (r.gap ?? 0)
        const pts = r.points.map((p, i) => {
          // Beside each other round every corner.
          const [a, b] = [r.points[Math.max(0, i - 1)], r.points[Math.min(r.points.length - 1, i + 1)]]
          const d0 = new Vector2(p[0] - a[0], p[1] - a[1]).normalize()
          const d1 = new Vector2(b[0] - p[0], b[1] - p[1]).normalize()
          const [n0, n1] = [new Vector2(-d0.y, d0.x), new Vector2(-d1.y, d1.x)]
          const k = n0.lengthSq() ? (n1.lengthSq() ? n0.clone().add(n1) : n0) : n1
          const s = k.lengthSq() ? 1 / Math.max(0.3, k.dot(n0.lengthSq() ? n0 : n1)) : 0
          return new Vector3(p[0] + k.x * s * off, r.y, p[1] + k.y * s * off)
        })
        const long = pts.slice(1).map((p, i) => p.distanceTo(pts[i]))
        if (!r.bare) pts.slice(1).forEach((p, i) => {
          if (n >= 220) return
          const c = p.clone().add(pts[i]).multiplyScalar(0.5)
          const [w, d] = [Math.abs(p.x - pts[i].x), Math.abs(p.z - pts[i].z)]
          const turn = w > 1e-4 && d > 1e-4 ? Math.atan2(-(p.z - pts[i].z), p.x - pts[i].x) : 0
          q.setFromAxisAngle(new Vector3(0, 1, 0), turn)
          m.compose(c, q, new Vector3((turn ? long[i] : w) + r.size * 0.5, r.size * 0.4, (turn ? 0 : d) + r.size * 0.5))
          this.wires.setMatrixAt(n++, m)
        })
        const total = long.reduce((a, b) => a + b, 0)
        this.routes.push({ pts, long, total, size: r.size, count: Math.max(1, Math.round(total / (r.size * (r.bare ? 11 : 16)))) })
      }
    }
    this.wires.count = n
    this.wires.instanceMatrix.needsUpdate = true
    this.moving = this.routes.length > 0
    this.step(0, true)
  }
  step(dt: number, force = false) {
    if (!this.moving && !force) return
    this.clock += dt
    const [m, q, v] = [new Matrix4(), new Quaternion(), new Vector3()]
    let n = 0
    this.routes.forEach((r, lane) => {
      for (let d = 0; d < r.count && n < 420; d++) {
        let left = ((d / r.count + (this.clock * 1.7 + lane * 0.137) / r.total) % 1) * r.total
        let i = 0
        while (i < r.long.length - 1 && left > r.long[i]) left -= r.long[i++]
        v.copy(r.pts[i]).lerp(r.pts[i + 1], left / (r.long[i] || 1))
        this.dots.setMatrixAt(n++, m.compose(v, q, new Vector3().setScalar(r.size)))
      }
    })
    this.dots.count = n
    this.dots.instanceMatrix.needsUpdate = true
  }
}

export class World {
  z = 0
  to: number | null = null
  open = 0
  openTo = 0
  apartTo = 0
  still = false
  picked: string | null = null
  onSpots: (spots: Spot[], stop: number, moving: boolean) => void = () => {}
  onStop: (stop: number) => void = () => {}
  onReady: (share: number) => void = () => {}
  wake: () => void = () => {}
  /** What stands in the light. */
  pool: PoolOf = { at: new Vector3(), half: new Vector2(5, 5), soft: 8, dark: 1 }
  /** The learner's code and what it printed: the picture on the laptop's screen. */
  screen: CanvasTexture

  private scene: Scene
  private stops: Stop[] = []
  private key = new DirectionalLight(new Color(1, 0.96, 0.9), 2.4)
  private cube = new BoxGeometry(1, 1, 1)
  private ball = new SphereGeometry(0.5, 12, 8)
  private turn = 0
  private turnTo = 0
  private tip = 0
  private tipTo = 0
  private at = new Vector3()
  private far = 20
  private wide = 1
  private size = new Vector2(1, 1)
  private said = -1
  private loaded = 0
  private signs: Signals[] = []
  private gone = false
  private junk: { dispose: () => void }[] = []

  constructor(scene: Scene, canvas: HTMLCanvasElement) {
    this.scene = scene
    this.screen = new CanvasTexture(canvas)
    this.screen.colorSpace = SRGBColorSpace
    this.screen.flipY = false
    this.screen.anisotropy = 8
    this.key.castShadow = true
    this.key.shadow.mapSize.setScalar(2048)
    this.key.shadow.radius = 5
    scene.add(this.key, this.key.target)
    for (const s of STOPS) {
      const [root, body] = [new Group(), new Group()]
      body.scale.setScalar(10 / s.plate[0])
      root.add(body)
      root.visible = false
      scene.add(root)
      const lights = new Lights(this.cube, this.ball)
      body.add(lights.group)
      this.stops.push({ root, body, pieces: new Map(), glows: new Map(), stand: [], lights, ready: false, apart: 0 })
    }
    void this.load()
  }

  dispose() {
    this.gone = true
    this.scene.remove(this.key, this.key.target, ...this.stops.map((s) => s.root))
    this.junk.forEach((j) => j.dispose())
    this.screen.dispose()
    this.key.dispose()
  }

  /* ------------------------------------------------------------ building */

  /** The outermost first, so that the laptop stands there at once and the inside comes while the reader looks. */
  private async load() {
    for (let i = 0; i <= LAST; i++) {
      try {
        const file = await model(`${HOME}${STOPS[i].id}.glb`)
        const one = i >= 6 ? await model(`${HOME}transistor.glb`) : null
        const gate = i === 6 ? await model(`${HOME}gate.glb`) : null
        if (this.gone) return
        this.build(i, file, one, gate)
        this.stops[i].ready = true
        if (this.signs[i]) this.tell(i, this.signs[i])
      } catch { /* The stops that came can still be visited; the next visit asks again. */ }
      this.loaded = i + 1
      this.onReady(this.loaded / STOPS.length)
      this.wake()
    }
  }

  private piece(i: number, id: string): Piece {
    const s = this.stops[i]
    let p = s.pieces.get(id)
    if (p) return p
    const stop = STOPS[i]
    const part = stop.parts.find((q) => q.id === id) ?? { ...stop.parts[0], id }
    const group = new Group()
    ;(part.deck && s.deck ? s.deck : s.body).add(group)
    let proxy: Mesh | null = null
    if (stop.parts.some((q) => q.id === id)) {
      // What the finger meets: the box of the part, not its thousand faces.
      proxy = new Mesh(this.cube)
      proxy.visible = false
      proxy.userData.part = id
      proxy.scale.set(part.w, Math.max(part.h, 0.02), part.d)
      proxy.position.set(part.x, part.y + part.h / 2, part.z)
      if (part.tilt) {
        const hinge = new Group()
        hinge.position.set(part.x, part.y, part.z)
        hinge.rotation.x = -MathUtils.degToRad(part.tilt)
        proxy.position.set(0, part.h / 2, 0)
        hinge.add(proxy)
        group.add(hinge)
      } else group.add(proxy)
    }
    p = { group, proxy, part, lift: LIFT[stop.id]?.[id] ?? 0, up: 0, upTo: 0 }
    s.pieces.set(id, p)
    return p
  }

  private look(m: Material, file: string): MeshStandardMaterial {
    const s = (m as MeshStandardMaterial).clone()
    const d = m.userData as { grain?: number; scale?: number; spread?: number }
    this.junk.push(s)
    for (const t of [s.map, s.normalMap, s.roughnessMap] as (Texture | null)[]) if (t) t.anisotropy = 8
    if (/^(die|die-face|core-face)$/.test(m.name) && s instanceof MeshPhysicalMaterial) {
      // The layers of a chip are as thin as light is long: its colours change with the way you look.
      s.iridescence = 0.6
      s.iridescenceIOR = 1.5
      s.iridescenceThicknessMinimum = s.iridescenceThicknessMaximum = 260
      s.metalness = 0.72
      s.envMapIntensity = 0.6
      s.normalScale.setScalar(0.35)
      s.roughness = 0.34
    }
    if (m.name === 'desktop') {
      s.emissiveMap = this.screen
      s.emissive = new Color(1, 1, 1)
      s.emissiveIntensity = 1
      s.color = new Color(0, 0, 0)
      s.roughness = 0.16
    }
    if (file === 'laptop' && m.name === 'legend') s.emissiveIntensity = 0.55
    const flat = /^(die|die-face|core-face)$/.test(m.name) || (d.scale ?? 40) < 8 ? 0 : 0.4
    return grainy(s, { grain: (d.grain ?? 0) * flat, scale: d.scale ?? 40, spread: (d.spread ?? 0) * flat })
  }

  private build(i: number, file: Group, one: Group | null, gate: Group | null) {
    const s = this.stops[i]
    const id = STOPS[i].id
    if (id === 'laptop') { s.deck = new Group(); s.body.add(s.deck) }
    if (id === 'chip' || id === 'core') return this.city(i, file)
    const looks = new Map<string, MeshStandardMaterial>()
    file.traverse((o) => {
      if (!(o instanceof Mesh)) return
      const [name, surface] = String(o.userData.name ?? o.name).split('|')
      const part = name.replace('deck~', '')
      const src = o.material as Material
      if (!looks.has(src.name)) looks.set(src.name, this.look(src, id))
      const m = new Mesh(o.geometry as BufferGeometry, looks.get(src.name)!)
      // The packing may have moved and scaled the shape.
      o.updateWorldMatrix(true, false)
      m.applyMatrix4(o.matrixWorld)
      m.castShadow = surface !== 'legend' && surface !== 'laser'
      m.receiveShadow = true
      const host = name.startsWith('deck~') && part !== 'keyboard' && part !== 'touchpad' ? s.deck! : part === 'rest' ? s.body : this.piece(i, part).group
      host.add(m)
    })
    for (const p of STOPS[i].parts) this.piece(i, p.id)
    for (const [name, m] of looks) if (name.startsWith('sig-')) s.glows.set(name.slice(4), { m, now: 0, to: 0, tone: LIT, power: 0.52 })
    if (i < 3) this.frames(i)
    if (id === 'laptop') this.table(s)
    if (id === 'adder') this.adder(i)
    if (id === 'bit' && one && gate) this.gates(i, one, gate)
    if (id === 'gate' && one) this.switches(i, one)
  }

  /** A line of light round the foot of each part, shown while it works or is chosen. */
  private frames(i: number) {
    const s = this.stops[i]
    const t = STOPS[i].plate[0] * 0.0014
    for (const part of STOPS[i].parts) {
      if (part.quiet || part.deck || part.tilt) continue
      const tone = new Color(TONE[part.role])
      const m = new MeshBasicMaterial({ color: tone, transparent: true, opacity: 0, toneMapped: false })
      this.junk.push(m)
      const [w, d] = [part.w + t * 5, part.d + t * 5]
      for (const [x, z, a, b] of [[0, -d / 2, w, t], [0, d / 2, w, t], [-w / 2, 0, t, d], [w / 2, 0, t, d]]) {
        const e = new Mesh(this.cube, m)
        e.scale.set(a, t * 0.7, b)
        e.position.set(part.x + x, part.y + t, part.z + z)
        this.piece(i, part.id).group.add(e)
      }
      s.glows.set(`${part.id}~rim`, { m: m as unknown as MeshStandardMaterial, now: 0, to: 0, tone, power: 2.4, rest: 0 })
    }
  }

  /** The table the laptop stands on. */
  private table(s: Stop) {
    const m = grainy(new MeshStandardMaterial({ color: new Color(0.012, 0.013, 0.016), roughness: 0.62 }), { grain: 0, scale: 1, spread: 0 })
    const t = new Mesh(this.cube, m)
    t.scale.set(90, 0.02, 90)
    t.position.y = -0.055
    t.receiveShadow = true
    this.junk.push(m)
    s.body.add(t)
  }

  /** A chip seen from close: its face as the ground, and every block standing on it, with its own piece of the face on top. */
  private city(i: number, file: Group) {
    const s = this.stops[i]
    const [w, d] = STOPS[i].plate
    let face: Mesh | null = null
    file.traverse((o) => { if (o instanceof Mesh) face = o })
    const src = (face as Mesh | null)?.material as MeshPhysicalMaterial | undefined
    if (!src) return
    const ground = this.look(src, STOPS[i].id)
    ground.color = new Color(0.32, 0.33, 0.36)
    const plate = this.top(w, d, 0, 0, w, d, ground)
    s.body.add(plate)
    const wall = new MeshPhysicalMaterial({ color: new Color(0.05, 0.058, 0.075), roughness: 0.22, metalness: 0.65, clearcoat: 0.6 })
    this.junk.push(wall)
    for (const part of STOPS[i].parts.slice(1)) {
      const p = this.piece(i, part.id)
      const h = TALL[part.role]
      const tone = new Color(TONE[part.role])
      const look = this.look(src, STOPS[i].id)
      if (part.role !== 'memory') { look.roughness = 0.5; cells(look, 1050 / w) }
      look.emissiveMap = look.map
      look.emissive = tone.clone()
      look.emissiveIntensity = 0
      const box = new Mesh(this.cube, wall)
      box.scale.set(part.w - 0.03, h, part.d - 0.03)
      box.position.set(part.x, h / 2, part.z)
      box.castShadow = box.receiveShadow = true
      const lid = this.top(part.w - 0.03, part.d - 0.03, part.x, part.z, w, d, look)
      lid.position.y = h + 0.001
      const rim = new MeshBasicMaterial({ color: tone, transparent: true, opacity: 0.35, toneMapped: false })
      this.junk.push(rim)
      for (const [x, z, a, b] of [[0, -part.d / 2, part.w, 0.013], [0, part.d / 2, part.w, 0.013], [-part.w / 2, 0, 0.013, part.d], [part.w / 2, 0, 0.013, part.d]]) {
        const e = new Mesh(this.cube, rim)
        e.scale.set(a, 0.013, b)
        e.position.set(part.x + x, h, part.z + z)
        p.group.add(e)
      }
      p.group.add(box, lid)
      p.proxy!.scale.y = h
      p.proxy!.position.y = h / 2
      p.lift = 0.5 + h * 3
      s.glows.set(part.id, { m: look, now: 0, to: 0, tone, power: 2.6 })
      s.glows.set(`${part.id}~rim`, { m: rim as unknown as MeshStandardMaterial, now: 0, to: 0, tone, power: 3 })
    }
  }
  /** A flat piece of the face, with the part of the picture that belongs there. */
  private top(w: number, d: number, x: number, z: number, W: number, D: number, m: Material): Mesh {
    const g = new BoxGeometry(w, 0.002, d)
    const [pos, uv] = [g.attributes.position, g.attributes.uv]
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (pos.getX(k) + x) / W + 0.5, (pos.getZ(k) + z) / D + 0.5)
    this.junk.push(g)
    const o = new Mesh(g, m)
    o.position.set(x, 0, z)
    o.receiveShadow = true
    return o
  }

  private copies(count: number, tone: Color, more: Partial<MeshPhysicalMaterial>, host: Object3D, shadow = true): InstancedMesh {
    const m = new MeshPhysicalMaterial({ color: tone, ...more })
    this.junk.push(m)
    const o = new InstancedMesh(this.cube, m, count)
    o.castShadow = shadow
    o.receiveShadow = true
    o.frustumCulled = false
    host.add(o)
    return o
  }

  /** 64 columns: each with its nine gates of four switches, small, but all there. */
  private adder(i: number) {
    const s = this.stops[i]
    const host = new Group()
    s.body.add(host)
    const bits = STOPS[i + 1]
    const k = 0.96 / bits.plate[0]
    const gates = bits.parts.filter((p) => /^g\d$/.test(p.id))
    const inside = STOPS[i + 2]
    const four = inside.parts.filter((p) => /^[pn][ab]$/.test(p.id))
    const g = 1.5 / inside.plate[0]
    const [m, q] = [new Matrix4(), new Quaternion()]
    const cells = Array.from({ length: 64 }, (_, b) => cellAt(b))
    const fins = this.copies(64 * 72, new Color(0.24, 0.3, 0.42), { roughness: 0.25, metalness: 0.6 }, host, false)
    const bars = this.copies(64 * 36, new Color(0.42, 0.4, 0.38), { roughness: 0.27, metalness: 1 }, host, false)
    const segs = bits.wires!.flatMap((w) => w.points.slice(1).map((p, n) => [w.points[n], p] as const))
    const wires = this.copies(64 * segs.length, new Color(0.78, 0.4, 0.2), { roughness: 0.26, metalness: 1 }, host, false)
    const plates = this.copies(64, new Color(0.035, 0.05, 0.075), { roughness: 0.2, clearcoat: 0.6 }, host)
    const glow = new MeshBasicMaterial({ color: new Color(0.08, 0.62, 1.8), transparent: true, opacity: 0.92, toneMapped: false })
    this.junk.push(glow)
    const lamps = new InstancedMesh(this.cube, glow, 64 * 4)
    lamps.frustumCulled = false
    host.add(lamps)
    let [f, b, w] = [0, 0, 0]
    const set = (o: InstancedMesh, n: number, x: number, y: number, z: number, sx: number, sy: number, sz: number) => o.setMatrixAt(n, m.compose(new Vector3(x, y, z), q, new Vector3(sx, sy, sz)))
    cells.forEach(([cx, cz], c) => {
      set(plates, c, cx, 0.215, cz, 0.985, 0.03, 0.985)
      for (const p of gates) for (const t of four) {
        const [x, z] = [cx + (p.x + t.x * g) * k, cz + (p.z + t.z * g) * k]
        for (const o of [-1, 1]) set(fins, f++, x, 0.236, z + o * 0.009, 0.038, 0.012, 0.005)
        set(bars, b++, x, 0.24, z, 0.0085, 0.02, 0.03)
      }
      segs.forEach(([a, e], n) => set(wires, w++, cx + ((a[0] + e[0]) / 2) * k, 0.262 + (n % 3) * 0.007, cz + ((a[1] + e[1]) / 2) * k, Math.abs(a[0] - e[0]) * k + 0.01, 0.007, Math.abs(a[1] - e[1]) * k + 0.01))
    })
    const nil = new Matrix4().makeScale(0, 0, 0)
    s.say = (sig) => {
      cells.forEach(([cx, cz], c) => {
        const on = sig.hot.has(`bit${c}`);
        [[0, -0.49, 0.99, 0.014], [0, 0.49, 0.99, 0.014], [-0.49, 0, 0.014, 0.99], [0.49, 0, 0.014, 0.99]].forEach(([x, z, sx, sz], e) => {
          if (on) set(lamps, c * 4 + e, cx + x, 0.25, cz + z, sx, 0.05, sz)
          else lamps.setMatrixAt(c * 4 + e, nil)
        })
      })
      lamps.instanceMatrix.needsUpdate = true
    }
    // The column that the camera goes into is the next stop itself.
    s.stand.push(host)
    host.userData.hole = (hide: boolean) => {
      for (const [o, n] of [[fins, 72], [bars, 36], [wires, segs.length]] as const) {
        const keep: Matrix4[] = (o.userData.keep ??= Array.from({ length: n }, (_, e) => { const v = new Matrix4(); o.getMatrixAt(DOOR_BIT * n + e, v); return v }))
        for (let e = 0; e < n; e++) o.setMatrixAt(DOOR_BIT * n + e, hide ? nil : keep[e])
        o.instanceMatrix.needsUpdate = true
      }
    }
  }

  /** The transistor of the file, set in many places at once; and a light on the gate of each that is closed. */
  private many(one: Group, at: Matrix4[], host: Object3D): InstancedMesh {
    one.traverse((o) => {
      if (!(o instanceof Mesh) || String(o.userData.name ?? o.name).startsWith('floor')) return
      o.updateWorldMatrix(true, false)
      const m = new InstancedMesh(o.geometry as BufferGeometry, this.look(o.material as Material, 'transistor'), at.length)
      at.forEach((p, n) => m.setMatrixAt(n, p.clone().multiply(o.matrixWorld)))
      m.castShadow = m.receiveShadow = true
      m.frustumCulled = false
      host.add(m)
    })
    const glow = new MeshBasicMaterial({ color: new Color(0.08, 0.62, 1.8), toneMapped: false })
    this.junk.push(glow)
    const caps = new InstancedMesh(this.cube, glow, at.length)
    caps.frustumCulled = false
    host.add(caps)
    return caps
  }
  private static cap(at: Matrix4) { return at.clone().multiply(new Matrix4().compose(new Vector3(0, 3.36, 0), new Quaternion(), new Vector3(1.1, 0.1, 6.2))) }

  private gates(i: number, one: Group, gate: Group) {
    const s = this.stops[i]
    const spots = STOPS[i].parts.filter((p) => /^g\d$/.test(p.id))
    const four = STOPS[i + 1].parts.filter((p) => /^[pn][ab]$/.test(p.id))
    const k = 1.5 / 9
    const at: Matrix4[] = []
    for (const p of spots) for (const t of four) at.push(new Matrix4().compose(new Vector3(p.x + t.x * k, 0.2 + 0.2 * k, p.z + t.z * k), new Quaternion(), new Vector3().setScalar((2.6 / 13) * k)))
    const host = new Group()
    s.body.add(host)
    const caps = this.many(one, at, host)
    const metal: InstancedMesh[] = []
    gate.traverse((o) => {
      if (!(o instanceof Mesh) || String(o.userData.name ?? o.name).startsWith('floor')) return
      o.updateWorldMatrix(true, false)
      const m = new InstancedMesh(o.geometry as BufferGeometry, this.look(o.material as Material, 'gate'), spots.length)
      spots.forEach((p, n) => m.setMatrixAt(n, new Matrix4().compose(new Vector3(p.x, 0.2, p.z), new Quaternion(), new Vector3().setScalar(k)).multiply(o.matrixWorld)))
      m.castShadow = m.receiveShadow = true
      m.frustumCulled = false
      host.add(m)
      metal.push(m)
    })
    const nil = new Matrix4().makeScale(0, 0, 0)
    const WIRED: Record<string, [string, string]> = Object.fromEntries(spots.map((p) => {
      const into = STOPS[i].wires!.filter((w) => w.to === p.id).map((w) => w.sig)
      return [p.id, [into[0], into[1] ?? into[0]]]
    }))
    s.say = (sig) => {
      spots.forEach((p, n) => four.forEach((t, e) => {
        const v = sig.hot.has(WIRED[p.id][t.id[1] === 'a' ? 0 : 1])
        const shut = t.id[0] === 'n' ? v : !v
        caps.setMatrixAt(n * 4 + e, shut ? World.cap(at[n * 4 + e]) : nil)
      }))
      caps.instanceMatrix.needsUpdate = true
    }
    host.userData.hole = (hide: boolean) => {
      const door = spots.findIndex((p) => p.id === STOPS[i].door)
      host.children.forEach((o) => {
        const m = o as InstancedMesh
        const n = metal.includes(m) ? 1 : 4
        if (m === caps) return
        const keep: Matrix4[] = (m.userData.keep ??= Array.from({ length: n }, (_, e) => { const v = new Matrix4(); m.getMatrixAt(door * n + e, v); return v }))
        for (let e = 0; e < n; e++) m.setMatrixAt(door * n + e, hide ? nil : keep[e])
        m.instanceMatrix.needsUpdate = true
      })
    }
    s.stand.push(host)
  }

  private switches(i: number, one: Group) {
    const s = this.stops[i]
    const four = STOPS[i].parts.filter((p) => /^[pn][ab]$/.test(p.id))
    const at = four.map((t) => new Matrix4().compose(new Vector3(t.x, 0.2, t.z), new Quaternion(), new Vector3().setScalar(2.6 / 13)))
    const host = new Group()
    s.body.add(host)
    const caps = this.many(one, at, host)
    const nil = new Matrix4().makeScale(0, 0, 0)
    s.say = (sig) => {
      four.forEach((t, n) => caps.setMatrixAt(n, sig.hot.has(t.id) ? World.cap(at[n]) : nil))
      caps.instanceMatrix.needsUpdate = true
    }
    const door = four.findIndex((t) => t.id === STOPS[i].door)
    host.userData.hole = (hide: boolean) => host.children.forEach((o) => {
      const m = o as InstancedMesh
      if (m === caps) return
      const keep: Matrix4 = (m.userData.keep ??= (() => { const v = new Matrix4(); m.getMatrixAt(door, v); return v })())
      m.setMatrixAt(door, hide ? nil : keep)
      m.instanceMatrix.needsUpdate = true
    })
    s.stand.push(host)
  }

  /* --------------------------------------------------------- what is asked */

  get stop() { return MathUtils.clamp(Math.round(this.z), 0, LAST) }
  get resting() { return this.to === null && Math.abs(this.z - this.stop) < 0.001 }

  signal(all: Signals[]) {
    this.signs = all
    all.forEach((s, i) => { if (this.stops[i].ready) this.tell(i, s) })
    this.wake()
  }
  private tell(i: number, sig: Signals) {
    const s = this.stops[i]
    for (const [id, g] of s.glows) {
      const name = id.replace('~rim', '')
      g.to = sig.hot.has(name) || (name === 'fin' && sig.hot.has('fin1')) ? 1 : 0
      if (this.still) g.now = g.to
    }
    if (STOPS[i].id === 'chip' || STOPS[i].id === 'core') for (const [id, p] of s.pieces) p.upTo = sig.hot.has(id) ? 0.12 : 0
    s.say?.(sig)
    s.lights.set(sig.routes)
  }

  go(stop: number) { this.to = MathUtils.clamp(stop, 0, LAST); this.apartTo = 0; if (this.still) { this.z = this.to; this.to = null; this.turnTo = this.tipTo = 0 } this.wake() }
  /** Nearer or farther by a share of a stop: the wheel and two fingers. */
  zoom(by: number) { this.to = null; this.z = MathUtils.clamp(this.z + by, 0, Math.max(0, Math.min(LAST, this.loaded - 1))); this.apartTo = 0; this.wake() }
  rotate(dx: number, dy: number) {
    this.turnTo -= dx * 0.4
    const base = this.pose().tip
    this.tipTo = MathUtils.clamp(this.tipTo + dy * 0.3, 8 - base, 89 - base)
    this.wake()
  }
  straight() { this.turnTo = this.tipTo = 0; this.turn = ((this.turn + 180) % 360 + 360) % 360 - 180; this.wake() }
  get turned() { return Math.abs(this.turnTo) > 1 || Math.abs(this.tipTo) > 1 }

  private pose() {
    const leg = Math.min(Math.floor(this.z), LAST - 1)
    const c = onTheWay(leg, this.z - leg)
    const a = air(this.z)
    return { leg, ...c, turn: c.turn + a.turn, tip: c.tip + a.tip }
  }

  /** The part under a point of the picture, -1 to 1. */
  hit(x: number, y: number, camera: PerspectiveCamera): string | null {
    const ray = new Raycaster()
    ray.setFromCamera(new Vector2(x, y), camera)
    const s = this.stops[this.stop]
    const proxies = [...s.pieces.values()].filter((p) => p.proxy && this.seen(p.part)).map((p) => p.proxy!)
    proxies.forEach((p) => { p.visible = true })
    const hits = ray.intersectObjects(proxies, false)
    proxies.forEach((p) => { p.visible = false })
    const id = hits.find((h) => !s.pieces.get(h.object.userData.part as string)?.part.quiet) ?? hits[0]
    return (id?.object.userData.part as string) ?? null
  }
  private seen(p: Part) { return this.stop > 0 || !!p.deck || !!p.tilt || this.open > 0.6 }

  /* ---------------------------------------------------------- each frame */

  resize(w: number, h: number) {
    this.size.set(w, h)
    // The plates are wider than high; a narrow picture steps back until they fit.
    this.wide = Math.max(1, 1.34 / (w / Math.max(1, h)))
    this.wake()
  }

  /** Moves everything on by dt seconds; true while something still moves. */
  frame(dt: number, camera: PerspectiveCamera): boolean {
    let more = false
    const ease = (from: number, to: number, speed: number) => { const v = this.still ? to : near(from, to, dt, speed); if (v !== to || (this.still && v !== from)) more = true; return v }
    if (this.to !== null) {
      const goal = MathUtils.clamp(this.to, 0, Math.max(0, this.loaded - 1))
      const left = goal - this.z
      if (Math.abs(left) < 0.0008) {
        this.z = goal
        if (goal === this.to) this.to = null
      } else {
        // Up to speed gently, along at one speed, and gently to rest.
        const whole = Math.max(1, Math.abs(left))
        const speed = Math.min(0.62 * whole, Math.max(0.06, Math.abs(left) * 2.4))
        this.pace = Math.min(speed, (this.pace ?? 0) + dt * 1.6)
        this.z += Math.sign(left) * Math.min(Math.abs(left), this.pace * dt)
        this.turnTo *= Math.exp(-dt * 3)
        this.tipTo *= Math.exp(-dt * 3)
        more = true
      }
    } else this.pace = 0
    this.turn = ease(this.turn, this.turnTo, 11)
    this.tip = ease(this.tip, this.tipTo, 11)
    this.open = ease(this.open, Math.max(this.openTo, smooth(this.z / 0.3), this.stop === 0 ? smooth(this.apartTo * 1.6) : 0), 6)

    const { leg, at, far, turn, tip, fixed, grow } = this.pose()
    this.at.set(at[0], at[2], -at[1])
    this.far = far * this.wide
    // Pulled apart, a stop needs a little more room.
    const here = this.stops[this.stop]
    this.far *= 1 + 0.16 * here.apart
    const [a, e] = [MathUtils.degToRad(turn + this.turn - 90), MathUtils.degToRad(MathUtils.clamp(tip + this.tip, 5, 89.5))]
    const back = new Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), -Math.sin(a) * Math.cos(e))
    camera.fov = FOV
    camera.position.copy(this.at).addScaledVector(back, this.far)
    camera.lookAt(this.at)
    camera.near = this.far / 40
    camera.far = this.far * 40
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    // The pool of light shrinks with the picture on the way in.
    const a_ = air(this.z)
    this.pool.at.set(fixed[0] * (1 - grow), 0, -fixed[1] * (1 - grow))
    const deep = (i: number) => (5 * STOPS[i].plate[1]) / STOPS[i].plate[0]
    const t = smooth(this.z - leg)
    this.pool.half.set(5 * grow, deep(leg) ** (1 - t) * deep(Math.min(LAST, leg + 1)) ** t * grow).multiplyScalar(1.02 + 0.3 * here.apart)
    this.pool.soft = a_.soft * grow
    this.pool.dark = a_.dark
    this.key.intensity = a_.key
    this.scene.environmentIntensity = a_.room

    // Lamp and shadow go with the camera, so that they are as fine at every stop.
    this.key.target.position.copy(this.at)
    this.key.position.copy(this.at).addScaledVector(new Vector3(-0.55, 1, -0.32).normalize(), far * 1.4)
    const sc = this.key.shadow.camera
    const half = far * (leg === 0 ? 0.62 : 0.46)
    ;[sc.left, sc.right, sc.top, sc.bottom, sc.near, sc.far] = [-half, half, half, -half, far * 0.3, far * 2.6]
    sc.updateProjectionMatrix()
    this.key.shadow.normalBias = far * 0.0012
    this.key.shadow.bias = -0.0004

    // Place every stop round the one the camera is at.
    let [scale, x, y, z] = [1, 0, 0, 0]
    const put = (i: number, sc_: number, p: [number, number, number]) => {
      const s = this.stops[i]
      s.root.scale.setScalar(sc_)
      s.root.position.set(...p)
    }
    const lifted = (i: number) => { const s = this.stops[i]; const d = STOPS[i].door; const p = d ? s.pieces.get(d) : undefined; return p ? p.group.position.y * (10 / STOPS[i].plate[0]) + (STOPS[i].id === 'chip' || STOPS[i].id === 'core' ? TALL[p.part.role] * (10 / STOPS[i].plate[0]) : 0) : 0 }
    this.stops.forEach((s) => { s.root.visible = false })
    put(leg, 1, [0, 0, 0])
    for (let i = leg; i <= Math.min(LAST, leg + 2); i++) {
      const s = this.stops[i]
      s.root.visible = s.ready && (i === leg || this.stops[i - 1].ready)
      put(i, scale, [x, y, z])
      if (i < LAST) {
        const n = inner(i)
        ;[x, y, z] = [x + n.at[0] * scale, y + (n.at[2] + lifted(i)) * scale, z - n.at[1] * scale]
        scale *= n.scale
      }
    }
    ;[scale, x, y, z] = [1, 0, 0, 0]
    for (let i = leg - 1; i >= Math.max(0, leg - 2); i--) {
      const n = inner(i)
      scale /= n.scale
      ;[x, y, z] = [x - n.at[0] * scale, y - (n.at[2] + lifted(i)) * scale, z + n.at[1] * scale]
      put(i, scale, [x, y, z])
      this.stops[i].root.visible = this.stops[i].ready
    }

    this.stops.forEach((s, i) => {
      if (!s.root.visible || !s.ready) return
      const inside = i < LAST && this.stops[i + 1].root.visible
      if (s.root.userData.inside !== inside) {
        s.root.userData.inside = inside
        s.stand.forEach((o) => (o.userData.hole as ((h: boolean) => void) | undefined)?.(inside))
      }
      s.apart = ease(s.apart, i === this.stop && this.resting ? this.apartTo : 0, 6)
      if (s.deck) this.deck(s.deck, this.open)
      for (const p of s.pieces.values()) {
        p.up = ease(p.up, p.upTo, 9)
        p.group.position.y = p.up + smooth(s.apart) * p.lift
      }
      for (const [id, g] of s.glows) {
        g.now = ease(g.now, g.to, 9)
        const chosen = i === this.stop && this.picked === id.replace('~rim', '') ? 0.5 : 0
        // A frame belongs to the stop you are at; the one you came through has done its work.
        const v = Math.max(g.now, chosen) * (id.endsWith('~rim') ? MathUtils.clamp(1 - Math.abs(i - this.z) * 1.6, 0, 1) : 1)
        if (id.endsWith('~rim')) {
          const m = g.m as unknown as MeshBasicMaterial
          m.opacity = (g.rest ?? 0.28) + (1 - (g.rest ?? 0.28)) * v
          m.visible = m.opacity > 0.01
          m.color.copy(g.tone).multiplyScalar(0.45 + g.power * v)
        } else {
          if (g.tone === LIT) {
            // A wire that carries a 1 is a body that shines, not a flat patch of blue: part of its light is still the lamp's.
            g.m.emissive.copy(LIT)
            g.m.color.copy(((g.m.userData.bare as Color) ??= g.m.color.clone())).lerp(GLASS, v)
            g.m.metalness = ((g.m.userData.metal as number) ??= g.m.metalness) * (1 - v)
          }
          g.m.emissiveIntensity = g.power * v
        }
      }
      if (Math.abs(i - this.z) < 0.75 && s.lights.moving && !this.still) { s.lights.step(dt); more = true }
      s.lights.group.visible = s.apart < 0.05 && Math.abs(i - this.z) < 0.75
    })
    if (this.said !== this.stop) { this.said = this.stop; this.onStop(this.stop) }
    this.spots(camera)
    return more
  }
  private pace?: number

  /** The keyboard deck swings up on its back edge, like a bonnet. */
  private deck(g: Group, t: number) {
    const a = MathUtils.degToRad(-73 * t)
    const [y, z] = [4.75, 0.6]
    const [c, s] = [Math.cos(a), Math.sin(a)]
    g.rotation.x = a
    g.position.set(0, z - (y * s + z * c) + 0.55 * t, -(y - (y * c - z * s) - 0.05 * t))
  }

  private spots(camera: PerspectiveCamera) {
    const i = this.stop
    const s = this.stops[i]
    const out: Spot[] = []
    const calm = Math.abs(this.z - i) < 0.12
    if (s.ready && calm) {
      const v = new Vector3()
      for (const [id, p] of s.pieces) {
        if (!p.proxy || p.part.quiet || !this.seen(p.part)) continue
        p.proxy.updateWorldMatrix(true, false)
        const low = p.part.deck && this.open > 0.5
        v.set(0, low ? -0.5 : p.part.tilt ? 0.28 : 0.5, 0).applyMatrix4(p.proxy.matrixWorld).project(camera)
        out.push({ id, x: (v.x * 0.5 + 0.5) * this.size.x, y: (0.5 - v.y * 0.5) * this.size.y, behind: v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1 })
      }
    }
    this.onSpots(out, i, !calm)
  }
}
