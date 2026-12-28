/*
  The zoom, drawn: one three.js scene that holds two stops at most, the one the reader is at and the next one lying
  exactly on its door. Travelling is one similarity around a fixed point, so nothing jumps. It draws only while
  something moves. The names are HTML (ZoomExplorer.tsx), placed by `onPlace`.
*/
import {
  AmbientLight, BoxGeometry, BufferGeometry, Color, CylinderGeometry, DirectionalLight, EdgesGeometry, Group, HemisphereLight, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4,
  Mesh, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, Raycaster, Scene, SphereGeometry, Vector2, Vector3, WebGLRenderer, type Material, type Object3D,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Live } from './live.ts'
import { STOPS, type Box, type Part, type Role } from './stops.ts'

export interface Colours { role: Record<Role, string>; paper: string; ink: string; off: string; on: string; /** Keys, pins, the glass of the screen. */ fitting: string; dark: boolean }
export interface Spot { id: string; x: number; y: number }

const FOV = 32
const LOOK = { turn: -0.42, tip: 0.86 }
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const soft = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

interface Built { root: Group; parts: Map<string, { part: Part; group: Group; mats: MeshStandardMaterial[]; edge: LineBasicMaterial }>; wires: Map<string, MeshStandardMaterial>; dots: Group; k: number }

export class ZoomScene {
  onPlace: (spots: Spot[]) => void = () => {}
  onPick: (part: string | null) => void = () => {}
  onArrive: (stop: number) => void = () => {}
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new PerspectiveCamera(FOV, 1, 0.1, 400)
  private world = new Group()
  private built = new Map<number, Built>()
  private colours: Colours
  private width = 1
  private height = 1
  /** Where the reader is, between stops while travelling. */
  private z = 0
  private to = 0
  private open = 0
  private openTo = 0
  private turn = LOOK.turn
  private tip = LOOK.tip
  private live = new Map<number, Live | null>()
  private picked: string | null = null
  private frame = 0
  private last = 0
  private clock = 0
  private still = false
  private awake = true
  private gone = false
  private placed = ''

