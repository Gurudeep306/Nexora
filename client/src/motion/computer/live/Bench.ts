/*
  One thing on the bench (things.ts): its parts as separate pieces that move, light up and step back, and the small
  lights that run between them. Plain three.js; Thing.tsx owns it and asks for the next picture while something moves.
*/
import {
  AdditiveBlending, Box3, BoxGeometry, Color, DirectionalLight, DoubleSide, Group, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  SphereGeometry, Vector3, type BufferGeometry, type Camera, type Material, type Object3D, type Scene, type Texture,
} from 'three'
import { grainy } from '../../three/surface.ts'
import { isOf, type Pose, type Step, type Thing, type Tone, type Vec, type Way } from './things.ts'

export const TONES: Record<Tone, string> = { signal: '#4fb4ff', heat: '#ffa24a', bad: '#ff5f57', good: '#5fd39a', light: '#b58cff' }
const DOTS = 220
/** Surfaces that carry the picture of a chip, whose thin layers play in colours. */
const FACE = /^(die|gpu|dram|based|cores\d|io|cache|wafer|plate|interposer)$/

interface Piece {
  id: string; group: Group; inner: Group; box: Box3; mats: { m: MeshStandardMaterial; color: Color; glow: Color; power: number; env: number; clear: boolean }[]
  move: Vector3; moveTo: Vector3; turn: number; turnTo: number; axis: 'x' | 'y' | 'z'; about: Vector3
  lit: number; litTo: number; tone: Color; dim: number; dimTo: number; seen: number; seenTo: number
}
export interface Spot { id: string; x: number; y: number }

const near = (a: number, b: number) => Math.abs(a - b) < 0.0015

export class Bench {
  readonly root = new Group()
  readonly pieces = new Map<string, Piece>()
  wake: () => void = () => {}
  still = false
  private scene: Scene
  private thing: Thing
  private key = new DirectionalLight(new Color(1, 0.96, 0.9), 2.3)
  private junk: { dispose: () => void }[] = []
  private dots: InstancedMesh
  private ways: { line: Vector3[]; long: number; color: Color }[] = []
  private time = 0
  /** How far the reader looks from: the small lights keep their size on the screen. */
  private eye = 0
  private apart = false
  private step: Step | null = null
  private picked: string | null = null

  constructor(scene: Scene, thing: Thing, file: Group) {
    this.scene = scene
    this.thing = thing
    file.updateMatrixWorld(true)
    file.traverse((o) => {
      if (!(o instanceof Mesh)) return
      const [id, surface] = String(o.userData.name ?? o.name).split('|')
      const p = this.piece(id)
      const mat = this.look(o.material as Material)
      const m = new Mesh(o.geometry as BufferGeometry, mat)
      m.applyMatrix4(o.matrixWorld)
      const see = mat.transparent
      m.castShadow = !see && surface !== 'laser' && surface !== 'print'
      m.receiveShadow = !see
      m.userData.piece = id
      p.inner.add(m)
      p.mats.push({ m: mat, color: mat.color.clone(), glow: mat.emissive.clone(), power: mat.emissiveIntensity, env: mat.envMapIntensity, clear: see })
    })
    const all = new Box3()
    for (const p of this.pieces.values()) { p.box.setFromObject(p.inner); all.union(p.box) }
    scene.add(this.root)

    if (thing.table !== false) {
      // The table ends in the dark of the room, without an edge.
      const m = new MeshStandardMaterial({ color: new Color(0.010, 0.011, 0.014), roughness: 0.66, envMapIntensity: 0.55, transparent: true, depthWrite: false })
      const reach = (thing.view.far * 1.9).toFixed(1)
      m.onBeforeCompile = (q) => {
        q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFar;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFar = position.xz;')
        q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFar;').replace('#include <opaque_fragment>', `diffuseColor.a *= 1.0 - smoothstep(${reach} * 0.35, ${reach}, length(vFar));\n#include <opaque_fragment>`)
      }
      m.customProgramCacheKey = () => `table ${reach}`
      const g = new BoxGeometry(160, 0.02, 160)
      const t = new Mesh(g, m)
      all.getCenter(t.position).y = all.min.y - 0.02
      t.receiveShadow = true
      t.renderOrder = -1
      this.junk.push(m, g)
      this.root.add(t)
    }
    const size = all.getSize(new Vector3())
    const half = Math.min(22, size.length() / 2 + 2)
    const mid = all.getCenter(new Vector3())
    this.key.position.copy(mid).addScaledVector(new Vector3(-0.5, 1, thing.table === false ? 1.1 : 0.12).normalize(), half * 2.2)
    this.key.target.position.copy(mid)
    this.key.castShadow = true
    this.key.shadow.mapSize.setScalar(2048)
    this.key.shadow.radius = 5
    this.key.shadow.normalBias = half * 0.002
    this.key.shadow.bias = -0.0004
    const sc = this.key.shadow.camera
    ;[sc.left, sc.right, sc.top, sc.bottom, sc.near, sc.far] = [-half, half, half, -half, 0.5, half * 5]
    scene.add(this.key, this.key.target)

    const [ball, shine] = [new SphereGeometry(1, 12, 8), new MeshBasicMaterial({ toneMapped: false })]
    this.junk.push(ball, shine)
    this.dots = new InstancedMesh(ball, shine, DOTS)
    this.dots.frustumCulled = false
    this.dots.count = 0
    this.dots.setColorAt(0, new Color(1, 1, 1))
    this.root.add(this.dots)
    this.aim(true)
  }

