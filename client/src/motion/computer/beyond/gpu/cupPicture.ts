/*
  Draws the cup of cup.ts with the graphics processor of the reader's own device, stage by stage as lesson 15-01 tells
  it. The light: one large lamp whose shadow is found by looking from the lamp first, a dark room with soft lamps that
  the glaze mirrors, and a polished table. No library: WebGL 2 as it is.
*/
import { EYE, FROM, LAMP, model, type Mesh, type View } from './cup.ts'

export type Look = 'corners' | 'lines' | 'pixels' | 'nearest' | 'light'

const VIEW = /* glsl */ `
uniform vec3 eye, right, up, to; uniform float zoom, flat_, angle, mirror;
vec3 turn(vec3 p) { float c = cos(angle), s = sin(angle); return vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s); }
vec4 seen(vec3 p) {
  vec3 q = p - eye; float z = dot(q, to);
  if (flat_ > .5) return vec4(dot(q, right) * zoom, dot(q, up) * zoom, (z - 8.) / 8. , 1.);
  return vec4(dot(q, right) * zoom * .75, dot(q, up) * zoom, (z * 1.1 - 4.2), z);
}`
const VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec3 at; layout(location = 1) in vec3 outw; layout(location = 2) in float stuff;
${VIEW}
uniform float dot_;
out vec3 P, N; flat out float S; out float face;
void main() {
  P = turn(at); N = turn(outw); S = stuff;
  face = dot(N, P - eye);
  vec3 q = P; q.y *= mirror;
  gl_Position = seen(q); gl_PointSize = dot_;
}`
const FRAG = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 P, N; flat in float S; in float face;
uniform vec3 eye, lamp, lright, lup, lto, leye; uniform float lzoom, look, mirror;
uniform sampler2DShadow dark;
out vec4 color;
float rnd(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(rnd(i), rnd(i + vec2(1, 0)), f.x), mix(rnd(i + vec2(0, 1)), rnd(i + 1.), f.x), f.y); }
float soft(float v, float a, float b, float e) { return clamp((v - a) / e, 0., 1.) * clamp((b - v) / e, 0., 1.); }
/* What a shiny surface sees in a direction: a dark room, a large soft lamp, a strip of light and a window behind. */
vec3 room(vec3 d) {
  if (d.y < 0.) { float far = 1. / max(-d.y, .03); return vec3(.055, .044, .036) * (1. + 2.2 * soft(d.x * far, -4., 1.5, 2.)); }
  vec3 l = vec3(.03 + .05 * d.y);
  float u = d.x / max(d.y, .02), w = d.z / max(d.y, .02);
  l += 9. * vec3(1, .97, .92) * soft(u, -1.45, -.2, .06) * soft(w, -.4, 1., .06);
  l += 3.4 * vec3(.88, .95, 1.1) * soft(u, .9, 1.7, .06) * soft(w, -1.6, .1, .06);
  if (d.z < 0.) l += .5 * vec3(.85, .93, 1.1) * soft(d.x / -d.z, -1.4, 1.2, .25) * soft(d.y / -d.z, .25, .9, .12);
  return l;
}
float open(vec3 p) {
  vec3 q = p - leye; vec2 at = vec2(dot(q, lright), dot(q, lup)) * lzoom * .5 + .5; float z = (dot(q, lto) - 8.) / 16. + .5;
  if (abs(at.x - .5) > .47 || abs(at.y - .5) > .47) return 1.;
  // Many looks round the place: the lamp is large, so its shadow is soft, and softer farther from what throws it.
  float sum = 0., a = rnd(gl_FragCoord.xy) * 6.2832, wide = .008 + .010 * smoothstep(0., 1.2, length(p.xz) - 1.6);
  for (int i = 0; i < 40; i++) { float r = sqrt((float(i) + .5) / 40.), t = a + float(i) * 2.39996; sum += texture(dark, vec3(at + wide * r * vec2(cos(t), sin(t)), z - .0045)); }
  return sum / 40.;
}
vec3 film(vec3 x) { x *= .92; return pow(clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }
void main() {
  if (look < 1.5) { color = vec4(.62, .8, 1., face < 0. ? .95 : .22); return; }
  vec3 ray = normalize(P - eye), n;
  bool table = S < .5;
  if (look < 3.5) {
    n = normalize(cross(dFdx(P), dFdy(P)));
    vec3 c = S < 1.5 ? vec3(.06, .2, .45) : S < 2.5 ? vec3(.55, .54, .5) : vec3(.14, .06, .03);
    color = vec4(film(c * (.25 + .75 * abs(dot(n, lamp)))), 1.); return;
  }
  if (mirror < 0.) ray = normalize(vec3(P.x, P.y, P.z) - vec3(eye.x, -eye.y, eye.z));
  n = normalize(N);
  float g = 1.;
  if (table) {
    // Boards of dark wood: long, slightly crooked grain.
    vec2 q = P.xz + vec2(40.); float board = floor(q.y / 1.9); q.x += board * 7.3;
    float ring = noise(vec2(q.x * .35, q.y * 5. + board * 9.) + noise(vec2(q.x * .8, q.y * 1.5)) * 1.6);
    float fine = noise(vec2(q.x * 3.5, q.y * 95.)), pore = smoothstep(.72, .9, noise(vec2(q.x * 9., q.y * 160.)));
    float gap = smoothstep(.012, .03, min(fract(q.y / 1.9), 1. - fract(q.y / 1.9)) * 1.9);
    g = (.55 + .75 * ring + .25 * fine) * (1. - .45 * pore) * mix(.25, 1., gap) * (.85 + .3 * rnd(vec2(board, 3.)));
    n = normalize(vec3(.03 * (fine - .5), 1., .10 * (fine - .5)));
  }
  if (dot(n, ray) > 0.) n = -n;
  float facing = -dot(n, ray), reach = length(P.xz), lit = open(P + n * .03);
  float around = .17 + .13 * n.y;
  if (table) around *= .3 + .7 * smoothstep(1.3, 3.4, reach);
  else if (P.y < .55 && reach < 1.8) around *= .45 + .55 * smoothstep(.75, 1.7, reach);
  else if (S < 1.5 && n.y < 0.) around *= .8;
  if (S > 1.5 && P.y > .9 && reach < 1.32) around *= .72 + .28 * smoothstep(1.4, 1.8, P.y);
  vec3 base = table ? vec3(.115, .052, .024) * g : S < 1.5 ? vec3(.010, .045, .11) : S < 2.5 ? vec3(.62, .6, .56) : vec3(.030, .0105, .0035);
  vec3 b = reflect(ray, n);
  float shine = (table ? .02 : .045), m = shine + (1. - shine) * pow(1. - facing, 5.) * (table ? .35 : .8);
  vec3 sees = room(b);
  if (table) sees = min(sees, vec3(1.6));
  if (S > 2.5) sees *= vec3(.34, .27, .2);
  // The saucer seen in the glaze of the cup, near its foot.
  if (S < 1.5 && S > .5 && b.y < 0.) { float to = P.y / -b.y; float r = length(P.xz + b.xz * to); sees = mix(sees, vec3(.6, .58, .55) * (.35 + .65 * lit), 1. - smoothstep(1.85, 2.05, r)); }
  vec3 c = base * (vec3(1., .96, .9) * max(dot(n, lamp), 0.) * lit * 2.7 + around * vec3(.92, 1., 1.14)) + m * sees * (table ? .35 + .65 * lit : 1.);
  color = vec4(film(c), table ? .945 : 1.);
  if (mirror < 0.) color.rgb *= 1. - smoothstep(0., 1.9, P.y) * .75;
}`

