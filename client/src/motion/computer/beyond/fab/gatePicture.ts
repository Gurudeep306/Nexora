/*
  Three shapes of a transistor, drawn by the reader's own graphics processor so that they can be turned, shortened and
  cut open. The rules are in ../rules/fab.ts. No library: WebGL 2, one large lamp with a soft shadow, a dark studio that
  the metal mirrors. x across the gate, y up, z along the current (the source is in front).
*/
import type { Shape } from '../rules/fab.ts'

type V3 = [number, number, number]
type P2 = [x: number, y: number]
/** What a surface is made of; the same numbers stand in the shader. */
const S = { ground: 0, channel: 1, glass: 2, skin: 3, metal: 4, spacer: 5, grown: 6 }

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }

/** Corners with position, normal and stuff, three for each triangle. */
class Mesh {
  data: number[] = []
  tri(a: V3, na: V3, b: V3, nb: V3, c: V3, nc: V3, s: number) { this.data.push(...a, ...na, s, ...b, ...nb, s, ...c, ...nc, s) }
  quad(a: V3, na: V3, b: V3, nb: V3, c: V3, nc: V3, d: V3, nd: V3, s: number) { this.tri(a, na, b, nb, c, nc, s); this.tri(a, na, c, nc, d, nd, s) }
  /** A convex outline (against the clock) pulled from z0 to z1, its edges rounded by r. */
  rod(outline: P2[], z0: number, z1: number, s: number, r = 0.04) {
    const n = outline.length
    const ring: { p: P2; n: P2 }[] = []
    const ARC = 3
    for (let i = 0; i < n; i++) {
      const [p, q, t] = [outline[(i + n - 1) % n], outline[i], outline[(i + 1) % n]]
      const out = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] }
      const [u, v] = [out(p, q), out(q, t)]
      const mid: P2 = [q[0] - (r * (u[0] + v[0])) / (1 + u[0] * v[0] + u[1] * v[1]), q[1] - (r * (u[1] + v[1])) / (1 + u[0] * v[0] + u[1] * v[1])]
      for (let k = 0; k <= ARC; k++) {
        const w = unit([u[0] + ((v[0] - u[0]) * k) / ARC, u[1] + ((v[1] - u[1]) * k) / ARC, 0])
        ring.push({ p: [mid[0] + r * w[0], mid[1] + r * w[1]], n: [w[0], w[1]] })
      }
    }
    const c = Math.min(r, (z1 - z0) / 4)
    const inner = ring.map(({ p, n: m }): P2 => [p[0] - m[0] * c, p[1] - m[1] * c])
    const [cx, cy] = [outline.reduce((a, p) => a + p[0], 0) / n, outline.reduce((a, p) => a + p[1], 0) / n]
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length
      const [a, b] = [ring[i], ring[j]]
      const [na, nb]: V3[] = [[a.n[0], a.n[1], 0], [b.n[0], b.n[1], 0]]
      this.quad([a.p[0], a.p[1], z0 + c], na, [b.p[0], b.p[1], z0 + c], nb, [b.p[0], b.p[1], z1 - c], nb, [a.p[0], a.p[1], z1 - c], na, s)
      for (const [z, edge, up] of [[z0, z0 + c, -1], [z1, z1 - c, 1]]) {
        const f: V3 = [0, 0, up]
        this.quad([a.p[0], a.p[1], edge], na, [b.p[0], b.p[1], edge], nb, [...inner[j], z], f, [...inner[i], z], f, s)
        this.tri([cx, cy, z], f, [...inner[i], z], f, [...inner[j], z], f, s)
      }
    }
  }
  box(x: number, y: number, z0: number, z1: number, w: number, h: number, s: number, r = 0.03) {
    this.rod([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]], z0, z1, s, r)
  }
}

/** Half the length of the silicon, and how wide it is. */
const [HALF, WIDE] = [3.1, 5]
/** Nanometres to units: a gate of 20 nm is 1.5 units long. */
const NM = 0.075
export const FINS = [-0.75, 0.75]
export const LAYERS = [0.62, 1.17, 1.72]

