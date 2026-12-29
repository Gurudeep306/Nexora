/*
  An open hard disk (10-01, 10-02). The motor turns all the time; the arm, the wait and the reading follow the times of
  rules/reads.ts, slowed down 360 times. The plates can be pulled apart to look between them.
*/
import {
  CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, RingGeometry, Shape,
  SphereGeometry, SRGBColorSpace, TubeGeometry, Vector3, type BufferGeometry, type Material, type Object3D, type Scene,
} from 'three'
import { armTurn, DRIVE } from '../../rules/disk.ts'
import { at, LAB, plan, TURN, type Leg, type Spot } from '../../rules/reads.ts'
import { Works } from './Works.ts'

/** Seconds on the screen for one turn. */
const ROUND = 3
const DEG = Math.PI / 180
const [W, D] = DRIVE.size
const HUB = new Vector3(DRIVE.hub[0] - W / 2, 0, DRIVE.hub[1] - D / 2)
const PIVOT = new Vector3(DRIVE.pivot[0] - W / 2, 0, DRIVE.pivot[1] - D / 2)
const PLATES = LAB.surfaces / 2
const THICK = 0.09
const HALF = 0.14
const smooth = (t: number) => t * t * (3 - 2 * t)
const flat = (g: BufferGeometry) => g.rotateX(-Math.PI / 2)

/** A rectangle with round corners about the middle; y is away from the reader. */
function plate(w: number, d: number, r: number): Shape {
  const s = new Shape()
  const [x, y] = [w / 2, d / 2]
  s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y).lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y)
  return s
}
/** The tracks and sectors as fine marks. On a real platter nothing can be seen. */
function marks(): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const g = c.getContext('2d')
  if (!g) return c
  const k = 512 / 4.7
  g.fillStyle = '#d3d7de'
  g.fillRect(0, 0, 1024, 1024)
  g.translate(512, 512)
  for (let i = 0; i < LAB.tracks; i++) {
    g.beginPath(); g.arc(0, 0, at(i) * k, 0, 7)
    g.lineWidth = HALF * 2 * k; g.strokeStyle = '#aab2bf'; g.stroke()
  }
  g.strokeStyle = '#d3d7de'; g.lineWidth = 5
  for (let s = 0; s < LAB.sectors; s++) { const a = s * (360 / LAB.sectors) * DEG; g.beginPath(); g.moveTo(1.7 * k * Math.sin(a), -1.7 * k * Math.cos(a)); g.lineTo(4.5 * k * Math.sin(a), -4.5 * k * Math.cos(a)); g.stroke() }
  return c
}

export type Phase = 'seek' | 'wait' | 'read' | 'done'
const BITS = 26
export class Disk extends Works {
  /** Told whenever another piece of the job begins. */
  tell: (leg: number, phase: Phase) => void = () => {}
  /** ms since the disk was switched on. */
  private clock = 0
  private begun = 0
  private legs: Leg[] = []
  private said = ''
  private arm = 0
  private open = 0
  private openTo = 0
  private spin: Group[] = []
  private comb = new Group()
  private arms: Group[] = []
  private post: Mesh
  private axle: Mesh
  private lights: { mesh: Mesh; mat: MeshBasicMaterial; leg: number }[] = []
  private bits: InstancedMesh
  private way: CatmullRomCurve3
  private things: { dispose: () => void }[] = []

  constructor(world: Scene, small: boolean) {
    super(world, new Group(), small, 11, 0, 0.5)
    const own = <T extends { dispose: () => void }>(t: T) => { this.junk.push(t); return t }
    const skin = (color: string, roughness: number, metalness: number, clearcoat = 0) => own(new MeshPhysicalMaterial({ color, roughness, metalness, clearcoat, envMapIntensity: 0.7 }))
    const [alu, dark, steel, black, green, copper, flex] = [skin('#9aa0a8', 0.42, 0.85), skin('#4c525b', 0.45, 0.8), skin('#c3c8cf', 0.22, 0.95), skin('#15171b', 0.45, 0.1), skin('#12452f', 0.35, 0.1, 0.6), skin('#d98350', 0.34, 0.85), skin('#c0722a', 0.4, 0.1, 0.4)]
    const put = (g: BufferGeometry, m: Material, [x, y, z]: [number, number, number], to: Object3D = this.root) => { const o = new Mesh(own(g), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o }
    const solid = (s: Shape, h: number, bevel = 0.05) => flat(new ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 48 })).translate(0, bevel, 0)
    const can = (r: number, h: number, n = 64) => new CylinderGeometry(r, r, h, n).translate(0, h / 2, 0)

