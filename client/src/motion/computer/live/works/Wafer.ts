/*
  A wafer of 300 mm with its chips (17-03). The colours are those of fine lines: they split the light by the angle, so
  they wander when the wafer is turned. Faults fall as dust; a chip that is hit goes dark and stays down, the good ones
  are lifted out.
*/
import { Color, CylinderGeometry, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, SphereGeometry, BoxGeometry, Vector3, type MeshStandardMaterial, type Scene, type Texture } from 'three'
import type { Die } from '../../beyond/rules/fab.ts'
import { Works } from './Works.ts'

/** Millimetres to one unit of the scene. */
const MM = 1 / 20
const [THICK, UP] = [0.09, 0.42]
export interface Chip extends Die { bad: boolean }

/** Colours of a grating, from the sum of the directions to the light and to the eye. */
const GRATING = /* glsl */ `
  { vec3 wfV = normalize(cameraPosition - wfAt); vec3 wfL = normalize(vec3(-0.35, 1.0, -0.55));
    vec3 wfH = wfV + wfL; float wfU = dot(wfH.xz, vec2(0.92, 0.38)) + 0.22 * length(wfAt.xz) * 0.13, wfW = dot(wfH.xz, vec2(-0.38, 0.92));
    vec3 wfC = pow(0.5 + 0.5 * cos(6.28318 * (vec3(wfU * 1.9) + vec3(0.0, 0.33, 0.67))), vec3(1.5));
    vec3 wfD = pow(0.5 + 0.5 * cos(6.28318 * (vec3(wfW * 1.5) + vec3(0.1, 0.43, 0.77))), vec3(1.5));
    float wfT = dot(diffuseColor.rgb, vec3(0.4));
    totalEmissiveRadiance += (wfC * 0.34 + wfD * 0.2) * (0.25 + 1.2 * wfT) * wfGood * wfTop; }`

export class Wafer extends Works {
  private chips: InstancedMesh | null = null
  private list: Chip[] = []
  private good: InstancedBufferAttribute | null = null
  private dust: InstancedMesh | null = null
  private at: [number, number][] = []
  private t = 0
  private picked = -1
  private moved = false
  private face: MeshPhysicalMaterial
  private cube = new BoxGeometry(1, 1, 1)
  private ball = new SphereGeometry(0.055, 12, 8)
  private white = new MeshBasicMaterial({ color: new Color(1.5, 1.45, 1.4), toneMapped: false })

  constructor(world: Scene, file: Group, small: boolean) {
    super(world, file, small, 9.5, -0.24)
    let map: Texture | null = null
    file.traverse((o) => { if (o instanceof Mesh && !map) map = (o.material as MeshStandardMaterial).map })
    const disc = new Mesh(new CylinderGeometry(150 * MM, 149.6 * MM, 0.13, 160), new MeshPhysicalMaterial({ color: '#6b7078', roughness: 0.16, metalness: 0.95, envMapIntensity: 0.8 }))
    disc.position.y = -0.068
    disc.castShadow = disc.receiveShadow = true
    this.root.add(disc)
    this.face = new MeshPhysicalMaterial({ map, roughness: 0.3, metalness: 0.8, clearcoat: 0.3, clearcoatRoughness: 0.15, envMapIntensity: 0.6 })
    this.face.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float good; varying float wfGood; varying float wfTop; varying vec3 wfAt;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nwfGood = good; wfTop = step(0.5, normal.y); wfAt = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;')
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float wfGood; varying float wfTop; varying vec3 wfAt;')
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(vec3(0.32, 0.34, 0.38), diffuseColor.rgb, wfTop);\ndiffuseColor.rgb = mix(vec3(0.17, 0.03, 0.028) * (0.25 + 1.6 * diffuseColor.g), diffuseColor.rgb, wfGood);')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${GRATING}`)
    }
    this.junk.push(disc.geometry, disc.material, this.face, this.cube, this.ball, this.white)
  }

  show(list: Chip[], at: [number, number][]) {
    const more = at !== this.at
    this.list = list
    this.at = at
    for (const m of [this.chips, more ? this.dust : null]) if (m) { this.root.remove(m); m.dispose() }
    const g = this.cube.clone()
    this.good = new InstancedBufferAttribute(new Float32Array(list.length).fill(1), 1)
    g.setAttribute('good', this.good)
    this.chips?.geometry.dispose()
    this.chips = new InstancedMesh(g, this.face, list.length)
    this.chips.castShadow = this.chips.receiveShadow = true
    this.chips.userData.part = 'chip'
    this.root.add(this.chips)
    if (more) {
      this.dust = new InstancedMesh(this.ball, this.white, Math.max(1, at.length))
      this.dust.count = at.length
      this.dust.frustumCulled = false
      this.root.add(this.dust)
      this.t = 0
    } else this.t = 0.9
    this.picked = -1
    if (this.still) this.t = 3
    this.place()
    this.wake()
  }
  /** Lifts one chip a little higher than the others. */
  pick(i: number) { if (i !== this.picked) { this.picked = i; this.moved = true; this.wake() } }

  private place() {
    const m = new Matrix4()
    const s = (v: number) => { const c = Math.min(1, Math.max(0, v)); return c * c * (3 - 2 * c) }
    this.list.forEach((d, i) => {
      const [x, z] = [d.x + d.w / 2, d.y + d.h / 2]
      // A wave from the middle to the rim: first the hit ones go dark, then the good ones come up.
      const far = Math.hypot(x, z) / 150
      const [dead, rise] = [d.bad ? s((this.t - 0.9 - far * 0.3) / 0.3) : 0, d.bad ? 0 : s((this.t - 1.4 - far * 0.5) / 0.6)]
      this.good!.setX(i, 1 - dead)
      const y = 0.004 + rise * UP + (i === this.picked ? 0.35 : 0)
      m.makeScale((d.w - 0.9) * MM, THICK, (d.h - 0.9) * MM).setPosition(x * MM, y + THICK / 2, z * MM)
      this.chips!.setMatrixAt(i, m)
    })
    this.chips!.instanceMatrix.needsUpdate = true
    this.good!.needsUpdate = true
    this.at.forEach(([x, z], i) => {
      const fall = Math.min(1, Math.max(0, (this.t - (i % 17) * 0.02) / 0.6))
      this.dust!.setMatrixAt(i, m.makeTranslation(x * MM, 0.12 + (1 - fall * fall) * 7, z * MM))
    })
    this.dust!.instanceMatrix.needsUpdate = true
  }

  frame(dt: number): boolean {
    if (!this.chips) return false
    if (this.t >= 3 && !this.moved) return false
    this.t = this.still ? 3 : Math.min(3, this.t + dt)
    this.moved = false
    this.place()
    return this.t < 3
  }
  spot(key: string, to: Vector3): Vector3 | null {
    const d = this.list[Number(key)]
    return d ? to.set((d.x + d.w / 2) * MM, UP + 0.75, (d.y + d.h / 2) * MM) : null
  }
  override dispose() {
    this.chips?.geometry.dispose()
    this.chips?.dispose()
    this.dust?.dispose()
    super.dispose()
  }
}