/** `cut`: everything in front of the middle of the gate is taken away. */
export function model(shape: Shape, length: number, cut: boolean): Float32Array {
  const m = new Mesh()
  const g = (length * NM) / 2
  const front = cut ? 0 : HALF
  const face = cut ? 0 : g
  const side = 0.24
  const pads: [number, number][] = cut ? [[-HALF + 0.25, -g - side]] : [[-HALF + 0.25, -g - side], [g + side, HALF - 0.25]]
  const spacers: [number, number][] = cut ? [[-g - side, -g]] : [[-g - side, -g], [g, g + side]]
  const wide = 2.8
  m.box(0, -1, -HALF, front, WIDE, 1, S.ground, 0.03)
  for (const x of [-1, 1]) m.box((x * (WIDE + wide)) / 4, 0, -HALF, front, (WIDE - wide) / 2, 0.34, S.glass, 0.015)
  if (shape === 'flat') {
    m.box(0, 0, -HALF, front, wide, 0.34, S.channel, 0.01)
    m.box(0, 0.345, -g, face, WIDE, 0.09, S.skin, 0.01)
    m.box(0, 0.435, -g, face, WIDE, 1.75, S.metal, 0.05)
    for (const [a, b] of spacers) m.box(0, 0.345, a, b, WIDE, 1.72, S.spacer, 0.04)
    for (const [a, b] of pads) m.box(0, 0.3, a, b, wide - 0.25, 0.5, S.grown, 0.12)
  } else if (shape === 'fin') {
    m.box(0, 0, -HALF, front - 0.004, wide, 0.32, S.glass, 0.01)
    for (const x of FINS) {
      const fin = (d: number, up: number): P2[] => [[x - 0.23 - d, up], [x + 0.23 + d, up], [x + 0.17 + d, 1.75 + d], [x - 0.17 - d, 1.75 + d]]
      m.rod(fin(0, 0), -HALF, front, S.channel, 0.06)
      m.rod(fin(0.09, 0.32), -g - 0.02, face - 0.003, S.skin, 0.08)
      for (const [a, b] of pads) m.rod([[x, 0.36], [x + 0.68, 1.12], [x, 1.98], [x - 0.68, 1.12]], a, b, S.grown, 0.07)
    }
    m.box(0, 0.33, -g, face - 0.006, WIDE, 1.95, S.metal, 0.05)
    for (const [a, b] of spacers) m.box(0, 0.33, a, b, WIDE, 1.84, S.spacer, 0.04)
  } else {
    m.box(0, 0, -HALF, front - 0.004, wide, 0.32, S.glass, 0.01)
    for (const y of LAYERS) {
      m.box(0, y, -g - side, cut ? 0 : g + side, 2, 0.2, S.channel, 0.07)
      m.box(0, y - 0.085, -g - 0.02, face - 0.003, 2.17, 0.37, S.skin, 0.12)
    }
    m.box(0, 0.33, -g, face - 0.006, WIDE, 1.95, S.metal, 0.05)
    for (const [a, b] of spacers) m.box(0, 0.33, a, b, WIDE, 1.84, S.spacer, 0.04)
    for (const [a, b] of pads) m.box(0, 0.33, a, b, 2.3, 1.75, S.grown, 0.2)
  }
  return new Float32Array(m.data)
}

/* ------------------------------------------------------------- the electrons */

/** Where an electron crosses the gate: `t` and `u` choose its place, `bad` one as far from the gate as it can be. */
export function lane(shape: Shape, t: number, u: number, bad: boolean): P2 {
  if (shape === 'flat') return [(t - 0.5) * 2.5, bad ? 0.03 + u * 0.09 : 0.27 + u * 0.05]
  if (shape === 'fin') {
    const x = FINS[t < 0.5 ? 0 : 1]
    if (bad) return [x + (u - 0.5) * 0.1, 0.4 + ((t * 2) % 1) * 0.5]
    return [x + (u < 0.5 ? -1 : 1) * 0.15, 0.45 + ((t * 2) % 1) * 1.2]
  }
  const y = LAYERS[Math.min(2, Math.floor(t * 3))]
  return [(u - 0.5) * 1.7, y + (bad ? 0.1 : 0.04 + ((t * 3) % 1) * 0.12)]
}

/* ---------------------------------------------------------------- the picture */

interface View { eye: V3; right: V3; up: V3; to: V3; zoom: number }
const looking = (eye: V3, at: V3, zoom: number): View => {
  const to = unit(sub(at, eye))
  const right = unit(cross(to, [0, 1, 0]))
  return { eye, right, up: cross(right, to), to, zoom }
}
const EYE = looking([0, 5.4, 11.2], [0, 0.22, 0], 3.5)
const LAMP = unit([-5, 8.5, 5])
const FROM = looking([LAMP[0] * 12, LAMP[1] * 12, LAMP[2] * 12], [0, 0.3, 0], 1 / 4.6)

