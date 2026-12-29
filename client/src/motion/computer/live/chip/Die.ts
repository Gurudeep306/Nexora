/*
  A chip, or a board with its chips, as live 3D parts (docs/ui/live-3d.md): a part that works rises and lets light out
  round its edge, a part that is off goes dark, a drive slides out of its case, and tokens fly from part to part.
  A plate of silicon comes as one skin and is cut into blocks here, by the places in beyond/kit/scenes.ts.
  Plain three.js; LiveChip.tsx owns it and asks for the next picture while something moves.
*/
import {
  AdditiveBlending, BoxGeometry, Box3, Color, DirectionalLight, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion,
  ShaderMaterial, SphereGeometry, Vector2, Vector3, type BufferGeometry, type Camera, type Material, type Scene as World, type Texture,
} from 'three'
import type { Scene } from '../../beyond/kit/scenes.ts'
import { grainy } from '../../../three/surface.ts'
import { table } from '../../../three/table.ts'
import { inside, isPlate, type P } from './places.ts'

const LIT = new Color('#4fb4ff')
const WARM = new Color('#ffa63d')
const [LOW, HIGH, RISE] = [0.05, 0.12, 0.16]
const TRAIL = 9
const DOTS = 260
/** How far the light of a part reaches over its edge. */
const FALL = 0.45
/** How far a drive slides out of its case. */
const PULL = 2.35

interface Part {
  id: string; group: Group; box: Box3; tall: number; mats: { m: MeshStandardMaterial; color: Color; glow: Color; power: number; env: number; face: boolean }[]
  halo: Mesh<PlaneGeometry, ShaderMaterial> | null; side: number; size: Vector3; /** 1 for a part among many: together they would blind. */ small: number
  up: number; upTo: number; lit: number; litTo: number; dim: number; dimTo: number; out: number; outTo: number; tone: Color; silicon: boolean
}
export interface Mover { id: string; from: Vector3; to: Vector3; at: Vector3; t: number; arch: number; seen: number; seenTo: number; tone: Color; past: Vector3[] }

const near = (a: number, b: number) => Math.abs(a - b) < 0.002
const smooth = (t: number) => t * t * (3 - 2 * t)

export class Die {
  readonly root = new Group()
  readonly parts = new Map<string, Part>()
  readonly movers = new Map<string, Mover>()
  still = false
  wake: () => void = () => {}
  private world: World
  private key = new DirectionalLight(new Color(1, 0.96, 0.9), 2.1)
  private junk: { dispose: () => void }[] = []
  private sides: InstancedMesh | null = null
  private dots: InstancedMesh

  /** `guest`: a model of its own that stands on a part of this one. */
  constructor(world: World, scene: Scene, file: Group, small: boolean, guest?: { on: string; file: Group; at: P; scale: number }) {
    this.world = world
    const k = 10 / scene.plate[0]
    file.updateMatrixWorld(true)
    let skin: MeshStandardMaterial | null = null
    let meshes = 0
    file.traverse((o) => { if (o instanceof Mesh) { meshes++; const m = o.material as MeshStandardMaterial; if (m.map) skin = m } })
    if (meshes === 1 && skin) this.cut(scene, skin)
    else this.take(scene, file, new Matrix4().makeScale(k, k, k))
    if (guest) {
      guest.file.updateMatrixWorld(true)
      this.take(scene, guest.file, new Matrix4().makeScale(guest.scale, guest.scale, guest.scale).setPosition(...guest.at), guest.on)
    }
    for (const p of this.parts.values()) {
      if (p.silicon) continue
      p.group.updateMatrixWorld(true)
      p.box.setFromObject(p.group)
      p.box.getSize(p.size)
      if (p.id) this.halo(p)
    }

    const all = new Box3()
    for (const p of this.parts.values()) all.union(p.box)
    const t = table(34)
    t.position.y = all.min.y - 0.02
    this.junk.push(t.material, t.geometry)
    this.root.add(t)
    const half = 8.5
    this.key.position.set(-5.5, 15, 4)
    this.key.castShadow = true
    this.key.shadow.mapSize.setScalar(small ? 1024 : 2048)
    this.key.shadow.radius = 4
    this.key.shadow.normalBias = 0.016
    this.key.shadow.bias = -0.0004
    const sc = this.key.shadow.camera
    ;[sc.left, sc.right, sc.top, sc.bottom, sc.near, sc.far] = [-half, half, half, -half, 0.5, 40]
    const [ball, shine] = [new SphereGeometry(1, 10, 8), new MeshBasicMaterial({ toneMapped: false })]
    this.junk.push(ball, shine)
    this.dots = new InstancedMesh(ball, shine, DOTS)
    this.dots.frustumCulled = false
    this.dots.setColorAt(0, new Color(1, 1, 1))
    this.dots.count = 0
    this.root.add(this.dots)
    world.add(this.root, this.key, this.key.target)
  }