  constructor(canvas: HTMLCanvasElement, colours: Colours) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.colours = colours
    const pm = new PMREMGenerator(this.renderer)
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
    this.scene.environmentIntensity = 0.45
    pm.dispose()
    const sun = new DirectionalLight('#ffffff', 1.5)
    sun.position.set(-4, 9, 5)
    this.scene.add(new AmbientLight('#ffffff', 0.35), new HemisphereLight('#ffffff', '#8a8a90', 0.5), sun, this.world)
  }

  /* ------------------------------------------------------- what is asked */

  size(width: number, height: number) {
    ;[this.width, this.height] = [Math.max(1, width), Math.max(1, height)]
    this.renderer.setSize(width, height, false)
    this.camera.aspect = this.width / this.height
    this.wake()
  }
  /** Motion off: every change is there at once. */
  calm(still: boolean) { this.still = still; this.wake() }
  /** Off screen, nothing runs. */
  active(on: boolean) { this.awake = on; if (on) this.wake() }
  go(stop: number) { this.to = clamp(stop, 0, STOPS.length - 1); if (this.still) this.z = this.to; this.wake() }
  takeApart(share: number) { this.openTo = share; if (this.still) this.open = share; this.wake() }
  rotate(dx: number, dy: number) { this.turn -= dx * 0.008; this.tip = clamp(this.tip + dy * 0.006, 0.25, 1.5); this.wake() }
  straight() { this.turn = LOOK.turn; this.tip = LOOK.tip; this.wake() }
  show(stop: number, live: Live | null) { this.live.set(stop, live); const b = this.built.get(stop); if (b) this.paint(stop, b); this.wake() }
  pick(part: string | null) { this.picked = part; for (const [i, b] of this.built) this.paint(i, b); this.wake() }
  recolour(c: Colours) { this.colours = c; for (const [i, b] of this.built) this.paint(i, b); this.wake() }
  /** The part under a point of the canvas. */
  at(x: number, y: number) {
    const ray = new Raycaster()
    ray.setFromCamera(new Vector2((x / this.width) * 2 - 1, 1 - (y / this.height) * 2), this.camera)
    const here = this.built.get(Math.round(this.z))
    if (!here) return
    const hit = ray.intersectObject(here.root, true).find((h) => (h.object as Mesh).isMesh && h.object.userData.part)
    this.onPick((hit?.object.userData.part as string) ?? null)
  }
  dispose() {
    this.gone = true
    cancelAnimationFrame(this.frame)
    for (const i of [...this.built.keys()]) this.drop(i)
    this.scene.environment?.dispose()
    this.renderer.dispose()
  }

  /* ------------------------------------------------------------ building */

  private build(i: number): Built {
    const stop = STOPS[i]
    const k = 10 / stop.plate[0]
    const root = new Group()
    root.scale.setScalar(k)
    const holder = new Group()
    holder.add(root)
    const parts: Built['parts'] = new Map()
    for (const part of stop.parts) {
      const group = new Group()
      const mat = new MeshStandardMaterial({ roughness: 0.55, metalness: 0.08 })
      const edge = new LineBasicMaterial({ transparent: true })
      const mesh = this.solid(part, mat, edge)
      group.add(mesh)
      const mats = [mat]
      if (part.extra?.length) {
        const m2 = new MeshStandardMaterial({ roughness: 0.6, metalness: 0.05 })
        const first = part.extra[0]
        const geo: BufferGeometry = first.round ? new SphereGeometry(0.5, 14, 10) : new BoxGeometry(1, 1, 1)
        const many = new InstancedMesh(geo, m2, part.extra.length)
        part.extra.forEach((e, n) => many.setMatrixAt(n, new Matrix4().makeScale(e.w, e.h, e.d).setPosition(e.x, part.h / 2 + e.y + e.h / 2, e.z)))
        many.userData.part = part.id
        mesh.add(many)
        mats.push(m2)
      }
      if (part.tilt) {
        // Turned round its lower edge.
        const hinge = new Group()
        hinge.position.set(part.x, part.y, part.z)
        hinge.rotation.x = (-part.tilt * Math.PI) / 180
        mesh.position.set(0, part.h / 2, 0)
        hinge.add(mesh)
        group.add(hinge)
      } else mesh.position.set(part.x, part.y + part.h / 2, part.z)
      root.add(group)
      parts.set(part.id, { part, group, mats, edge })
    }
    const wires: Built['wires'] = new Map()
    stop.wires?.forEach((w, n) => {
      const mat = new MeshStandardMaterial({ roughness: 0.5, metalness: 0.2 })
      const y = 0.26 + (n % 6) * 0.012
      for (let j = 1; j < w.points.length; j++) {
        const [[x1, z1], [x2, z2]] = [w.points[j - 1], w.points[j]]
        const seg = new Mesh(new BoxGeometry(Math.abs(x2 - x1) + 0.09, 0.05, Math.abs(z2 - z1) + 0.09), mat)
        seg.position.set((x1 + x2) / 2, y, (z1 + z2) / 2)
        root.add(seg)
      }
      wires.set(w.id, mat)
    })
    const dots = new Group()
    root.add(dots)
    const built: Built = { root: holder, parts, wires, dots, k }
    this.world.add(holder)
    this.built.set(i, built)
    this.paint(i, built)
    return built
  }

  private solid(b: Box & { id: string }, mat: MeshStandardMaterial, edge: LineBasicMaterial): Mesh {
    const geo = b.round ? new CylinderGeometry(b.w / 2, b.w / 2, b.h, 48) : new RoundedBoxGeometry(b.w, b.h, b.d, 2, Math.min(0.09, Math.min(b.w, b.h, b.d) * 0.18))
    const mesh = new Mesh(geo, mat)
    mesh.userData.part = b.id
    const plain = b.round ? geo : new BoxGeometry(b.w, b.h, b.d)
    mesh.add(new LineSegments(new EdgesGeometry(plain, 30), edge))
    if (plain !== geo) plain.dispose()
    return mesh
  }

  private drop(i: number) {
    const b = this.built.get(i)
    if (!b) return
    this.world.remove(b.root)
    b.root.traverse((o: Object3D) => {
      const m = o as Mesh
      m.geometry?.dispose()
      const mat = m.material as Material | Material[] | undefined
      for (const x of Array.isArray(mat) ? mat : mat ? [mat] : []) x.dispose()
    })
    this.built.delete(i)
  }

  private paint(i: number, b: Built) {
    const c = this.colours
    const live = this.live.get(i) ?? null
    const base = new Color(c.paper)
    for (const [id, p] of b.parts) {
      const floor = p.part.quiet && p.part.role === 'other'
      const own = new Color(c.role[p.part.role])
      if (live && !floor) own.set(live.on.has(id) ? c.on : c.off)
      else if (floor) own.lerp(base, 0.45)
      p.mats[0].color.copy(own)
      p.mats[1]?.color.set(c.fitting)
      const chosen = id === this.picked
      for (const m of p.mats) {
        m.emissive.set(chosen ? c.on : '#000000')
        m.emissiveIntensity = chosen ? 0.28 : 0
      }
      p.edge.color.set(c.ink)
      p.edge.userData.rest = chosen ? 1 : id === STOPS[i].door ? 0.95 : 0.28
      p.edge.opacity = p.edge.userData.rest
    }
    STOPS[i].wires?.forEach((w) => b.wires.get(w.id)!.color.set(live?.on.has(w.sig) ? c.on : c.off))
    for (const d of [...b.dots.children] as Mesh[]) { d.geometry.dispose(); (d.material as Material).dispose(); b.dots.remove(d) }
    for (const f of live?.flow ?? []) {
      const long = f.points.slice(1).reduce((s, p, j) => s + Math.hypot(p[0] - f.points[j][0], p[1] - f.points[j][1]), 0)
      const n = Math.max(1, Math.round(long / 1.3))
      for (let j = 0; j < n; j++) {
        const dot = new Mesh(new SphereGeometry(i === 5 ? 0.09 : 0.15, 12, 8), new MeshStandardMaterial({ color: c.ink, roughness: 0.4 }))
        dot.userData = { points: f.points, y: f.y, long, from: j / n }
        b.dots.add(dot)
      }
    }
    this.moveDots(b)
  }

  private moveDots(b: Built) {
    for (const d of b.dots.children) {
      const { points, y, long, from } = d.userData as { points: [number, number][]; y: number; long: number; from: number }
      let left = ((from + (this.clock * 1.6) / long) % 1) * long
      let j = 1
      for (; j < points.length - 1; j++) {
        const piece = Math.hypot(points[j][0] - points[j - 1][0], points[j][1] - points[j - 1][1])
        if (left <= piece) break
        left -= piece
      }
      const [p, q] = [points[j - 1], points[j]]
      const t = clamp(left / (Math.hypot(q[0] - p[0], q[1] - p[1]) || 1), 0, 1)
      d.position.set(p[0] + (q[0] - p[0]) * t, y, p[1] + (q[1] - p[1]) * t)
    }
  }

  /* ------------------------------------------------------------- drawing */

  private wake() {
    if (this.frame || this.gone || !this.awake) return
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.tick)
  }

  private tick = (now: number) => {
    this.frame = 0
    if (this.gone) return
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    let more = false
    if (this.z !== this.to) {
      const way = this.to - this.z
      // About a second and a half a stop, quicker over a long way.
      const pace = Math.max(0.65, Math.abs(way) * 0.9) * dt
      this.z = Math.abs(way) <= pace ? this.to : this.z + Math.sign(way) * pace
      if (this.z === this.to) this.onArrive(this.to)
      more = true
    }
    if (Math.abs(this.open - this.openTo) > 0.002) {
      this.open += (this.openTo - this.open) * Math.min(1, dt * 4)
      more = true
    } else this.open = this.openTo
    const here = this.built.get(Math.round(this.z))
    if (here?.dots.children.length && !this.still) {
      this.clock += dt
      this.moveDots(here)
      more = true
    }
    this.draw()
    if (more && this.awake) this.frame = requestAnimationFrame(this.tick)
  }

  /** Where the camera must stand to see a whole stop, in its own measure (a plate 10 wide). */
  private fit(i: number): { centre: Vector3; far: number } {
    const stop = STOPS[i]
    const k = 10 / stop.plate[0]
    const points: Vector3[] = []
    for (const p of stop.parts) {
      const lift = (p.up ?? 0) * this.open
      const lean = p.tilt ? Math.tan((p.tilt * Math.PI) / 180) * p.h : 0
      for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [0, 1]) points.push(new Vector3(p.x + (x * p.w) / 2, p.y + lift + y * p.h, p.z + (z * p.d) / 2 - y * lean - (p.back ?? 0) * this.open).multiplyScalar(k))
    }
    const back = new Vector3(Math.sin(LOOK.turn) * Math.cos(LOOK.tip), Math.sin(LOOK.tip), Math.cos(LOOK.turn) * Math.cos(LOOK.tip))
    const right = new Vector3().crossVectors(new Vector3(0, 1, 0), back).normalize()
    const up = new Vector3().crossVectors(back, right)
    const mid = (axis: Vector3) => { const v = points.map((p) => p.dot(axis)); return (Math.min(...v) + Math.max(...v)) / 2 }
    const centre = right.clone().multiplyScalar(mid(right)).addScaledVector(up, mid(up)).addScaledVector(back, mid(back))
    const tv = Math.tan((FOV * Math.PI) / 360)
    const th = tv * this.camera.aspect
    const far = Math.max(...points.map((p) => { const q = p.clone().sub(centre); return Math.max(Math.abs(q.dot(right)) / th, Math.abs(q.dot(up)) / tv) + q.dot(back) }))
    return { centre, far: far * 1.06 }
  }

  private draw() {
    const at = clamp(Math.floor(this.z), 0, STOPS.length - 1)
    const linear = this.z - at
    const f = linear * linear * (3 - 2 * linear)
    const need = f > 0 ? [at, at + 1] : [at]
    for (const i of [...this.built.keys()]) if (!need.includes(i) && Math.abs(i - this.z) > 1.2) this.drop(i)
    for (const [i, b] of this.built) b.root.visible = need.includes(i)
    const here = this.built.get(at) ?? this.build(at)
    here.root.visible = true
    for (const { part, group } of here.parts.values()) group.position.set(0, (part.up ?? 0) * this.open, -(part.back ?? 0) * this.open)
    const a = this.fit(at)
    let { centre, far } = a
    this.world.position.set(0, 0, 0)
    this.world.scale.setScalar(1)
    this.fade(here, 1)
    if (f > 0) {
      const door = here.parts.get(STOPS[at].door!)!.part
      const next = this.built.get(at + 1) ?? this.build(at + 1)
      next.root.visible = true
      const s = (door.w * here.k) / 10
      const p = new Vector3(door.x, door.y + door.h + (door.up ?? 0) * this.open, door.z).multiplyScalar(here.k)
      next.root.position.copy(p)
      next.root.scale.setScalar(s)
      const c = p.clone().divideScalar(1 - s)
      const grow = s ** -f
      this.world.scale.setScalar(grow)
      this.world.position.copy(c).multiplyScalar(1 - grow)
      this.fade(here, 1 - soft(0.5, 0.92, f))
      this.fade(next, soft(0.3, 0.75, f))
      const b = this.fit(at + 1)
      centre = a.centre.clone().lerp(b.centre, f)
      far = a.far * (b.far / a.far) ** f
    } else {
      here.root.position.set(0, 0, 0)
      here.root.scale.setScalar(1)
    }
    const back = new Vector3(Math.sin(this.turn) * Math.cos(this.tip), Math.sin(this.tip), Math.cos(this.turn) * Math.cos(this.tip))
    this.camera.position.copy(centre).addScaledVector(back, far)
    this.camera.near = Math.max(0.05, far / 60)
    this.camera.far = far * 12
    this.camera.lookAt(centre)
    this.camera.updateProjectionMatrix()
    this.renderer.render(this.scene, this.camera)
    // The names are worked out again only when the view has changed, not for each dot that moves.
    const view = [this.z, this.open, this.turn, this.tip, this.width, this.height].join()
    if (view !== this.placed) {
      this.placed = view
      this.place(f === 0 ? here : null)
    }
  }

  private fade(b: Built, by: number) {
    const mats = [...b.parts.values()].flatMap((p) => p.mats).concat([...b.wires.values()])
    for (const m of mats) {
      if (m.transparent !== by < 1) { m.transparent = by < 1; m.needsUpdate = true }
      m.opacity = by
      m.depthWrite = by > 0.5
    }
    for (const p of b.parts.values()) p.edge.opacity = (p.edge.userData.rest as number) * by
    b.dots.visible = by === 1
  }

  /** Where the names go: over the middle of each part's top. */
  private place(b: Built | null) {
    if (!b) return this.onPlace([])
    b.root.updateWorldMatrix(true, true)
    this.camera.updateMatrixWorld()
    const solid = [...b.parts.values()].map((p) => p.group)
    const ray = new Raycaster()
    const out: Spot[] = []
    for (const [id, { part, group }] of b.parts) {
      if (part.quiet) continue
      const v = (part.tilt ? new Vector3(part.x, part.y + part.h * 0.62, part.z - part.h * 0.17) : new Vector3(part.x, part.y + part.h, part.z)).applyMatrix4(group.matrixWorld).project(this.camera)
      // A name whose part is hidden behind another would point at the wrong one.
      ray.setFromCamera(new Vector2(v.x, v.y), this.camera)
      const front = ray.intersectObjects(solid, true).find((h) => (h.object as Mesh).isMesh)?.object.userData.part
      if (front && front !== id) continue
      out.push({ id, x: ((v.x + 1) / 2) * this.width, y: ((1 - v.y) / 2) * this.height })
    }
    this.onPlace(out)
  }
}
