/*
  A machine that works in the reader's hands (docs/ui/live-3d.md): its model holds every kind of part once, and the
  machine sets, turns and lights them. Plain three.js; LiveWorks.tsx owns it and asks for the next picture while
  something moves.
*/
import { Color, DirectionalLight, Group, Mesh, MeshStandardMaterial, type BufferGeometry, type Scene, type Texture, type Vector3 } from 'three'
import { grainy } from '../../../three/surface.ts'
import { table } from '../../../three/table.ts'

export abstract class Works {
  readonly root = new Group()
  still = false
  wake: () => void = () => {}
  protected world: Scene
  protected junk: { dispose: () => void }[] = []
  private file: Group
  private key = new DirectionalLight(new Color(1, 0.96, 0.9), 2.2)
  private skins = new Map<string, MeshStandardMaterial>()

  private fill = new DirectionalLight(new Color(0.92, 0.96, 1), 0)

  /** `half`: how far from the middle shadows fall. `floor`: the height of the table. `front`: light from behind the reader, for a thing whose front face says something. */
  constructor(world: Scene, file: Group, small: boolean, half: number, floor: number, front = 0) {
    this.world = world
    this.file = file
    file.updateMatrixWorld(true)
    const t = table(half * 3.6)
    t.position.y = floor - 0.02
    this.junk.push(t.material, t.geometry)
    this.root.add(t)
    this.key.position.set(-5.5, 15, 3.4)
    this.key.castShadow = true
    this.key.shadow.mapSize.setScalar(small ? 1024 : 2048)
    this.key.shadow.radius = 4
    this.key.shadow.normalBias = half * 0.002
    this.key.shadow.bias = -0.0004
    const c = this.key.shadow.camera
    ;[c.left, c.right, c.top, c.bottom, c.near, c.far] = [-half, half, half, -half, 0.5, 40]
    this.fill.position.set(-4, 5, 13)
    this.fill.intensity = front
    world.add(this.root, this.key, this.key.target)
    if (front) world.add(this.fill, this.fill.target)
  }

  /** One more of a kind of part. `own`: it lights up by itself, so it gets surfaces of its own, which are given back. */
  protected make(kind: string, tap?: string, own = false): { group: Group; mats: MeshStandardMaterial[] } {
    const group = new Group()
    const mats: MeshStandardMaterial[] = []
    this.file.traverse((o) => {
      if (!(o instanceof Mesh) || String(o.userData.name ?? o.name).split('|')[0] !== kind) return
      const m = this.skin(o.material as MeshStandardMaterial, own)
      const q = new Mesh(o.geometry as BufferGeometry, m)
      q.applyMatrix4(o.matrixWorld)
      q.castShadow = q.receiveShadow = !m.transparent
      if (tap) q.userData.part = tap
      group.add(q)
      mats.push(m)
    })
    this.root.add(group)
    return { group, mats }
  }
  private skin(src: MeshStandardMaterial, own: boolean): MeshStandardMaterial {
    const was = this.skins.get(src.name)
    if (was && !own) return was
    const m = src.clone()
    this.junk.push(m)
    for (const t of [m.map, m.normalMap, m.roughnessMap] as (Texture | null)[]) if (t) t.anisotropy = 8
    const d = src.userData as { grain?: number; scale?: number; spread?: number }
    const flat = m.map || (d.scale ?? 40) < 2.5 ? 0 : 0.4
    if (src.name.startsWith('glass')) { m.transparent = true; m.opacity = 0.1; m.depthWrite = false }
    grainy(m, { grain: (d.grain ?? 0) * flat, scale: d.scale ?? 40, spread: (d.spread ?? 0) * flat })
    m.envMapIntensity = 0.82
    if (!own) this.skins.set(src.name, m)
    return m
  }

  /** One picture on; tells whether another is needed. `eye`: how far the reader looks from. */
  abstract frame(dt: number, eye: number): boolean
  /** Where a word stands now, or null while it is not said. */
  abstract spot(key: string, to: Vector3): Vector3 | null

  dispose() {
    this.world.remove(this.root, this.key, this.key.target, this.fill, this.fill.target)
    this.fill.dispose()
    this.key.dispose()
    for (const j of this.junk) j.dispose()
  }
}
