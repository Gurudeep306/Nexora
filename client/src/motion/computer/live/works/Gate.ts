/* One transistor that can be shortened, cut open and closed (17-01). Its shapes are worked out in beyond/fab/gateModel.ts; electrons run through the channel, and where the gate is too far away the silicon glows red. */
import { BufferAttribute, BufferGeometry, Color, GreaterDepth, Group, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, SphereGeometry, type Scene, type Vector3 } from 'three'
import { FINS, HALF, lane, LAYERS, model, S, WIDE } from '../../beyond/fab/gateModel.ts'
import { stream, type Shape } from '../../beyond/rules/fab.ts'
import { Works } from './Works.ts'

export interface GateState { shape: Shape; length: number; closed: boolean; cut: boolean; /** 0 the drain is far, 1 it reaches through the whole channel. */ reach: number }
const KIND: Record<Shape, number> = { flat: 0, fin: 1, sheets: 2 }
const MANY: Record<Shape, number> = { flat: 20, fin: 30, sheets: 36 }
const NM = 0.075
const FAR = 2.7
/** How far a place in the channel is from the nearest gate; far from it a closed gate does not hold. */
const HOT = /* glsl */ `
  { float gtA; vec3 q = gtAt;
    if (gtKind < 0.5) gtA = 0.34 - q.y;
    else if (gtKind < 1.5) gtA = min(0.2 - abs(abs(q.x) - 0.75), 1.75 - q.y);
    else { float y = q.y < 1.0 ? q.y - 0.62 : q.y < 1.5 ? q.y - 1.17 : q.y - 1.72; gtA = min(0.1 - abs(y - 0.1), 1.0 - abs(q.x)); }
    float hot = gtHot * clamp(0.1 + 1.5 * gtA / 0.34, 0.0, 1.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.03, 0.01), hot);
    totalEmissiveRadiance += vec3(1.0, 0.09, 0.02) * hot * 0.8; }`

export class Gate extends Works {
  private now: GateState
  private front: number
  private long: number
  private hot = 0
  private time = 0.35
  private body = new Group()
  private mats: MeshPhysicalMaterial[]
  private heat = { gtHot: { value: 0 }, gtKind: { value: 0 } }
  private dots: InstancedMesh[]
  private seeds: number[][]