  private part(id: string, silicon: boolean): Part {
    let p = this.parts.get(id)
    if (p) return p
    p = { id, group: new Group(), box: new Box3(), tall: 0, mats: [], halo: null, side: -1, size: new Vector3(), small: 0, up: 0, upTo: 0, lit: 0, litTo: 0, dim: 1, dimTo: 1, out: 0, outTo: 0, tone: LIT.clone(), silicon }
    this.root.add(p.group)
    this.parts.set(id, p)
    return p
  }
  private keep(p: Part, m: MeshStandardMaterial, face = false) {
    p.mats.push({ m, color: m.color.clone(), glow: m.emissive.clone(), power: m.emissiveIntensity, env: m.envMapIntensity, face })
  }
  private skin(src: MeshStandardMaterial): MeshStandardMaterial {
    const m = new MeshPhysicalMaterial({
      map: src.map, normalMap: src.normalMap, roughnessMap: src.roughnessMap, metalnessMap: src.metalnessMap, color: src.color, roughness: src.roughness, metalness: src.metalness,
      iridescence: 0.5, iridescenceIOR: 1.5, iridescenceThicknessRange: [260, 260], envMapIntensity: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.2,
    })
    m.normalScale.copy(src.normalScale)
    for (const t of [m.map, m.normalMap, m.roughnessMap] as (Texture | null)[]) if (t) t.anisotropy = 8
    this.junk.push(m)
    return m
  }

  /** One skin becomes blocks that stand on the plate. */
  private cut(scene: Scene, src: MeshStandardMaterial) {
    const [W, D] = [scene.plate[0], scene.plate[1]]
    const k = 10 / W
    const top = (x: number, z: number, w: number, d: number) => {
      const g = new PlaneGeometry(w * k, d * k).rotateX(-Math.PI / 2)
      const [at, uv] = [g.attributes.position, g.attributes.uv]
      for (let i = 0; i < at.count; i++) uv.setXY(i, 0.5 + (x * k + at.getX(i)) / (W * k), 0.5 + (z * k + at.getZ(i)) / (D * k))
      this.junk.push(g)
      return g
    }
    const base = this.part('', true)
    const ground = new Mesh(top(0, 0, W, D), this.skin(src))
    ground.receiveShadow = true
    base.group.add(ground)
    this.keep(base, ground.material as MeshStandardMaterial, true)
    const body = new MeshStandardMaterial({ color: '#17181d', roughness: 0.24, metalness: 0.85, envMapIntensity: 0.8 })
    const cube = new BoxGeometry(1, 1, 1)
    this.junk.push(body, cube)
    const slab = new Mesh(cube, body)
    slab.scale.set(W * k + 0.16, 0.3, D * k + 0.16)
    slab.position.y = -0.153
    slab.castShadow = slab.receiveShadow = true
    base.group.add(slab)
    base.box.setFromObject(slab)

    const blocks = scene.parts.filter((q) => !isPlate(q, scene))
    const wall = new MeshStandardMaterial({ color: '#5d6472', roughness: 0.3, metalness: 0.9, envMapIntensity: 0.75 })
    this.sides = new InstancedMesh(cube, wall, blocks.length)
    this.sides.castShadow = this.sides.receiveShadow = true
    this.sides.frustumCulled = false
    this.junk.push(wall)
    this.root.add(this.sides)
    const holds = new Set(blocks.filter((q) => inside(q, scene)))
    blocks.forEach((q, i) => {
      const p = this.part(q.id, true)
      p.tall = blocks.some((r) => holds.has(r) && Math.abs(r.x - q.x) < q.w / 2 && Math.abs(r.z - q.z) < q.d / 2 && !holds.has(q)) ? LOW : HIGH
      const lid = new Mesh(top(q.x, q.z, q.w, q.d), this.skin(src))
      lid.position.set(q.x * k, p.tall + 0.001, q.z * k)
      lid.receiveShadow = true
      lid.userData.part = q.id
      p.group.add(lid)
      p.side = i
      p.size.set(q.w * k, p.tall, q.d * k)
      p.box.set(new Vector3((q.x - q.w / 2) * k, 0, (q.z - q.d / 2) * k), new Vector3((q.x + q.w / 2) * k, p.tall, (q.z + q.d / 2) * k))
      this.keep(p, lid.material as MeshStandardMaterial, true)
      this.halo(p)
      this.place(p)
    })
  }

