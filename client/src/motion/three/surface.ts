/*
  Real surfaces are never perfectly even. `grainy` gives a material fine bumps and a shine that wanders a little,
  worked out in the shader from the place on the object, so it needs no picture. The bumps fade out where they would
  be smaller than a pixel, so nothing flickers when the camera moves.
*/
import type { MeshStandardMaterial } from 'three'

const NOISE = /* glsl */ `
float gn_h(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float gn_n(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(gn_h(i), gn_h(i + vec3(1,0,0)), f.x), mix(gn_h(i + vec3(0,1,0)), gn_h(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(gn_h(i + vec3(0,0,1)), gn_h(i + vec3(1,0,1)), f.x), mix(gn_h(i + vec3(0,1,1)), gn_h(i + vec3(1,1,1)), f.x), f.y), f.z); }
float gn_f(vec3 p){ return gn_n(p) * 0.6 + gn_n(p * 2.3) * 0.4; }
`
export interface Grain { /** Height of the bumps. */ grain: number; /** How many to a unit. */ scale: number; /** How much the roughness wanders. */ spread: number }

export function grainy<T extends MeshStandardMaterial>(m: T, { grain, scale, spread }: Grain): T {
  if (!grain && !spread) return m
  const bump = Math.min(0.35, grain * scale * 1.4)
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGrain;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvGrain = position * ${scale.toFixed(3)};`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vGrain;\n${NOISE}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float gnSee = 1.0 - smoothstep(0.25, 0.9, length(fwidth(vGrain)));
        float gnAt = gn_f(vGrain);
        roughnessFactor = clamp(roughnessFactor + (gnAt - 0.5) * ${(spread * 2).toFixed(3)} * gnSee, 0.03, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 gnE = vec3(0.35, 0.0, 0.0);
          vec3 gnG = vec3(gn_f(vGrain + gnE.xyy) - gnAt, gn_f(vGrain + gnE.yxy) - gnAt, gn_f(vGrain + gnE.yyx) - gnAt) / 0.35;
          normal = normalize(normal - (gnG - dot(gnG, normal) * normal) * ${bump.toFixed(4)} * gnSee); }`)
  }
  m.customProgramCacheKey = () => `grain ${bump.toFixed(4)} ${scale} ${spread}`
  return m
}

/*
  Logic on a chip, seen from above: rows of small cells, each a little different, and finer rows inside them the nearer
  you come. Like the grain it is worked out from the place on the object, and it fades to an even tone where a cell
  would be smaller than a pixel.
*/
const CELLS = /* glsl */ `
varying vec2 vCell;
float cl_h(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float cl_one(vec2 p, float wide){
  float row = floor(p.y), x = p.x / wide + cl_h(vec2(row, 7.0)) * 31.0;
  float a = floor(x), f = x - a, cut = 0.25 + 0.5 * cl_h(vec2(a, row));
  float id = a * 2.0 + step(cut, f), y = p.y - row;
  float v = 0.25 + 0.75 * cl_h(vec2(id, row + 3.0));
  float gap = smoothstep(0.03, 0.1, y) * smoothstep(0.97, 0.9, y) * smoothstep(0.0, 0.05, abs(f - cut)) * smoothstep(0.0, 0.05, min(f, 1.0 - f));
  return v * mix(0.3, 1.0, gap); }
float cl_see(vec2 p){ return 1.0 - smoothstep(0.25, 0.75, max(length(dFdx(p)), length(dFdy(p)))); }
float cl_all(vec2 p){ float o = mix(0.53, cl_one(p * 0.22, 5.0), cl_see(p * 0.22) * 0.3); o *= mix(1.0, cl_one(p, 3.4) * 1.9, cl_see(p)); return o * mix(1.0, cl_one(p.yx * 7.0, 2.6) * 1.9, cl_see(p * 7.0) * 0.7); }
`
export function cells<T extends MeshStandardMaterial>(m: T, rows: number): T {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCell;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvCell = position.xz * ${rows.toFixed(3)} + 400.0;`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${CELLS}`)
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat clAt = cl_all(vCell) * 1.7;\ndiffuseColor.rgb *= clAt;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (0.9 - clAt) * 0.22, 0.4, 1.0);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 0.25 + 0.85 * clAt * clAt;')
  }
  m.customProgramCacheKey = () => `cells ${rows}`
  return m
}
