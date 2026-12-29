/*
  Some cells of a DRAM chip (08-01), the parts far apart so that one can look between them. The charge in each glass is
  the number of the rule (rules/dram.ts); a row opens, pours out, is judged and is filled up again.
*/
import { BoxGeometry, Color, CylinderGeometry, Group, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry, type Material, type Object3D, type Scene } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { GRID, judge, leak, open, turnOf, type Cells } from '../../rules/dram.ts'
import { Works } from './Works.ts'

/** ms of the cells for a second on the screen, while no row is open. */
export const PACE = 12
/** Seconds: the row opens, pours out, the amplifiers decide, the row is filled up again. */
const STEPS = [0.35, 0.8, 0.45, 0.8]
const WHOLE = STEPS.reduce((a, b) => a + b)
export type Beat = 'open' | 'pour' | 'judge' | 'back' | 'rest'
const [GX, GZ] = [1.75, 1.95]
const [TALL, WIDE, FOOT] = [2.5, 0.44, 0.95]
const AMP = 5.1
const at = (r: number, c: number): [number, number] => [(c - (GRID.cols - 1) / 2) * GX, (r - (GRID.rows - 1) / 2) * GZ - 0.6]
const LINE = 0.72
const DROPS = GRID.cols * 6

export class Dram extends Works {
  cells: Cells
  refresh = true
  /** Told at every beat of a row, with the bits once they are decided. */
  tell: (row: number, beat: Beat, bits: number[] | null, cells: Cells) => void = () => {}
  /** Told about ten times a second. */
  tick: (cells: Cells) => void = () => {}
  private now: { row: number; t: number; was: number[]; bits: number[]; after: Cells; own: boolean } | null = null
  private wish: { row: number; write: Record<number, number> } | null = null
  private said = ''
  private last = 0
  private fills: Mesh[][] = []
  private glows: MeshPhysicalMaterial[][] = []
  private rings: MeshBasicMaterial[][] = []
  private words: MeshPhysicalMaterial[] = []
  private bitLines: MeshPhysicalMaterial[] = []
  private lamps: MeshBasicMaterial[] = []
  private drops: InstancedMesh

  constructor(world: Scene, cells: Cells, small: boolean) {
    super(world, new Group(), small, 10, 0, 0.6)
    this.cells = cells
    const own = <T extends { dispose: () => void }>(t: T) => { this.junk.push(t); return t }
    const skin = (color: string, roughness: number, metalness: number) => own(new MeshPhysicalMaterial({ color, roughness, metalness, envMapIntensity: 0.75 }))
    const put = (g: BufferGeometry, m: Material, x: number, y: number, z: number, to: Object3D = this.root) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o }
    const [silicon, plug, dark, gate] = [skin('#2b3140', 0.38, 0.35), skin('#7f8794', 0.36, 0.9), skin('#14171d', 0.4, 0.2), skin('#5b8f78', 0.42, 0.35)]
    const glass = own(new MeshPhysicalMaterial({ color: '#cfe0f5', transparent: true, opacity: 0.16, roughness: 0.06, metalness: 0, depthWrite: false, envMapIntensity: 1.6 }))
    const [w, d] = [GRID.cols * GX + 1.9, GRID.rows * GZ + 3.9]
    put(own(new RoundedBoxGeometry(w, 0.4, d, 4, 0.12)), silicon, 0, 0.2, 0.9)