  /** A model that comes in parts already. */
  private take(scene: Scene, file: Group, grow: Matrix4, on?: string) {
    const known = new Set(scene.parts.map((p) => p.id))
    file.traverse((o) => {
      if (!(o instanceof Mesh)) return
      const [id] = String(o.userData.name ?? o.name).split('|')
      const p = this.part(on ?? (known.has(id) ? id : ''), false)
      const src = o.material as MeshStandardMaterial
      const name = src.name.split('.')[0]
      const d = src.userData as { grain?: number; scale?: number; spread?: number }
      let m: MeshStandardMaterial
      if (name === 'die') m = this.skin(src)
      else {
        m = src.clone()
        this.junk.push(m)
        for (const t of [m.map, m.normalMap, m.roughnessMap] as (Texture | null)[]) if (t) t.anisotropy = 8
        m.emissiveIntensity = Math.min(m.emissiveIntensity, 3)
        const flat = m.map || (d.scale ?? 40) < 8 ? 0 : 0.4
        grainy(m, { grain: (d.grain ?? 0) * flat, scale: d.scale ?? 40, spread: (d.spread ?? 0) * flat })
      }
      const q = new Mesh(o.geometry as BufferGeometry, m as Material)
      q.applyMatrix4(o.matrixWorld)
      q.applyMatrix4(grow)
      q.castShadow = q.receiveShadow = true
      q.userData.part = p.id
      p.group.add(q)
      this.keep(p, m, name === 'die')
    })
  }

