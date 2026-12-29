/* A corner of a wafer on which two layers of wiring are printed (beyond/rules/print.ts). Every step is really carried out: glass grows, light falls, holes are dug, copper rises. */
import { AdditiveBlending, BoxGeometry, Color, Group, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, SphereGeometry, Vector3, type Material, type Scene } from 'three'
import { DEEP, height, slabs, WIDE, type Slab, type Stuff } from '../../beyond/rules/print.ts'
import { touch } from '../../beyond/rules/fab.ts'
import { Works } from './Works.ts'

const skin = (color: string, roughness: number, metalness: number, clearcoat = 0) =>
  new MeshPhysicalMaterial({ color, roughness, metalness, clearcoat, clearcoatRoughness: 0.15, envMapIntensity: 0.6 })
const IONS = 60
const [CURRENT, COPPER, DIM] = [new Color('#2f8dff'), new Color('#d9804a'), new Color('#0b1a2c')]

export class Print extends Works {
  private at = 0
  private to = 0
  private dx: number
  private rate = 1
  private time = 0
  private live = 0
  private set: { slab: Slab; mesh: Mesh }[] = []
  private stuff: Record<Stuff, Material>
  private posts: MeshPhysicalMaterial
  private cube = new BoxGeometry(1, 1, 1)
  private dots: InstancedMesh
  private block = new Group()

  constructor(world: Scene, small: boolean, at: number, dx: number) {
    super(world, new Group(), small, 9, -0.9, 0.9)
    this.at = this.to = at
    this.dx = dx
    this.stuff = {
      silicon: skin('#4a4e59', 0.3, 0.45), glass1: skin('#6f9bb8', 0.22, 0, 0.5), glass2: skin('#86b3cd', 0.22, 0, 0.5),
      resist: skin('#a8332a', 0.16, 0, 0.8), lit: skin('#a8332a', 0.2, 0, 0.6), copper: skin('#d9804a', 0.34, 0.55), rough: skin('#d47c48', 0.5, 0.9),
      chrome: skin('#1b1c21', 0.3, 0.8), quartz: new MeshPhysicalMaterial({ color: '#a9c6df', roughness: 0.08, transparent: true, opacity: 0.2, depthWrite: false }),
      beam: new MeshBasicMaterial({ color: '#7c5cff', transparent: true, opacity: 0.2, depthWrite: false, blending: AdditiveBlending }),
    }
    this.posts = skin('#d9804a', 0.34, 0.55)
    for (const m of [this.posts, this.stuff.copper as MeshPhysicalMaterial]) m.emissive.copy(CURRENT)
    const [ball, shine] = [new SphereGeometry(1, 8, 6), new MeshBasicMaterial({ toneMapped: false })]
    this.junk.push(this.cube, this.posts, ball, shine, ...Object.values(this.stuff))
    this.dots = new InstancedMesh(ball, shine, IONS)
    this.dots.frustumCulled = false
    this.dots.count = 0
    this.junk.push(this.dots)
    this.root.add(this.block, this.dots)
    this.build()
  }

  private build() {
    this.block.clear()
    this.set = slabs(this.dx).map((slab) => {
      const mesh = new Mesh(this.cube, slab.stuff === 'copper' && slab.layer === 2 ? this.posts : this.stuff[slab.stuff])
      const see = slab.stuff === 'quartz' || slab.stuff === 'beam'
      mesh.castShadow = mesh.receiveShadow = !see
      this.block.add(mesh)
      return { slab, mesh }
    })
    this.place()
  }
  show(at: number, dx: number) {
    if (dx !== this.dx) { this.dx = dx; this.build() }
    this.to = at
    // One step takes its time; a longer way is run through quickly.
    this.rate = Math.max(1 / 1.3, Math.abs(at - this.at) / 1.2)
    if (this.still) { this.at = at; this.live = at === 15 ? 1 : 0; this.place() }
    this.wake()
  }