const shader = (gl: WebGL2RenderingContext, kind: number, text: string) => {
  const s = gl.createShader(kind)!
  gl.shaderSource(s, text)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
  return s
}
const DARK = 1024

export interface CupPicture { draw: (width: number, height: number, angle: number, look: Look, round: number) => void; free: () => void }

/** Null where the device has no WebGL 2. */
export function cupPicture(canvas: HTMLCanvasElement): CupPicture | null {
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
  const load = (m: Mesh) => {
    const vao = gl.createVertexArray()!
    gl.bindVertexArray(vao)
    // A corner is stored once for each triangle, so that it can carry what the triangle is made of.
    const data = new Float32Array(m.tri.flatMap((t, i) => t.flatMap((c) => [...m.at[c], ...m.out[c], m.stuff[i]])))
    const lines = m.tri.flatMap((_, i) => [3 * i, 3 * i + 1, 3 * i + 1, 3 * i + 2, 3 * i + 2, 3 * i])
    const [vb, eb] = [gl.createBuffer(), gl.createBuffer()]
    gl.bindBuffer(gl.ARRAY_BUFFER, vb)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(lines), gl.STATIC_DRAW)
    ;[[0, 3, 0], [1, 3, 12], [2, 1, 24]].forEach(([k, n, o]) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 28, o) })
    return { vao, count: 3 * m.tri.length, lines: lines.length }
  }
  const kept = new Map<number, ReturnType<typeof load>>()
  const cup = (round: number) => { let c = kept.get(round); if (!c) { c = load(model(round)); kept.set(round, c) } return c }
  const R = 60
  const table = load({ at: [[-R, 0, -R], [R, 0, -R], [R, 0, R], [-R, 0, R]], out: [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]], tri: [[0, 1, 2], [0, 2, 3]], stuff: [0, 0] })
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
  const LOOK: Look[] = ['corners', 'lines', 'pixels', 'nearest', 'light']
  return {
    draw(width, height, angle, look, round) {
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height }
      const c = cup(round)
      gl.uniform1f(at('mirror'), 1)
      gl.uniform1f(at('angle'), angle)
      gl.uniform1f(at('dot_'), Math.max(2, height / 170))
      gl.depthMask(true)
      if (look === 'light') {
        // First from the lamp: whatever it sees is lit, all the rest lies in the shadow.
        gl.bindTexture(gl.TEXTURE_2D, null)
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
        gl.viewport(0, 0, DARK, DARK)
        gl.enable(gl.DEPTH_TEST)
        gl.clear(gl.DEPTH_BUFFER_BIT)
        gl.uniform1f(at('look'), 0)
        view(FROM, 1)
        gl.bindVertexArray(c.vao)
        gl.drawArrays(gl.TRIANGLES, 0, c.count)
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        gl.bindTexture(gl.TEXTURE_2D, depth)
      } else gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, width, height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      view(EYE, 0)
      gl.uniform1f(at('look'), LOOK.indexOf(look))
      if (look === 'light') {
        // The cup upside down under the table, then the table over it: that is how polished wood mirrors.
        gl.enable(gl.DEPTH_TEST)
        gl.uniform1f(at('mirror'), -1)
        gl.bindVertexArray(c.vao)
        gl.drawArrays(gl.TRIANGLES, 0, c.count)
        gl.clear(gl.DEPTH_BUFFER_BIT)
        gl.uniform1f(at('mirror'), 1)
        gl.uniform1f(at('angle'), 0)
        gl.bindVertexArray(table.vao)
        gl.drawArrays(gl.TRIANGLES, 0, table.count)
        gl.uniform1f(at('angle'), angle)
      }
      if (look === 'light' || look === 'nearest') gl.enable(gl.DEPTH_TEST)
      else gl.disable(gl.DEPTH_TEST)
      gl.bindVertexArray(c.vao)
      if (look === 'corners') gl.drawArrays(gl.POINTS, 0, c.count)
      else if (look === 'lines') gl.drawElements(gl.LINES, c.lines, gl.UNSIGNED_INT, 0)
      else gl.drawArrays(gl.TRIANGLES, 0, c.count)
    },
    free() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