    // The case: a floor, and a wall whose inside is the round of the platters joined to the room of the arm.
    put(solid(plate(W, D, 0.5), 0.5), alu, [0, 0, 0])
    const wall = plate(W, D, 0.5)
    const inside = new Shape()
    const r = 4.88
    const cut = Math.sqrt(r * r - 9)
    const [low, high, side] = [-6.75, -HUB.z - 3, 4.6]
    const edge = Math.atan2(-3, cut)
    inside.moveTo(-side + 0.5, low).lineTo(side - 0.5, low).quadraticCurveTo(side, low, side, low + 0.5).lineTo(side, high).lineTo(cut, high).absarc(HUB.x, -HUB.z, r, edge, Math.PI - edge, false)
    inside.lineTo(-side, high).lineTo(-side, low + 0.5).quadraticCurveTo(-side, low, -side + 0.5, low)
    wall.holes.push(inside)
    put(solid(wall, 1.6), alu, [0, 0.45, 0])
    for (const [x, z] of [[-4.7, -6.95], [4.7, -6.95], [-4.75, 1.35], [4.75, 1.35], [-4.7, 6.95], [4.7, 6.95]] as const) { put(can(0.15, 0.06, 24), steel, [x, 2.04, z]); put(can(0.07, 0.02, 6), black, [x, 2.095, z]) }
    // The electronics, the magnet of the arm and the flat cable.
    put(solid(plate(3.3, 3.2, 0.2), 0.12, 0.02), green, [-2.5, 0.52, 4.6])
    put(solid(plate(1.3, 1.3, 0.06), 0.16, 0.02), black, [-2.8, 0.63, 4.4])
    for (let i = 0; i < 5; i++) put(solid(plate(0.3, 0.16, 0.03), 0.1, 0.01), steel, [-1.35, 0.63, 3.6 + i * 0.4])
    put(solid(plate(3.1, 1.6, 0.35), 0.4), steel, [2.7, 0.52, 5.85])
    this.way = new CatmullRomCurve3([new Vector3(PIVOT.x - 0.6, 1.15, PIVOT.z), new Vector3(1.3, 1.05, 3.3), new Vector3(0.1, 0.9, 3.5), new Vector3(-0.9, 0.78, 4.1), new Vector3(-2.2, 0.82, 4.4)])
    put(new TubeGeometry(this.way, 40, 0.13, 8).scale(1, 0.5, 1).translate(0, 0.45, 0), flex, [0, 0, 0])

    const map = own(new CanvasTexture(marks()))
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 8
    const mirror = own(new MeshPhysicalMaterial({ map, color: '#aeb6c2', roughness: 0.2, metalness: 0.92, envMapIntensity: 0.85, side: DoubleSide }))
    const face = own(flat(new RingGeometry(1.2, 4.7, 160, 1)))
    const rim = own(new CylinderGeometry(4.7, 4.7, THICK, 160, 1, true))
    for (let k = 0; k < PLATES; k++) {
      const g = new Group()
      g.position.set(HUB.x, 0, HUB.z)
      for (const y of [THICK / 2, -THICK / 2]) { const f = new Mesh(face, mirror); f.position.y = y; f.receiveShadow = true; f.castShadow = y > 0; g.add(f) }
      g.add(new Mesh(rim, steel))
      this.spin.push(g)
      this.root.add(g)
    }
    // The clamp turns with the uppermost plate.
    put(can(1.28, 0.14), alu, [0, THICK / 2, 0], this.spin[0])
    for (let i = 0; i < 6; i++) { const a = i * 60 * DEG; put(can(0.17, 0.05, 24), steel, [0.92 * Math.cos(a), THICK / 2 + 0.14, 0.92 * Math.sin(a)], this.spin[0]); put(can(0.08, 0.02, 6), black, [0.92 * Math.cos(a), THICK / 2 + 0.185, 0.92 * Math.sin(a)], this.spin[0]) }
    this.axle = put(can(1.05, 1), steel, [HUB.x, 0.5, HUB.z])
    // Where a finger can choose a place: every sector of the uppermost surface.
    const none = own(new MeshBasicMaterial({ colorWrite: false, depthWrite: false }))
    for (let c = 0; c < LAB.tracks; c++) for (let s = 0; s < LAB.sectors; s++) {
      const m = new Mesh(own(this.piece(c, s, 0.17)), none)
      m.position.y = THICK / 2 + 0.01
      m.userData.part = `${c},${s}`
      this.spin[0].add(m)
    }