  constructor(world: Scene, small: boolean, now: GateState) {
    super(world, new Group(), small, 5, -1, 1.3)
    this.now = now
    this.front = now.cut ? 0 : HALF
    this.long = now.length
    this.hot = now.closed ? now.reach : 0
    const skin = (color: string, roughness: number, metalness: number, clearcoat = 0) => new MeshPhysicalMaterial({ color, roughness, metalness, clearcoat, clearcoatRoughness: 0.2, envMapIntensity: 0.7 })
    this.mats = []
    this.mats[S.ground] = skin('#454a57', 0.4, 0.2)
    this.mats[S.channel] = skin('#1f63cf', 0.3, 0, 0.5)
    this.mats[S.glass] = skin('#52758f', 0.25, 0, 0.5)
    this.mats[S.skin] = skin('#e8a02c', 0.3, 0.2, 0.4)
    this.mats[S.metal] = skin('#b9b7b4', 0.32, 0.85)
    this.mats[S.spacer] = skin('#2d3643', 0.4, 0, 0.3)
    this.mats[S.grown] = skin('#4b86c4', 0.3, 0.1, 0.5)
    const c = this.mats[S.channel]
    c.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.heat)
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gtAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngtAt = position;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 gtAt; uniform float gtHot, gtKind;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${HOT}`)
    }
    const r = stream(7)
    this.seeds = Array.from({ length: 40 }, () => [r(), r(), r()])
    // Electrons inside the silicon shine through it faintly, those outside are bright.
    const ball = new SphereGeometry(0.052, 14, 10)
    const inside = new MeshBasicMaterial({ transparent: true, opacity: 0.6, depthFunc: GreaterDepth, depthWrite: false, toneMapped: false })
    const outside = new MeshBasicMaterial({ toneMapped: false })
    this.dots = [inside, outside].map((m) => { const d = new InstancedMesh(ball, m, 40); d.frustumCulled = false; d.renderOrder = 2; return d })
    this.junk.push(ball, inside, outside, ...this.mats, ...this.dots)
    this.root.add(this.body, ...this.dots)
    this.build()
  }

  show(now: GateState) {
    const other = now.shape !== this.now.shape
    this.now = now
    if (this.still) { this.front = now.cut ? 0 : HALF; this.long = now.length; this.hot = now.closed ? now.reach : 0 }
    if (other || this.still) this.build()
    this.wake()
  }

  private clear() { for (const m of this.body.children) (m as Mesh).geometry.dispose(); this.body.clear() }
  private build() {
    this.clear()
    const data = model(this.now.shape, this.long, this.front)
    const lists: number[][] = this.mats.map(() => [])
    for (let i = 0; i < data.length; i += 7) lists[data[i + 6]].push(i)
    lists.forEach((at, s) => {
      if (!at.length) return
      const [p, n] = [new Float32Array(at.length * 3), new Float32Array(at.length * 3)]
      at.forEach((i, k) => { for (let j = 0; j < 3; j++) { p[k * 3 + j] = data[i + j]; n[k * 3 + j] = data[i + 3 + j] } })
      const g = new BufferGeometry()
      g.setAttribute('position', new BufferAttribute(p, 3))
      g.setAttribute('normal', new BufferAttribute(n, 3))
      const m = new Mesh(g, this.mats[s])
      m.castShadow = m.receiveShadow = true
      this.body.add(m)
    })
    this.heat.gtKind.value = KIND[this.now.shape]
  }

  private run() {
    const { shape, closed, reach } = this.now
    const many = closed ? Math.round(12 * reach) : MANY[shape]
    const m = new Matrix4()
    const tint = new Color(closed ? '#ff7a33' : '#ffd94f').multiplyScalar(1.5)
    let n = 0
    for (const [a, b, c] of this.seeds.slice(0, many)) {
      const z = FAR - ((c + this.time * (closed ? 0.16 : 0.3)) % 1) * 2 * FAR
      // Where the front is cut away, they come out of the open face for a short way.
      if (z > this.front + 0.9) continue
      const [x, y] = lane(shape, a, b, closed)
      for (const d of this.dots) { d.setMatrixAt(n, m.makeTranslation(x, y, z)); d.setColorAt(n, tint) }
      n++
    }
    for (const d of this.dots) { d.count = n; d.instanceMatrix.needsUpdate = true; if (d.instanceColor) d.instanceColor.needsUpdate = true }
    return n
  }

  frame(dt: number): boolean {
    const [front, long, hot] = [this.now.cut ? 0 : HALF, this.now.length, this.now.closed ? this.now.reach : 0]
    const near = (v: number, to: number, speed: number) => this.still || Math.abs(to - v) <= speed * dt ? to : v + Math.sign(to - v) * speed * dt
    const was = [this.front, this.long]
    this.front = near(this.front, front, 4.2)
    this.long = near(this.long, long, 26)
    if (was[0] !== this.front || was[1] !== this.long) this.build()
    this.hot = this.still ? hot : MathUtils.lerp(this.hot, hot, 1 - Math.exp(-5 * dt))
    this.heat.gtHot.value = this.hot
    if (!this.still) this.time += dt
    // The current never rests, so a new picture is needed as long as there is any.
    const n = this.run()
    return !this.still && (n > 0 || this.front !== front || this.long !== long || Math.abs(this.hot - hot) > 0.005)
  }

  spot(key: string, to: Vector3): Vector3 | null {
    const { shape } = this.now
    const [g, half] = [(this.long * NM) / 2, this.front < HALF / 2]
    const z = Math.min(this.front, g)
    if (key === 'gate') return to.set(1.7, shape === 'flat' ? 2.2 : 2.3, z - 0.3)
    if (key === 'drain') return to.set(0, shape === 'flat' ? 2.35 : 2, -HALF + 0.9)
    if (key === 'source') return half ? null : to.set(0, shape === 'flat' ? 0.8 : 1.6, HALF - 0.5)
    if (key === 'channel') return half ? to.set(shape === 'fin' ? FINS[0] : -0.6, shape === 'flat' ? 0.1 : shape === 'fin' ? 1 : LAYERS[1] + 0.1, 0.05) : null
    return half ? to.set(shape === 'fin' ? FINS[1] + 0.25 : 1.1, shape === 'flat' ? 0.42 : shape === 'fin' ? 1.5 : LAYERS[2] + 0.2, 0.05) : to.set(-WIDE / 2 + 0.5, 0.36, HALF)
  }
  override dispose() { this.clear(); super.dispose() }
}
