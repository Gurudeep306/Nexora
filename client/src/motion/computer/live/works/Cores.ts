/*
  Sixteen magnetic rings on their wires. Current runs along a row and a column as small lights; the ring where they
  cross turns its magnetism over, the others on the two wires only stir; a pulse leaves along the sense wire.
*/
import { Color, ConeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, SphereGeometry, TorusGeometry, Vector3, type MeshStandardMaterial, type Scene } from 'three'
import { Works } from './Works.ts'

export type Bit = 0 | 1
export interface Drive { row: number; col: number; /** 1 pushes towards 1, -1 towards 0. */ way: 1 | -1; pulse: boolean }
const G = 2
const place = (i: number) => (i - 1.5) * G
const TONE = [new Color('#8fa6c6'), new Color('#ffb84d')]
const WIRE = new Color('#2f8dff')
const PULSE = new Color('#ffb84d')
/** The way a ring faces, as the model has it. */
const FACE = new Vector3(0.6355, 0.4384, 0.6355).normalize()
const DOTS = 40
const LONG = 10.2

/** The sense wire runs aslant through every ring; the same places as in scripts/coa/parts/models_old.py. */
export function senseWay(): { line: Vector3[]; at: number[][] } {
  const p = (x: number, y: number, z: number) => new Vector3(x, z, -y)
  const line = [p(-3.13, -5, 0.2)]
  const at = [0, 1, 2, 3].map(() => [0, 0, 0, 0])
  for (let c = 0; c < 4; c++) {
    const d = c % 2 ? -1 : 1
    line.push(p(place(c) - 0.13, d * (-3 - 0.9), 0.05))
    for (let j = 0; j < 4; j++) {
      const y = d * place(j)
      at[Math.round(1.5 - y / G)][c] = line.length
      line.push(p(place(c) + (j % 2 ? 0.13 : -0.13), y, 0.06))
    }
    line.push(p(place(c) + 0.13, d * (3 + 0.9), 0.05))
  }
  line.push(p(3.4, -5, 0.2))
  return { line, at }
}

interface Ring { bit: Bit; arrows: [Group, Group]; mats: MeshStandardMaterial[]; t: number; hit: number; stir: number }
export class Cores extends Works {
  private rings: Ring[][]
  private wires: { row: MeshStandardMaterial[][]; col: MeshStandardMaterial[][]; sense: MeshStandardMaterial[] }
  private glow = { row: [0, 0, 0, 0], col: [0, 0, 0, 0], sense: 0 }
  private dots: InstancedMesh
  private drive: Drive | null = null
  private time = 0
  private copper: Color
  private sense = senseWay()