    // The arm: one post, a finger for every surface, and the coil that turns them all.
    this.comb.position.set(PIVOT.x, 0, PIVOT.z)
    this.root.add(this.comb)
    this.post = put(can(0.6, 1), steel, [0, 0.5, 0], this.comb)
    const finger = new Shape()
    finger.moveTo(-0.5, 0).lineTo(-0.24, DRIVE.arm * 0.55).lineTo(-0.09, DRIVE.arm).lineTo(0.09, DRIVE.arm).lineTo(0.24, DRIVE.arm * 0.55).lineTo(0.5, 0).lineTo(-0.5, 0)
    const [beam, tip] = [own(solid(finger, 0.05, 0.01)), own(solid(plate(0.26, 0.34, 0.04), 0.07, 0.01))]
    for (let h = 0; h < LAB.surfaces; h++) {
      const g = new Group()
      const b = new Mesh(beam, dark)
      const t = new Mesh(tip, black)
      t.position.set(0, h % 2 ? 0.03 : -0.05, -DRIVE.arm)
      b.castShadow = t.castShadow = true
      g.add(b, t)
      this.arms.push(g)
      this.comb.add(g)
    }
    const coil = new Shape()
    coil.moveTo(-0.6, -0.3).lineTo(-1.05, -1.6).lineTo(0, -1.95).lineTo(1.05, -1.6).lineTo(0.6, -0.3).lineTo(-0.6, -0.3)
    put(solid(coil, 0.16, 0.03), copper, [0, 1.05, 0], this.comb)