const VIEW = /* glsl */ `
uniform vec3 eye, right, up, to; uniform float zoom, flat_, angle;
vec3 turn(vec3 p) { float c = cos(angle), s = sin(angle); return vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s); }
vec4 seen(vec3 p) {
  vec3 q = p - eye; float z = dot(q, to);
  if (flat_ > .5) return vec4(dot(q, right) * zoom, dot(q, up) * zoom, (z - 12.) / 8., 1.);
  return vec4(dot(q, right) * zoom * .75, dot(q, up) * zoom, (z * 1.2 - 8.), z);
}`
const VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec3 at; layout(location = 1) in vec3 outw; layout(location = 2) in float stuff;
${VIEW}
uniform float dot_, ahead;
out vec3 P, N, Q; flat out float S;
void main() { P = turn(at + vec3(0., 0., ahead)); N = turn(outw); Q = at; S = stuff; gl_Position = seen(P); gl_PointSize = dot_ / gl_Position.w; }`
const FRAG = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 P, N, Q; flat in float S;
uniform vec3 eye, lamp, lright, lup, lto, leye; uniform float lzoom, kind, reach, closed, faint;
uniform sampler2DShadow dark;
out vec4 color;
float rnd(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(rnd(i), rnd(i + vec2(1, 0)), f.x), mix(rnd(i + vec2(0, 1)), rnd(i + 1.), f.x), f.y); }
float soft(float v, float a, float b, float e) { return clamp((v - a) / e, 0., 1.) * clamp((b - v) / e, 0., 1.); }
vec3 room(vec3 d) {
  vec3 l = vec3(.05 + .10 * max(d.y, 0.));
  if (d.y > 0.) {
    float u = d.x / max(d.y, .02), w = d.z / max(d.y, .02);
    l += 3.6 * vec3(1, .97, .92) * soft(u, -1.7, -.1, .3) * soft(w, -.3, 1.6, .3);
    l += 1.4 * vec3(.88, .95, 1.1) * soft(u, .8, 2.2, .3) * soft(w, -1.8, .4, .3);
  }
  // A large pale wall behind the reader, so that faces turned to them are not black.
  if (d.z > 0.) l += .55 * vec3(.95, .97, 1.) * soft(d.x / d.z, -1.6, 1.8, .7) * soft(d.y / d.z, -.5, 1.4, .5);
  return l;
}
float open(vec3 p) {
  vec3 q = p - leye; vec2 at = vec2(dot(q, lright), dot(q, lup)) * lzoom * .5 + .5; float z = (dot(q, lto) - 12.) / 16. + .5;
  float sum = 0., a = rnd(gl_FragCoord.xy) * 6.2832;
  for (int i = 0; i < 24; i++) { float r = sqrt((float(i) + .5) / 24.), t = a + float(i) * 2.39996; sum += texture(dark, vec3(at + .012 * r * vec2(cos(t), sin(t)), z - .004)); }
  return sum / 24.;
}
vec3 film(vec3 x) { return pow(clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }
/* How far a place in the channel is from the nearest gate. */
float away(vec3 q) {
  if (kind < .5) return .34 - q.y;
  if (kind < 1.5) return min(.2 - abs(abs(q.x) - .75), 1.75 - q.y);
  float y = q.y < 1. ? q.y - .62 : q.y < 1.5 ? q.y - 1.17 : q.y - 1.72;
  return min(.1 - abs(y - .1), 1. - abs(q.x));
}
void main() {
  if (S > 8.5) {
    vec2 c = gl_PointCoord * 2. - 1.; float r = dot(c, c); if (r > 1.) discard;
    float up = clamp(dot(normalize(vec3(c.x, -c.y, sqrt(1. - r))), normalize(vec3(-.5, .75, .6))), 0., 1.);
    vec3 b = S > 9.5 ? vec3(1., .42, .12) : vec3(1., .86, .30);
    color = vec4(film(b * (.45 + 1.3 * up) + pow(up, 24.) * .8), faint); return;
  }
  vec3 ray = normalize(P - eye), n = normalize(N);
  if (dot(n, ray) > 0.) n = -n;
  vec3 base; float shine = .05, metal = 0., wide = 1.;
  if (S < .5) { base = vec3(.026, .029, .037); shine = .08; }
  else if (S < 1.5) {
    base = vec3(.022, .15, .50); shine = .06;
    // Closed: where the gate is far and the drain near, the way is not quite shut.
    float hold = away(Q) / .34, hot = closed * clamp(reach * (.35 + 1.25 * hold) - .28, 0., 1.);
    base = mix(base, vec3(.70, .05, .01), hot);
  }
  else if (S < 2.5) { base = vec3(.085, .125, .16); shine = .06; }
  else if (S < 3.5) { base = vec3(.80, .38, .03); shine = .1; metal = .25; }
  else if (S < 4.5) { float g = noise(Q.xy * 26.) * .5 + noise(Q.xz * 40.) * .5; base = vec3(.33, .32, .315) * (.9 + .2 * g); shine = .42; metal = .8; }
  else if (S < 5.5) { base = vec3(.028, .036, .048); shine = .06; }
  else { base = vec3(.05, .16, .30) * (.9 + .2 * noise(Q.xz * 9.)); shine = .10; }
  float facing = max(-dot(n, ray), 0.), lit = open(P + n * .04);
  float around = .20 + .10 * n.y + .10 * max(n.z, 0.);
  around *= .55 + .45 * smoothstep(-1.1, 1.2, P.y);
  float m = shine + (1. - shine) * pow(1. - facing, 5.) * .6;
  vec3 c = base * (1. - metal * .6) * (vec3(1., .96, .9) * max(dot(n, lamp), 0.) * lit * 1.5 + around * vec3(.92, 1., 1.12)) + m * room(reflect(ray, n)) * mix(vec3(1.), base * 2.4, metal) * (.4 + .6 * lit);
  color = vec4(film(c), 1.);
}`

