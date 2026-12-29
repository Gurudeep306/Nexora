/*
  A pool of light: what the figure is about stands in it, and everything round it falls away into the dark. It works
  on the finished picture from its depth, so it holds for every material and costs one lookup a pixel.
*/
import { BlendFunction, Effect, EffectAttribute } from 'postprocessing'
import { Color, Matrix4, Uniform, Vector2, Vector3, type Camera } from 'three'

export interface PoolOf {
  /** The middle of what is lit, in the world. */
  at: Vector3
  /** Half its width and depth. */
  half: Vector2
  /** Over how much ground the light falls off. */
  soft: number
  /** How dark it gets outside, 0 to 1. At 1 the ground runs into the background without an edge. */
  dark: number
}
export const NIGHT = new Color(0.0085, 0.0095, 0.0125)

const FRAG = /* glsl */ `
uniform mat4 toWorld; uniform vec3 at; uniform vec2 half_; uniform float soft; uniform float dark; uniform vec3 night;
void mainImage(const in vec4 c, const in vec2 uv, const in float depth, out vec4 o) {
  float k = dark;
  if (depth < 0.99999) {
    vec4 p = toWorld * vec4(vec3(uv, depth) * 2.0 - 1.0, 1.0);
    vec3 w = p.xyz / p.w;
    vec2 d = max(abs(w.xz - at.xz) - half_, 0.0);
    k *= smoothstep(0.0, 1.0, length(d) / soft);
    float g = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
    o = vec4(mix(mix(c.rgb, vec3(g), k * 0.35), night, k), c.a);
  } else o = vec4(mix(c.rgb, night, step(0.999, dark)), c.a);
}`

export class Pool extends Effect {
  private of: PoolOf
  private eye: Camera
  constructor(of: PoolOf, eye: Camera) {
    super('Pool', FRAG, {
      blendFunction: BlendFunction.NORMAL, attributes: EffectAttribute.DEPTH,
      uniforms: new Map<string, Uniform>([['toWorld', new Uniform(new Matrix4())], ['at', new Uniform(of.at)], ['half_', new Uniform(of.half)], ['soft', new Uniform(1)], ['dark', new Uniform(1)], ['night', new Uniform(NIGHT)]]),
    })
    this.of = of
    this.eye = eye
  }
  override update() {
    const u = this.uniforms
    ;(u.get('toWorld')!.value as Matrix4).multiplyMatrices(this.eye.matrixWorld, this.eye.projectionMatrixInverse)
    u.get('soft')!.value = this.of.soft
    u.get('dark')!.value = this.of.dark
  }
}