  private piece(id: string): Piece {
    let p = this.pieces.get(id)
    if (p) return p
    const [group, inner] = [new Group(), new Group()]
    group.add(inner)
    this.root.add(group)
    p = { id, group, inner, box: new Box3(), mats: [], move: new Vector3(), moveTo: new Vector3(), turn: 0, turnTo: 0, axis: 'z', about: new Vector3(), lit: 0, litTo: 0, tone: new Color(TONES.signal), dim: 1, dimTo: 1, seen: 1, seenTo: 1 }
    this.pieces.set(id, p)
    return p
  }

  /** Every piece has its own surfaces, since each lights up by itself. */
  private look(src: Material): MeshStandardMaterial {
    const d = src.userData as { grain?: number; scale?: number; spread?: number }
    const name = src.name.split('.')[0]
    if (name === 'bulb' || name === 'getter') {
      const glass = new MeshPhysicalMaterial({ color: name === 'bulb' ? '#dfe8f2' : '#8a8d93', roughness: 0.04, metalness: name === 'bulb' ? 0 : 0.9, transparent: true, opacity: name === 'bulb' ? 0.13 : 0.62, depthWrite: false, side: DoubleSide })
      this.junk.push(glass)
      return glass
    }
    const m = (src as MeshStandardMaterial).clone()
    this.junk.push(m)
    for (const t of [m.map, m.normalMap, m.roughnessMap] as (Texture | null)[]) if (t) t.anisotropy = 8
    if (name === 'light' || name === 'laser' && m.transparent || name === 'fire') {
      m.color.set(0, 0, 0)
      m.emissive.set(name === 'laser' ? '#ff3a1a' : name === 'fire' ? '#d9c2ff' : '#8f6bff')
      m.emissiveIntensity = name === 'fire' ? 5 : 1.5
      m.transparent = true
      m.opacity = name === 'fire' ? 1 : name === 'laser' ? 0.6 : 0.26
      m.depthWrite = false
      m.blending = AdditiveBlending
      m.side = DoubleSide
      return m
    }
    m.emissiveIntensity = Math.min(m.emissiveIntensity, name.startsWith('door') ? 2.4 : 3)
    if (name === 'rule') m.color.multiplyScalar(0.45)
    if (name === 'dial') { m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -8 }
    if (FACE.test(name) && m.map && m instanceof MeshPhysicalMaterial) {
      m.iridescence = 0.55
      m.iridescenceIOR = 1.5
      m.iridescenceThicknessRange = [260, 260]
      m.envMapIntensity = 0.65
      m.roughness = Math.max(0.32, m.roughness * 0.9)
    }
    const flat = m.map || (d.scale ?? 40) < 8 ? 0 : 0.4
    return grainy(m, { grain: (d.grain ?? 0) * flat, scale: d.scale ?? 40, spread: (d.spread ?? 0) * flat })
  }

  /* ---- what is asked of it */
  show(step: Step | null, apart: boolean, picked: string | null) {
    this.step = step
    this.apart = apart
    this.picked = picked
    this.aim(this.still)
    const ways = !picked && !apart ? step?.ways ?? [] : []
    this.ways = ways.map((w) => this.lay(w, step?.tone))
    this.time = 0
    this.wake()
  }