    const [ball, shine] = [own(new SphereGeometry(0.075, 10, 8)), own(new MeshBasicMaterial({ color: new Color('#ffd08a').multiplyScalar(1.5), toneMapped: false }))]
    this.bits = own(new InstancedMesh(ball, shine, BITS))
    this.bits.frustumCulled = false
    this.bits.count = 0
    this.root.add(this.bits)
    this.place()
  }

  /** One sector of one track, lying flat. */
  private piece(c: number, s: number, half = HALF) {
    const one = (360 / LAB.sectors) * DEG
    return flat(new RingGeometry(at(c) - half, at(c) + half, 24, 1, Math.PI / 2 - (s + 1) * one + 0.02, one - 0.04))
  }
  private get turned() { return (360 * this.clock) / TURN }

  /** Starts a job and tells how long each piece of it will take. */
  go(list: Spot[]): Leg[] {
    this.legs = plan(list, Math.round(this.arm), this.turned % 360)
    this.begun = this.clock
    this.said = ''
    for (const l of this.lights) l.mesh.removeFromParent()
    for (const t of this.things) t.dispose()
    this.things = []
    this.lights = this.legs.map((l, leg) => {
      const mat = new MeshBasicMaterial({ transparent: true, side: DoubleSide, depthWrite: false, toneMapped: false })
      const g = this.piece(l.c, l.s)
      const mesh = new Mesh(g, mat)
      mesh.position.y = (l.h % 2 ? -1 : 1) * (THICK / 2 + 0.006)
      this.spin[l.h >> 1].add(mesh)
      this.things.push(mat, g)
      return { mesh, mat, leg }
    })
    if (this.still) {
      const last = this.legs[this.legs.length - 1]
      this.clock += last.start + last.seek + last.wait + last.read / 2
      this.begun = -1e9
      this.arm = last.c
    }
    this.wake()
    return this.legs
  }
  apart(yes: boolean) {
    this.openTo = yes ? 1 : 0
    if (this.still) this.open = this.openTo
    this.wake()
  }

  private y(k: number) { const o = smooth(this.open); return MathUtils.lerp(1.8 - k * 0.33, 2.9 + (PLATES - 1 - k) * 1.55, o) }
  /** The piece of the job that is going on, and how much of it is done. */
  private now(): { leg: number; phase: Phase; share: number } {
    const e = this.clock - this.begun
    for (const [leg, l] of this.legs.entries()) {
      let t = e - l.start
      for (const phase of ['seek', 'wait', 'read'] as const) { if (t < l[phase]) return { leg, phase, share: t / l[phase] }; t -= l[phase] }
    }
    return { leg: this.legs.length - 1, phase: 'done', share: 1 }
  }

  private place() {
    const n = this.legs.length ? this.now() : null
    const leg = n && this.legs[n.leg]
    if (leg) this.arm = n.phase === 'seek' ? leg.from + (leg.c - leg.from) * smooth(Math.max(0, n.share)) : leg.c
    this.spin.forEach((g, k) => { g.position.y = this.y(k); g.rotation.y = this.turned * DEG })
    this.comb.rotation.y = -armTurn(at(this.arm)) * DEG
    const far = MathUtils.lerp(0.1, 0.2, smooth(this.open))
    this.arms.forEach((g, h) => { g.position.y = this.y(h >> 1) + (h % 2 ? -far - 0.05 : far) })
    this.post.scale.y = this.y(0) + 0.35 - 0.5
    this.axle.scale.y = this.y(0) - 0.5
    for (const l of this.lights) {
      const over = !n || n.phase === 'done' || l.leg < n.leg
      const here = !over && l.leg === n.leg
      l.mat.color.set(over ? '#4aa3ff' : here && n.phase === 'read' ? '#ffc35c' : '#2f7fe0').multiplyScalar(over || (here && n.phase === 'read') ? 1.35 : 1)
      l.mat.opacity = over ? 0.85 : here ? 0.95 : 0.45
    }
    this.run(n, leg ?? null)
    if (n && `${n.leg} ${n.phase}` !== this.said) { this.said = `${n.leg} ${n.phase}`; this.tell(n.leg, n.phase) }
  }

  /** The bits that were read run along the arm and the cable to the electronics. */
  private run(n: { leg: number; phase: Phase; share: number } | null, leg: Leg | null) {
    const m = new Matrix4()
    let k = 0
    if (n && leg && n.phase === 'read') for (let i = 0; i < BITS; i++) {
      const t = n.share * 2.4 - i * 0.06
      if (t < 0 || t > 1) continue
      const p = new Vector3()
      if (t < 0.5) p.set(0, this.arms[leg.h].position.y + 0.1, -DRIVE.arm * (1 - t * 2)).applyAxisAngle(new Vector3(0, 1, 0), this.comb.rotation.y).add(PIVOT)
      else {
        this.way.getPoint((t - 0.5) * 2, p)
        p.y += 0.18 + (this.arms[leg.h].position.y - 1.15) * Math.max(0, 1 - (t - 0.5) * 8)
      }
      this.bits.setMatrixAt(k++, m.makeTranslation(p.x, p.y, p.z))
    }
    this.bits.count = k
    this.bits.instanceMatrix.needsUpdate = true
  }

  frame(dt: number): boolean {
    if (!this.still) this.clock += (dt * TURN) / ROUND
    if (this.open !== this.openTo) { const s = dt / 1.1; this.open = this.still || Math.abs(this.openTo - this.open) <= s ? this.openTo : this.open + Math.sign(this.openTo - this.open) * s }
    this.place()
    // The motor never stops.
    return !this.still
  }

  spot(key: string, to: Vector3): Vector3 | null {
    const n = this.legs.length ? this.now() : null
    const leg = n && this.legs[n.leg]
    if (key === 'head') {
      const h = leg?.h ?? 0
      return to.set(0, this.arms[h].position.y + 0.1, -DRIVE.arm * 0.62).applyAxisAngle(new Vector3(0, 1, 0), this.comb.rotation.y).add(PIVOT)
    }
    if (key === 'sector' && leg && (this.open > 0.9 || leg.h === 0)) {
      const a = ((leg.s + 0.5) * (360 / LAB.sectors) - this.turned) * DEG
      return to.set(HUB.x + at(leg.c) * Math.sin(a), this.y(leg.h >> 1) + 0.35, HUB.z - at(leg.c) * Math.cos(a))
    }
    return null
  }
  override dispose() { for (const t of this.things) t.dispose(); super.dispose() }
}