    const shell = own(new CylinderGeometry(WIDE, WIDE, TALL, 40, 1, true).translate(0, TALL / 2, 0))
    const fill = own(new CylinderGeometry(WIDE - 0.07, WIDE - 0.07, TALL - 0.08, 32).translate(0, (TALL - 0.08) / 2, 0))
    const ring = own(new TorusGeometry(WIDE + 0.01, 0.018, 8, 48).rotateX(Math.PI / 2))
    const lip = own(new TorusGeometry(WIDE, 0.03, 8, 48).rotateX(Math.PI / 2))
    const [base, stem, body, bridge] = [own(new CylinderGeometry(WIDE + 0.02, WIDE + 0.02, 0.08, 40)), own(new CylinderGeometry(0.13, 0.13, FOOT - 0.4, 20)), own(new RoundedBoxGeometry(0.98, 0.2, 0.4, 2, 0.05)), own(new BoxGeometry(0.2, 0.36, 0.5))]
    for (let r = 0; r < GRID.rows; r++) {
      const metal = skin('#94664a', 0.36, 0.85)
      this.words.push(metal)
      put(own(new RoundedBoxGeometry(GRID.cols * GX + 1.1, 0.13, 0.24, 2, 0.05)), metal, -0.35, 0.79, at(r, 0)[1])
      this.fills.push([]); this.glows.push([]); this.rings.push([])
      for (let c = 0; c < GRID.cols; c++) {
        const [x, z] = at(r, c)
        // The transistor lies between the bit line and the foot of the glass; the word line runs over it.
        put(body, silicon, x - 0.42, 0.48, z)
        put(bridge, gate, x - 0.42, 0.58, z)
        put(stem, plug, x, 0.4 + (FOOT - 0.4) / 2, z)
        put(base, plug, x, FOOT, z)
        const s = put(shell, glass, x, FOOT, z)
        s.castShadow = false
        s.userData.part = `${r},${c}`
        put(lip, plug, x, FOOT + TALL, z).castShadow = false
        const mark = own(new MeshBasicMaterial({ color: '#8f99ab', transparent: true, opacity: 0.7 }))
        put(ring, mark, x, FOOT + TALL / 2, z).castShadow = false
        const glow = own(new MeshPhysicalMaterial({ roughness: 0.25, metalness: 0, clearcoat: 0.6 }))
        const f = put(fill, glow, x, FOOT + 0.04, z)
        f.receiveShadow = false
        this.fills[r].push(f); this.glows[r].push(glow); this.rings[r].push(mark)
      }
    }
    const [wire, chip, lamp] = [own(new RoundedBoxGeometry(0.17, 0.11, GRID.rows * GZ + 1.9, 2, 0.04)), own(new RoundedBoxGeometry(1.15, 0.5, 0.95, 3, 0.07)), own(new RoundedBoxGeometry(0.66, 0.05, 0.42, 2, 0.02))]
    for (let c = 0; c < GRID.cols; c++) {
      const x = at(0, c)[0] - LINE
      const metal = skin('#aeb4be', 0.3, 0.88)
      this.bitLines.push(metal)
      put(wire, metal, x, 0.47, 0.55)
      put(chip, dark, x + 0.2, 0.62, AMP)
      const l = own(new MeshBasicMaterial({ color: '#232833', toneMapped: false }))
      this.lamps.push(l)
      put(lamp, l, x + 0.2, 0.89, AMP).castShadow = false
    }
    this.drops = own(new InstancedMesh(own(new SphereGeometry(0.085, 10, 8)), own(new MeshBasicMaterial({ color: new Color('#8fd0ff').multiplyScalar(1.5), toneMapped: false })), DROPS))
    this.drops.frustumCulled = false
    this.root.add(this.drops)
    this.place()
  }

  /** Opens a row now, or right after the one that is open. */
  read(row: number, write: Record<number, number> = {}) {
    this.wish = { row, write }
    if (this.still) {
      const { cells, bits } = open(this.cells, row, write)
      this.wish = null
      this.set(cells)
      this.tell(row, 'rest', bits, cells)
      this.lamp(bits, 1)
    }
    this.wake()
  }
  set(cells: Cells) { this.cells = cells; this.now = null; this.place(); this.wake() }

  private start(row: number, write: Record<number, number>, own: boolean) {
    const { cells, bits } = open(this.cells, row, write)
    this.now = { row, t: 0, was: [...this.cells.full[row]], bits, after: cells, own }
  }
  private beat(): [Beat, number] {
    if (!this.now) return ['rest', 0]
    let t = this.now.t
    for (const [i, s] of STEPS.entries()) { if (t < s) return [(['open', 'pour', 'judge', 'back'] as const)[i], t / s]; t -= s }
    return ['rest', 1]
  }
  private lamp(bits: number[], k: number) { this.lamps.forEach((l, c) => l.color.set('#232833').lerp(new Color(bits[c] ? '#6fc0ff' : '#4a5262').multiplyScalar(bits[c] ? 1.3 : 1), k)) }

  private place() {
    const [beat, k] = this.beat()
    const n = this.now
    const m = new Matrix4()
    let drops = 0
    for (let r = 0; r < GRID.rows; r++) {
      const here = n?.row === r
      this.words[r].emissive.set('#ff8a2a')
      this.words[r].emissiveIntensity = here ? (beat === 'open' ? k : beat === 'back' ? 1 - MathUtils.smoothstep(k, 0.8, 1) : 1) * 0.85 : 0
      for (let c = 0; c < GRID.cols; c++) {
        let v = this.cells.full[r][c]
        if (here && beat === 'pour') v *= 1 - 0.9 * MathUtils.smoothstep(k, 0, 1)
        if (here && beat === 'judge') v *= 0.1
        if (here && beat === 'back') v = MathUtils.lerp(v * 0.1, n.bits[c], MathUtils.smoothstep(k, 0, 0.9))
        this.fills[r][c].visible = v > 0.01
        this.fills[r][c].scale.y = Math.max(0.01, v)
        // A bit that would be read wrong turns red.
        const wrong = judge(this.cells.full[r][c]) !== this.cells.meant[r][c] && !(here && beat === 'back' && n.after.meant[r][c] === n.bits[c])
        const g = this.glows[r][c]
        g.color.set(wrong ? '#c23c2a' : '#1f6fd0')
        g.emissive.copy(g.color)
        g.emissiveIntensity = wrong ? 0.55 : 0.25 + 0.5 * v
        this.rings[r][c].color.set(wrong ? '#ff7a63' : '#8f99ab')
        if (!here || (beat !== 'pour' && beat !== 'back')) continue
        const flows = beat === 'pour' ? n.was[c] > 0.08 : n.bits[c] === 1
        if (flows) for (let i = 0; i < 6; i++) {
          const t = (beat === 'pour' ? k : 1 - k) * 1.5 - i * 0.09
          if (t < 0 || t > 1 || drops >= DROPS) continue
          const [x, z] = at(r, c)
          const a = MathUtils.clamp(t / 0.25, 0, 1)
          const b = MathUtils.clamp((t - 0.25) / 0.75, 0, 1)
          this.drops.setMatrixAt(drops++, m.makeTranslation(x - LINE * a, MathUtils.lerp(0.95, 0.68, a), MathUtils.lerp(z, AMP - 0.55, b)))
        }
      }
    }
    this.drops.count = drops
    this.drops.instanceMatrix.needsUpdate = true
    this.bitLines.forEach((l, c) => { l.emissive.set('#3f97ee'); l.emissiveIntensity = n && beat !== 'open' && (beat === 'pour' ? n.was[c] * k : n.bits[c]) ? 0.7 * (beat === 'pour' ? n.was[c] * k : beat === 'back' ? 1 - MathUtils.smoothstep(k, 0.8, 1) : 1) : 0 })
    if (n) this.lamp(n.bits, beat === 'open' || beat === 'pour' ? 0 : beat === 'judge' ? k : 1)
    if (n) { const say = `${n.row} ${beat}`; if (say !== this.said) { this.said = say; this.tell(n.row, beat, beat === 'judge' || beat === 'back' ? n.bits : null, this.cells) } }
  }

  frame(dt: number): boolean {
    if (this.still) { if (this.now) { this.cells = this.now.after; this.now = null; this.place() } return false }
    if (this.now) {
      // While a row is open the leaking is not shown: it takes about 50 ns.
      this.now.t += dt
      if (this.now.t >= WHOLE) {
        const { row, bits, after } = this.now
        this.cells = after
        this.now = null
        this.said = ''
        this.tell(row, 'rest', bits, after)
      }
    } else if (this.wish) { this.start(this.wish.row, this.wish.write, true); this.wish = null } else {
      const was = this.cells.time
      this.cells = leak(this.cells, dt * PACE)
      const turn = this.refresh ? turnOf(was, this.cells.time) : null
      if (turn !== null) this.start(turn, {}, false)
      if (this.cells.time - this.last > PACE / 10 || this.cells.time < this.last) { this.last = this.cells.time; this.tick(this.cells) }
    }
    this.place()
    return true
  }

  spot(key: string, to: Vector3): Vector3 | null {
    const row = this.now?.row ?? GRID.rows - 1
    if (key === 'word') { const [x, z] = at(row, 0); return to.set(x - 1.5, 1, z) }
    if (key === 'bit') return to.set(at(0, 1)[0] - LINE, 0.6, 3.75)
    if (key === 'amp') return to.set(at(0, 3)[0], 1.25, AMP + 0.7)
    if (key === 'cell') { const [x, z] = at(0, 0); return to.set(x, FOOT + TALL + 0.35, z) }
    return null
  }
}