  private aim(now: boolean) {
    const { thing, step, picked } = this
    const lit = this.apart ? [] : step?.lit ?? []
    for (const p of this.pieces.values()) {
      const [kind, k] = p.id.split('~')
      const home = thing.home?.[p.id] ?? thing.home?.[kind]
      p.moveTo.set(...(home ?? [0, 0, 0]))
      const away = thing.apart?.[p.id] ?? thing.apart?.[kind]
      if (this.apart && away) p.moveTo.set(...(typeof away === 'function' ? away(Number(k ?? 0)) : away))
      let pose: Pose | undefined
      if (!this.apart) for (const [name, q] of Object.entries(step?.pose ?? {})) if (isOf(p.id, name)) pose = q
      if (pose?.move) p.moveTo.add(new Vector3(...pose.move))
      p.turnTo = pose?.turn ?? 0
      if (pose?.about) { p.about.set(...pose.about); p.axis = pose.axis ?? 'z' }
      const on = lit.some((l) => isOf(p.id, l))
      p.litTo = picked ? (isOf(p.id, picked) ? 0.3 : 0) : on ? 1 : 0
      if (p.litTo) p.tone.set(picked ? '#ffffff' : TONES[step?.tone ?? 'signal'])
      p.dimTo = picked && !isOf(p.id, picked) ? 0.22 : lit.length && !on && !picked && !step?.show ? 0.62 : 1
      const hides = thing.hidden?.some((h) => isOf(p.id, h))
      p.seenTo = hides && !step?.show?.some((h) => isOf(p.id, h)) ? 0 : 1
      if (now) { p.move.copy(p.moveTo); p.turn = p.turnTo; p.lit = p.litTo; p.dim = p.dimTo; p.seen = p.seenTo; this.place(p) }
    }
  }

  private place(p: Piece) {
    p.group.position.copy(p.move)
    if (p.turn || p.turnTo) {
      p.group.position.add(p.about)
      p.inner.position.copy(p.about).negate()
    } else p.inner.position.set(0, 0, 0)
    p.group.rotation.set(0, 0, 0)
    p.group.rotation[p.axis] = p.turn
    p.group.visible = p.seen > 0.01
    for (const q of p.mats) {
      q.m.color.copy(q.color).multiplyScalar(p.dim)
      q.m.envMapIntensity = q.env * p.dim
      if (q.clear) { q.m.emissiveIntensity = q.power * p.seen * (this.picked ? Math.max(0.4, p.dim) : 1); continue }
      const own = q.glow.r + q.glow.g + q.glow.b > 0 && !!q.power
      if (own) q.m.emissiveIntensity = q.power * p.dim * (1 + p.lit * 0.6)
      else {
        // A face with a picture glows in its own pattern, everything else in one quiet tone.
        if (q.m.map && !q.m.emissiveMap && p.lit > 0) { q.m.emissiveMap = q.m.map; q.m.needsUpdate = true }
        q.m.emissive.copy(p.tone)
        q.m.emissiveIntensity = p.lit * (q.m.map ? 0.85 : 0.07)
      }
    }
  }

  /** The middle of a part as it stands now. */
  centre(name: string, to = new Vector3()): Vector3 {
    const box = this.boxOf(name)
    return box ? box.getCenter(to) : to
  }
  boxOf(name: string): Box3 | null {
    const box = new Box3()
    for (const p of this.pieces.values()) if (isOf(p.id, name)) box.union(p.box.clone().translate(p.moveTo))
    return box.isEmpty() ? null : box
  }

