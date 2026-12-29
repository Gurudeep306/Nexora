/* The dark table a thing stands on. It ends in the dark of the room, without an edge. */
import { BoxGeometry, Color, Mesh, MeshStandardMaterial } from 'three'

/** `reach`: how far from the middle the table can still be seen. */
export function table(reach: number): Mesh<BoxGeometry, MeshStandardMaterial> {
  const m = new MeshStandardMaterial({ color: new Color(0.010, 0.011, 0.014), roughness: 0.66, envMapIntensity: 0.55, transparent: true, depthWrite: false })
  const far = reach.toFixed(1)
  m.onBeforeCompile = (q) => {
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFar;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFar = position.xz;')
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFar;').replace('#include <opaque_fragment>', `diffuseColor.a *= 1.0 - smoothstep(${far} * 0.35, ${far}, length(vFar));\n#include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => `table ${far}`
  const t = new Mesh(new BoxGeometry(160, 0.02, 160), m)
  t.receiveShadow = true
  t.renderOrder = -1
  return t
}