  constructor(world: Scene, file: Group, small: boolean, plane: Bit[][]) {
    super(world, file, small, 8.5, -1.4)
    this.make('rest')
    const wire = (kind: string) => [0, 1, 2, 3].map((i) => this.make(`${kind}~${i}`, undefined, true).mats)
    this.wires = { row: wire('row'), col: wire('col'), sense: this.make('sense', undefined, true).mats }
    this.copper = this.wires.row[0][0].color.clone()
    for (const m of [...this.wires.row, ...this.wires.col].flat()) m.emissive.copy(WIRE)
    for (const m of this.wires.sense) m.emissive.copy(PULSE)

    const arc = new TorusGeometry(0.51, 0.032, 10, 48, Math.PI * 1.45)
    const head = new ConeGeometry(0.095, 0.2, 16)
    const ink = TONE.map((c) => new MeshBasicMaterial({ color: c.clone().multiplyScalar(1.05), toneMapped: false }))
    this.junk.push(arc, head, ...ink)
    const arrow = (bit: Bit) => {
      const g = new Group()
      const spin = new Group()
      const tip = new Mesh(head, ink[bit])
      const end = Math.PI * 1.45
      tip.position.set(0.51 * Math.cos(end), 0.51 * Math.sin(end), 0)
      tip.rotation.z = end
      spin.add(new Mesh(arc, ink[bit]), tip)
      spin.position.z = 0.185
      // Seen from the front, 1 runs clockwise and 0 the other way.
      if (bit) spin.scale.x = -1
      spin.rotation.z = bit ? -1.9 : 1.9 - end
      g.add(spin)
      g.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), FACE)
      return g
    }
    this.rings = plane.map((r, i) => r.map((bit, j) => {
      const { group, mats } = this.make('ring', `${i}${j}`, true)
      const arrows: [Group, Group] = [arrow(0), arrow(1)]
      for (const g of [group, ...arrows]) { g.position.set(place(j), 0.05, place(i)); this.root.add(g) }
      for (const m of mats) m.emissive.copy(WIRE)
      return { bit, arrows, mats, t: 1, hit: 0, stir: 0 }
    }))
    const [ball, shine] = [new SphereGeometry(1, 12, 8), new MeshBasicMaterial({ toneMapped: false })]
    this.junk.push(ball, shine)
    this.dots = new InstancedMesh(ball, shine, DOTS)
    this.dots.frustumCulled = false
    this.dots.setColorAt(0, new Color(1, 1, 1))
    this.dots.count = 0
    this.junk.push(this.dots)
    this.root.add(this.dots)
    this.place()
  }

  show(plane: Bit[][], drive: Drive | null) {
    // A new push starts its own clock, so that the pulse leaves when the ring turns over.
    if (drive && (!this.drive || drive.row !== this.drive.row || drive.col !== this.drive.col || drive.way !== this.drive.way || drive.pulse !== this.drive.pulse)) this.time = 0
    this.drive = drive
    plane.forEach((r, i) => r.forEach((bit, j) => {
      const q = this.rings[i][j]
      if (q.bit !== bit) { q.bit = bit; q.t = this.still ? 1 : 0 }
    }))
    this.wake()
  }

  private place() {
    for (const [i, r] of this.rings.entries()) for (const [j, q] of r.entries()) {
      // The old way winds down, then the new one winds up.
      const s = Math.min(1, Math.max(0, q.t * 2.2 - 0.6))
      const half = this.drive && (this.drive.row === i) !== (this.drive.col === j)
      const shake = half && !this.still ? Math.sin(Math.min(1, this.time / 0.9) * Math.PI * 3) * 0.16 * Math.max(0, 1 - this.time / 0.9) : 0
      q.arrows.forEach((g, bit) => {
        const much = bit === q.bit ? Math.max(0, s * 2 - 1) : Math.max(0, 1 - s * 2)
        g.visible = much > 0.02
        const spin = g.children[0]
        spin.scale.setScalar(0.55 + 0.45 * much)
        if (bit) spin.scale.x *= -1
        spin.rotation.z = (bit ? -1.9 : 1.9 - Math.PI * 1.45) + (1 - much) * (bit ? 1 : -1) * 2.6 + shake
      })
      for (const m of q.mats) m.emissiveIntensity = q.hit * 0.42 + q.stir * 0.05
    }
    // The copper steps back while its wire glows, or the blue would turn violet.
    for (const way of ['row', 'col'] as const) this.wires[way].forEach((l, i) => { for (const m of l) { m.emissiveIntensity = this.glow[way][i] * 1.5; m.color.copy(this.copper).multiplyScalar(1 - this.glow[way][i] * 0.9) } })
    for (const m of this.wires.sense) m.emissiveIntensity = this.glow.sense * 1.2
  }

  private run(eye: number) {
    let n = 0
    const m = new Matrix4()
    const put = (at: Vector3, size: number, tone: Color) => {
      if (n >= DOTS || size <= 0) return
      this.dots.setMatrixAt(n, m.makeScale(size, size, size).setPosition(at))
      this.dots.setColorAt(n++, tone)
    }
    const d = this.drive
    if (d) {
      const size = Math.max(0.075, eye * 0.0055)
      const lamp = new Color('#9fd0ff').multiplyScalar(1.6)
      for (let i = 0; i < 9; i++) {
        const t = (i / 9 + (this.still ? 0.03 : this.time * 0.16)) % 1
        const along = (t - 0.5) * LONG * d.way
        const s = size * Math.min(1, t * 9, (1 - t) * 9)
        put(new Vector3(along, 0.14, place(d.row)), s, lamp)
        put(new Vector3(place(d.col), -0.01, -along), s, lamp)
      }
      if (d.pulse) {
        const { line, at } = this.sense
        const lead = (this.still ? 1.2 : this.time - 0.75) * 9
        for (let i = 0; i < 9; i++) {
          let left = lead - i * 0.16
          if (left < 0) continue
          let k = at[d.row][d.col]
          while (k + 1 < line.length && left > line[k].distanceTo(line[k + 1])) { left -= line[k].distanceTo(line[k + 1]); k++ }
          if (k + 1 < line.length) put(line[k].clone().lerp(line[k + 1], left / line[k].distanceTo(line[k + 1])).setY(0.1), size * 1.25 * (1 - i / 10), new Color('#ffd08a').multiplyScalar(1.7))
        }
      }
    }
    this.dots.count = n
    this.dots.instanceMatrix.needsUpdate = true
    if (this.dots.instanceColor) this.dots.instanceColor.needsUpdate = true
  }

  frame(dt: number, eye: number): boolean {
    this.time += dt
    let moving = false
    const k = this.still ? 1 : 1 - Math.exp(-9 * dt)
    const near = (v: number, to: number) => {
      if (v === to) return v
      moving = true
      return Math.abs(v - to) < 0.01 ? to : v + (to - v) * k
    }
    const d = this.drive
    this.rings.forEach((r, i) => r.forEach((q, j) => {
      const both = d?.row === i && d.col === j
      q.hit = near(q.hit, both ? 1 : 0)
      q.stir = near(q.stir, d && !both && (d.row === i || d.col === j) ? 1 : 0)
      if (q.t < 1) { q.t = this.still ? 1 : Math.min(1, q.t + dt / 1.1); moving = true }
    }))
    for (let i = 0; i < 4; i++) {
      this.glow.row[i] = near(this.glow.row[i], d?.row === i ? 1 : 0)
      this.glow.col[i] = near(this.glow.col[i], d?.col === i ? 1 : 0)
    }
    this.glow.sense = near(this.glow.sense, d?.pulse && (this.still || this.time > 0.7) ? 1 : 0)
    this.place()
    this.run(eye)
    return moving || (!!d && !this.still)
  }

  spot(key: string, to: Vector3): Vector3 {
    if (key === 'sense') return to.set(3.5, 0.2, 4.35)
    return to.set(place(Number(key[1])) + 0.62, 0, place(Number(key[0])) + 0.66)
  }
}