  /** A bright rim round a part, and the light that falls from it on its neighbours. */
  private halo(p: Part) {
    const [w, d] = [p.size.x / 2, p.size.z / 2]
    const m = new ShaderMaterial({
      uniforms: { tone: { value: new Color() }, much: { value: 0 }, half2: { value: new Vector2(w, d) }, soft: { value: Math.min(1, Math.min(w, d) / 0.45) ** 1.5 } }, transparent: true, depthWrite: false, blending: AdditiveBlending,
      vertexShader: 'varying vec2 at; void main(){ at = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 at; uniform vec3 tone; uniform float much; uniform float soft; uniform vec2 half2;
        void main(){ vec2 q = abs(at) - half2; float o = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); float px = fwidth(o);
          float rim = 1.0 - smoothstep(0.018, 0.018 + max(px * 1.5, 0.012), abs(o));
          float fall = o > 0.0 ? 0.42 * exp(-o * 9.0) : 0.16 * exp(o * 14.0);
          gl_FragColor = vec4(tone * (rim * mix(0.45, 1.5, soft) + fall * soft) * much, 1.0); }`,
    })
    const g = new PlaneGeometry(p.size.x + FALL * 2, p.size.z + FALL * 2).rotateX(-Math.PI / 2)
    this.junk.push(m, g)
    p.small = 1 - (m.uniforms.soft.value as number)
    const h = new Mesh(g, m)
    p.box.getCenter(h.position)
    h.visible = false
    h.renderOrder = 2
    this.root.add(h)
    p.halo = h
  }

  /* ---- what is asked of it */
  show(lit: string[], warm: string[], dark: string[], out: string[]) {
    for (const p of this.parts.values()) {
      if (!p.id) continue
      const hot = warm.includes(p.id)
      p.litTo = hot || lit.includes(p.id) ? 1 : 0
      if (p.litTo) p.tone.copy(hot ? WARM : LIT)
      p.dimTo = dark.includes(p.id) ? 0.16 : 1
      p.upTo = p.silicon && p.litTo ? RISE : 0
      p.outTo = out.some((o) => p.id.startsWith(o)) ? 1 : 0
      if (this.still) this.end(p)
    }
    this.wake()
  }
  tokens(list: { id: string; on: boolean; to: P; tone: string }[]) {
    const here = new Set(list.map((t) => t.id))
    for (const id of this.movers.keys()) if (!here.has(id)) this.movers.delete(id)
    for (const t of list) {
      const to = new Vector3(...t.to)
      const m = this.movers.get(t.id)
      if (!m) { this.movers.set(t.id, { id: t.id, from: to.clone(), to, at: to.clone(), t: 1, arch: 0, seen: t.on ? 1 : 0, seenTo: t.on ? 1 : 0, tone: new Color(t.tone), past: [] }); continue }
      m.tone.set(t.tone)
      m.seenTo = t.on ? 1 : 0
      if (m.to.distanceTo(to) > 0.01) {
        m.from.copy(m.at)
        m.to.copy(to)
        m.t = 0
        m.arch = Math.min(1.3, m.from.distanceTo(to) * 0.22)
      }
      if (this.still) { m.at.copy(to); m.t = 1; m.seen = m.seenTo; m.past = [] }
    }
    this.wake()
  }
  /** The top of a part as it stands now, for what lies on it. */
  lift(id: string): [y: number, z: number] {
    const p = this.parts.get(id)
    return p ? [p.silicon ? p.tall + p.up : 0, p.out * PULL] : [0, 0]
  }

  private end(p: Part) { [p.up, p.lit, p.dim, p.out] = [p.upTo, p.litTo, p.dimTo, p.outTo]; this.place(p) }
  private place(p: Part) {
    p.group.position.set(0, p.up, p.out * PULL)
    if (this.sides && p.side >= 0) {
      const c = p.box.getCenter(new Vector3())
      const h = p.tall + p.up
      this.sides.setMatrixAt(p.side, new Matrix4().compose(new Vector3(c.x, h / 2, c.z), new Quaternion(), new Vector3(p.size.x, h, p.size.z)))
      this.sides.instanceMatrix.needsUpdate = true
    }
    if (p.halo) {
      p.halo.visible = p.lit > 0.01
      p.halo.position.z = (p.box.min.z + p.box.max.z) / 2 + p.out * PULL
      p.halo.position.y = p.box.max.y + p.up + 0.012
      ;(p.halo.material.uniforms.tone.value as Color).copy(p.tone)
      p.halo.material.uniforms.much.value = p.lit
    }
    for (const q of p.mats) {
      q.m.color.copy(q.color).multiplyScalar(p.dim)
      q.m.envMapIntensity = q.env * p.dim
      const own = q.glow.r + q.glow.g + q.glow.b > 0 && !!q.power
      if (own) { q.m.emissiveIntensity = q.power * (1 - p.out); continue }
      if (q.face && !q.m.emissiveMap && p.lit > 0) { q.m.emissiveMap = q.m.map; q.m.needsUpdate = true }
      q.m.emissive.copy(p.tone)
      q.m.emissiveIntensity = p.lit * (q.face ? 1.15 - 0.55 * p.small : 0.07)
    }
  }

  /** One picture on; tells whether another is needed. */
  frame(dt: number, eye: number): boolean {
    let moving = false
    const k = (speed: number) => 1 - Math.exp(-speed * dt)
    for (const p of this.parts.values()) {
      if (p.up === p.upTo && p.lit === p.litTo && p.dim === p.dimTo && p.out === p.outTo) continue
      if (this.still || (near(p.up, p.upTo) && near(p.lit, p.litTo) && near(p.dim, p.dimTo) && near(p.out, p.outTo))) { this.end(p); continue }
      p.up += (p.upTo - p.up) * k(11)
      p.lit += (p.litTo - p.lit) * k(11)
      p.dim += (p.dimTo - p.dim) * k(9)
      p.out += (p.outTo - p.out) * k(5)
      this.place(p)
      moving = true
    }
    let n = 0
    const m4 = new Matrix4()
    for (const m of this.movers.values()) {
      if (m.t < 1) {
        m.t = Math.min(1, m.t + dt / 0.5)
        const t = smooth(m.t)
        m.at.lerpVectors(m.from, m.to, t).y += m.arch * 4 * t * (1 - t)
        m.past.unshift(m.at.clone())
        moving = true
      } else if (m.past.length) { m.past.pop(); moving = true }
      if (m.past.length > TRAIL) m.past.length = TRAIL
      if (m.seen !== m.seenTo) { m.seen = near(m.seen, m.seenTo) ? m.seenTo : m.seen + (m.seenTo - m.seen) * k(9); moving = true }
      // The light it leaves behind.
      for (let i = 1; i < m.past.length && n < DOTS; i++) {
        const s = eye * 0.0052 * (1 - i / TRAIL) * m.seen
        this.dots.setMatrixAt(n, m4.makeScale(s, s, s).setPosition(m.past[i]))
        this.dots.setColorAt(n++, m.tone)
      }
    }
    this.dots.count = n
    this.dots.instanceMatrix.needsUpdate = true
    if (this.dots.instanceColor) this.dots.instanceColor.needsUpdate = true
    return moving
  }

  /** A place in pixels of the stage, or null where it is not seen. */
  static seen(at: Vector3, camera: Camera, w: number, h: number): [number, number] | null {
    const v = at.clone().project(camera)
    return v.z > 1 || Math.abs(v.x) > 1.02 || Math.abs(v.y) > 1.02 ? null : [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h]
  }

  dispose() {
    this.world.remove(this.root, this.key, this.key.target)
    this.key.dispose()
    this.dots.dispose()
    this.sides?.dispose()
    for (const j of this.junk) j.dispose()
  }
}