  private lay(w: Way, tone: Tone = 'signal') {
    const spots = w.by.map((q) => {
      if (Array.isArray(q)) return new Vector3(...(q as Vec))
      const b = this.boxOf(q)
      const c = b?.getCenter(new Vector3()) ?? new Vector3()
      if (b) c.y = b.max.y + 0.12
      return c
    })
    const line: Vector3[] = []
    for (let i = 0; i + 1 < spots.length; i++) {
      const [a, b] = [spots[i], spots[i + 1]]
      const free = !Array.isArray(w.by[i]) && !Array.isArray(w.by[i + 1])
      const arch = w.arch !== undefined ? w.arch * 2 : free ? Math.min(0.9, a.distanceTo(b) * 0.12) : 0
      for (let j = i ? 1 : 0; j <= 16; j++) {
        const t = j / 16
        const p = a.clone().lerp(b, t)
        p.y += arch * 4 * t * (1 - t)
        line.push(p)
      }
    }
    let long = 0
    for (let i = 1; i < line.length; i++) long += line[i].distanceTo(line[i - 1])
    return { line, long, color: new Color(TONES[w.tone ?? tone]).multiplyScalar(1.7) }
  }

  private run() {
    let n = 0
    const m = new Matrix4()
    const size = Math.min(this.eye, this.thing.view.far) * 0.0042
    const gap = this.thing.view.far * 0.05
    for (const w of this.ways) {
      const count = Math.max(2, Math.min(26, Math.round(w.long / gap)))
      for (let k = 0; k < count && n < DOTS; k++) {
        const t = (k / count + (this.still ? 0.5 / count : this.time * 0.09 * (this.thing.view.far / Math.max(3, w.long)) ** 0.6)) % 1
        let left = t * w.long
        let i = 1
        while (i < w.line.length - 1 && left > w.line[i].distanceTo(w.line[i - 1])) { left -= w.line[i].distanceTo(w.line[i - 1]); i++ }
        const leg = w.line[i].distanceTo(w.line[i - 1]) || 1
        const at = w.line[i - 1].clone().lerp(w.line[i], Math.min(1, left / leg))
        const s = size * Math.min(1, t * 8, (1 - t) * 8)
        m.makeScale(s, s, s).setPosition(at)
        this.dots.setMatrixAt(n, m)
        this.dots.setColorAt(n, w.color)
        n++
      }
    }
    this.dots.count = n
    this.dots.instanceMatrix.needsUpdate = true
    if (this.dots.instanceColor) this.dots.instanceColor.needsUpdate = true
  }

  /** One picture on; tells whether another is needed. */
  frame(dt: number, eye = this.thing.view.far): boolean {
    this.eye = eye
    let moving = false
    this.time += dt
    const k = (speed: number) => (this.still ? 1 : 1 - Math.exp(-speed * dt))
    for (const p of this.pieces.values()) {
      const calm = near(p.move.distanceTo(p.moveTo), 0) && near(p.turn, p.turnTo) && near(p.lit, p.litTo) && near(p.dim, p.dimTo) && near(p.seen, p.seenTo)
      if (calm) { if (p.move.equals(p.moveTo) && p.turn === p.turnTo && p.lit === p.litTo && p.dim === p.dimTo && p.seen === p.seenTo) continue; p.move.copy(p.moveTo); p.turn = p.turnTo; p.lit = p.litTo; p.dim = p.dimTo; p.seen = p.seenTo; this.place(p); continue }
      p.move.lerp(p.moveTo, k(5))
      p.turn = MathUtils.lerp(p.turn, p.turnTo, k(4))
      p.lit = MathUtils.lerp(p.lit, p.litTo, k(7))
      p.dim = MathUtils.lerp(p.dim, p.dimTo, k(7))
      p.seen = MathUtils.lerp(p.seen, p.seenTo, k(8))
      this.place(p)
      moving = true
    }
    this.run()
    return moving || (this.ways.length > 0 && !this.still)
  }

  /** Where the names stand: over the top of each part, in pixels. */
  spots(ids: string[], camera: Camera, w: number, h: number): Spot[] {
    const v = new Vector3()
    return ids.flatMap((id) => {
      const pin = this.thing.pins?.[id]
      if (Array.isArray(pin)) {
        v.set(...pin)
        for (const p of this.pieces.values()) if (isOf(p.id, id)) { v.add(p.move); break }
      } else {
        const box = this.boxOf(pin ?? id)
        if (!box) return []
        box.getCenter(v)
        v.y = box.max.y
      }
      v.project(camera)
      return v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1 ? [] : [{ id, x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h }]
    })
  }

  static pieceOf(o: Object3D): string { return String(o.userData.piece ?? '') }

  dispose() {
    this.scene.remove(this.root, this.key, this.key.target)
    this.key.dispose()
    this.dots.dispose()
    for (const j of this.junk) j.dispose()
  }
}