  private place() {
    for (const { slab, mesh } of this.set) {
      const [a, b] = slab.tall(this.at)
      mesh.visible = b - a > 0.003
      if (!mesh.visible) continue
      // Hair-thin gaps keep faces that lie in one plane from flickering.
      mesh.scale.set(slab.w, b - a, slab.d - (slab.stuff === 'copper' ? 0.003 : 0))
      mesh.position.set(slab.x, (a + b) / 2, slab.z)
    }
    const lit = this.stuff.lit as MeshPhysicalMaterial
    const seen = Math.max(...[2, 10].map((s) => Math.min(1, Math.max(0, this.at - s + 1)) * (this.at < s + 1.5 ? 1 : 0)))
    lit.color.set('#a8332a').lerp(new Color('#ff9d6a'), seen)
    // Copper and blue light together would be violet, so the metal dims while it carries current.
    const carry = (m: MeshPhysicalMaterial, on: number) => { m.emissiveIntensity = on * 0.95; m.color.copy(COPPER).lerp(DIM, on) }
    carry(this.stuff.copper as MeshPhysicalMaterial, this.live)
    carry(this.posts, touch(this.dx) > 0 ? this.live : 0)
  }

  /** Ions fall into the openings while they dig. */
  private rain() {
    const step = Math.ceil(this.at) % 8
    const share = this.at % 1
    let n = 0
    if (step === 4 && share > 0 && !this.still) {
      const open = this.set.filter(({ slab }) => slab.stuff === 'lit' && slab.layer === (this.at > 8 ? 2 : 1)).map(({ slab }) => slab)
      const m = new Matrix4()
      const glow = new Color('#b9a4ff').multiplyScalar(1.6)
      const top = this.at > 8 ? 2 : 1
      for (let i = 0; i < IONS; i++) {
        const s = open[i % open.length]
        const rnd = (k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
        const y = top + 3.4 - ((rnd(1) + this.time * 1.5) % 1) * (3.4 + 0.7 * share)
        m.makeScale(0.028, 0.13, 0.028).setPosition(s.x + (rnd(2) - 0.5) * s.w * 0.8, y, s.z + (rnd(3) - 0.5) * s.d * 0.86)
        this.dots.setMatrixAt(n, m)
        this.dots.setColorAt(n++, glow)
      }
    }
    this.dots.count = n
    this.dots.instanceMatrix.needsUpdate = true
    if (this.dots.instanceColor) this.dots.instanceColor.needsUpdate = true
  }

  frame(dt: number): boolean {
    this.time += dt
    const was = [this.at, this.live]
    const go = this.rate * dt
    this.at = this.still || Math.abs(this.to - this.at) <= go ? this.to : this.at + Math.sign(this.to - this.at) * go
    const on = this.at === 15 ? 1 : 0
    this.live = this.still || Math.abs(this.live - on) < 0.01 ? on : MathUtils.lerp(this.live, on, 1 - Math.exp(-4 * dt))
    const moving = this.at !== was[0] || this.live !== was[1]
    if (moving) this.place()
    this.rain()
    return moving
  }

  spot(key: string, to: Vector3): Vector3 | null {
    const top = height(this.at)
    if (key === 'mask') return Math.abs(this.at % 8 - 2) < 0.2 ? to.set(-WIDE / 2 + 0.9, top + 1.5, DEEP / 2) : null
    if (key === 'resist') return this.at % 8 >= 1 && this.at % 8 <= 4 ? to.set(-WIDE / 2 + 0.1, top - 0.25, DEEP / 2) : null
    if (key === 'silicon') return to.set(-WIDE / 2 + 0.7, -0.5, DEEP / 2)
    if (key === 'glass') return to.set(WIDE / 2 - 0.3, this.at >= 8 ? 1.5 : 0.5, DEEP / 2)
    return this.at >= 6 ? to.set(-3, 0.62, DEEP / 2) : null
  }
}