const shader = (gl: WebGL2RenderingContext, kind: number, text: string) => {
  const s = gl.createShader(kind)!
  gl.shaderSource(s, text)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
  return s
}
const DARK = 1024
const KIND: Record<Shape, number> = { flat: 0, fin: 1, sheets: 2 }

export interface Look { shape: Shape; length: number; cut: boolean; angle: number; closed: boolean; /** 0 the drain is far, 1 it reaches through the whole channel. */ reach: number; /** Electrons: x, y, z and 1 for one that should not be there. */ dots: [number, number, number, number][] }
export interface GatePicture { draw: (width: number, height: number, look: Look) => void; free: () => void }

/** Null where the device has no WebGL 2. */
export function gatePicture(canvas: HTMLCanvasElement): GatePicture | null {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true })
  if (!gl) return null
  const program = gl.createProgram()!
  gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, VERT))
  gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'program')
  gl.useProgram(program)
  const at = (name: string) => gl.getUniformLocation(program, name)
  const view = (v: View, flat: number) => {
    gl.uniform3fv(at('eye'), v.eye); gl.uniform3fv(at('right'), v.right); gl.uniform3fv(at('up'), v.up); gl.uniform3fv(at('to'), v.to)
    gl.uniform1f(at('zoom'), v.zoom); gl.uniform1f(at('flat_'), flat)
  }
  const room = () => {
    const [vao, buffer] = [gl.createVertexArray()!, gl.createBuffer()]
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    ;[[0, 3, 0], [1, 3, 12], [2, 1, 24]].forEach(([k, n, o]) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 28, o) })
    return { vao, buffer }
  }
  const [solid, sparks] = [room(), room()]
  let [have, count] = ['', 0]
  const depth = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, depth)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, DARK, DARK, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null)
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  const frame = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0)
  gl.uniform3fv(at('lamp'), LAMP)
  gl.uniform3fv(at('leye'), FROM.eye); gl.uniform3fv(at('lright'), FROM.right); gl.uniform3fv(at('lup'), FROM.up); gl.uniform3fv(at('lto'), FROM.to); gl.uniform1f(at('lzoom'), FROM.zoom)
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.enable(gl.DEPTH_TEST)
  return {
    draw(width, height, l) {
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height }
      const want = `${l.shape} ${l.length} ${l.cut}`
      if (want !== have) {
        const data = model(l.shape, l.length, l.cut)
        gl.bindBuffer(gl.ARRAY_BUFFER, solid.buffer)
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
        have = want
        count = data.length / 7
      }
      gl.uniform1f(at('angle'), l.angle)
      gl.uniform1f(at('ahead'), l.cut ? 1.2 : 0)
      gl.uniform1f(at('kind'), KIND[l.shape])
      gl.uniform1f(at('closed'), l.closed ? 1 : 0)
      gl.uniform1f(at('reach'), l.reach)
      gl.uniform1f(at('dot_'), height * 0.3)
      gl.uniform1f(at('faint'), 1)
      gl.depthMask(true)
      gl.depthFunc(gl.LESS)
      // First from the lamp: whatever it sees is lit.
      gl.bindTexture(gl.TEXTURE_2D, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
      gl.viewport(0, 0, DARK, DARK)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      view(FROM, 1)
      gl.bindVertexArray(solid.vao)
      gl.drawArrays(gl.TRIANGLES, 0, count)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.bindTexture(gl.TEXTURE_2D, depth)
      gl.viewport(0, 0, width, height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      view(EYE, 0)
      gl.drawArrays(gl.TRIANGLES, 0, count)
      if (!l.dots.length) return
      // Electrons inside the silicon shine through it faintly, those outside are bright.
      gl.bindVertexArray(sparks.vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, sparks.buffer)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(l.dots.flatMap(([x, y, z, bad]) => [x, y, z, 0, 1, 0, bad ? 10 : 9])), gl.DYNAMIC_DRAW)
      gl.depthMask(false)
      gl.depthFunc(gl.GREATER)
      gl.uniform1f(at('faint'), 0.7)
      gl.drawArrays(gl.POINTS, 0, l.dots.length)
      gl.depthFunc(gl.LEQUAL)
      gl.uniform1f(at('faint'), 1)
      gl.drawArrays(gl.POINTS, 0, l.dots.length)
    },
    free() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
