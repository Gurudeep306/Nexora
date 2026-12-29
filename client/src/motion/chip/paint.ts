/*
  Paints the circuit on a canvas for one place of the camera. A gate that is
  large enough on the screen opens: its symbol fades and what it is made of
  appears in its place, down to the silicon of one transistor.
*/
import { conducts, FET, nodes, type Cmos, type Fet } from './cmos.ts'
import type { Clock, Scope } from './clock.ts'
import type { Line } from './fault.ts'
import type { Bit, Op } from './net.ts'
import { PARTS } from './parts.ts'
import { innerCmos, innerPlan, fitIn, type Fit, type Plan } from './scene.ts'
import { length, type Node, type Pt } from './place.ts'

export interface Camera { x: number; y: number; k: number }
/** Something on the screen that can be tapped. */
export interface Hit { path: string; input?: string; line?: string; x: number; y: number; w: number; h: number }

const ON = '#ffc53d', OFF = '#6b7e88', INK = '#eef3f5', DIM = '#a9b7bd'
const WRONG = '#ff6b6b'
/** The colours of the groups on a map, and of their gates. */
export const TONES = ['#5fb8ff', '#6fd6a8', '#ff9f6b', '#c79bff', '#ff86ad', '#7fd6dc', '#c3d56a', '#a7aefc']
/** The names of the lines, and the same circuit without the fault. */
export interface Test { lines: Line[]; good: Clock | null }
const FONT = "Inter, system-ui, sans-serif"
const clamp = (v: number) => Math.max(0, Math.min(1, v))
/** 0: closed, only the symbol; 1: open. By the width of the tile on the screen. */
export const opened = (px: number, W: number, H: number, h = px) => Math.max(clamp((px - Math.min(210, W * 0.42, H * 0.7)) / Math.min(130, W * 0.25, H * 0.3)), clamp((h / H - 0.7) / 0.12))
/** A block opens by the share of the view that it fills: it may be large and still only one part of many. */
export function openedAt(node: Node, w: number, h: number, W: number, H: number) {
  const part = PARTS[node.op!]
  if (!part) return opened(w, W, H, h)
  const [from, to] = part.opens ?? [0.48, 0.74]
  // One with many gates opens as soon as they can be told apart.
  return Math.max(clamp((Math.max(w / W, h / H) - from) / (to - from)), part.wide ? clamp((w - part.wide) / 60) : 0)
}

export function paint(g: CanvasRenderingContext2D, W: number, H: number, plan: Plan, clock: Clock, cam: Camera, hover: string | null, test?: Test): Hit[] {
  const hits: Hit[] = []
  g.clearRect(0, 0, W, H)
  g.lineJoin = 'round'
  g.lineCap = 'round'
  grid(g, W, H, cam)
  const at: Fit = { x: W / 2 - cam.x * cam.k, y: H / 2 - cam.y * cam.k, s: cam.k }
  if (test?.good) astray(plan, test.good, at)
  scope(plan, clock.top, at, 1)
  if (test) names(plan, test, at)
  return hits

  function seen(x: number, y: number, w: number, h: number) { return x < W + 20 && y < H + 20 && x + w > -20 && y + h > -20 }

  function scope(p: Plan, s: Scope, f: Fit, alpha: number, tile?: { node: Node; f: Fit }) {
    const P = ([x, y]: Pt): Pt => [f.x + x * f.s, f.y + y * f.s]
    if (tile && !p.laid.board) {
      // From the edge of the tile to where the wires of its inside begin.
      const T = ([x, y]: Pt): Pt => [tile.f.x + x * tile.f.s, tile.f.y + y * tile.f.s]
      p.laid.nodes.filter((n) => n.kind !== 'gate').forEach((n) => {
        const i = p.circuit.ins.indexOf(n.id)
        const net = n.kind === 'out' ? s.nets.get(n.from[0])! : s.nets.get(n.id)!
        const [a, b] = n.kind === 'out' ? [P(n.pins[0]), T(tile.node.tip)] : [T(tile.node.pins[i]), P(n.tip)]
        const m = n.kind === 'out' ? (a[0] + b[0]) / 2 : a[0] + (b[0] - a[0]) * 0.5
        if (n.kind !== 'const') wire([[a[0], a[1]], [m, a[1]], [m, b[1]], [b[0], b[1]]], clock.see(net), f.s, alpha)
      })
    }
    for (const w of p.laid.wires) {
      const net = s.nets.get(w.net)!
      const v = clock.see(net)
      const gone = (clock.now - clock.since(net)) / Math.max(1e-6, s.till.get(w.net)! - net.late)
      const ways = w.ways.map((q) => q.map(P))
      const run = gone < 1
      for (const q of ways) wire(q, run ? ((1 - v) as Bit) : v, f.s, alpha)
      if (run) for (const q of ways) front(q, v, gone * w.long * f.s, f.s, alpha)
      g.globalAlpha = alpha
      g.fillStyle = v && !run ? ON : OFF
      for (const d of w.dots) { const [x, y] = P(d); disc(x, y, Math.max(1.6, Math.min(f.s * 0.2, 5))) }
    }
    const small = f.s * 1.7
    if (small > 6.5) for (const [t, tx, ty] of p.laid.tags ?? []) { const [x, y] = P([tx, ty]); write(t, x, y, Math.min(small, 14), DIM, alpha) }
    if (p.laid.face) face(p, s, P(p.laid.face as unknown as Pt), p.laid.face[2] * f.s, alpha)
    for (const n of p.laid.nodes) {
      const [x, y] = P([n.x, n.y])
      const [w, h] = [n.w * f.s, n.h * f.s]
      if (!seen(x, y, w, h)) continue
      if (n.kind === 'gate') {
        gateTile(n, s, f, alpha, x, y, w, h)
        continue
      }
      if (tile) {
        if (p.laid.board) { edgeName(n, f, P(n.tip), p, alpha); continue }
        const [tx, ty] = P(n.kind === 'out' ? n.pins[0] : n.tip)
        if (f.s > 6) write(n.kind === 'const' ? n.name : '', tx, ty - f.s * 0.9, f.s * 1.1, DIM, alpha)
        continue
      }
      if (n.kind === 'in') key(n, x, y, w, h, clock.key(n.id), alpha)
      else if (n.kind === 'const') plate(n.name, x, y, w, h, alpha)
      else lamp(n, x, y, w, h, clock.see({ net: s.nets.get(n.from[0])!.net, late: s.till.get(n.from[0])! }), alpha)
    }
  }

  /** Under every wire that is not as it should be: a red seam. */
  function astray(p: Plan, good: Clock, f: Fit) {
    const wrong = (net: string) => clock.see(clock.top.nets.get(net)!) !== good.see(good.top.nets.get(net)!)
    const { fault } = clock
    g.globalAlpha = 0.85
    g.strokeStyle = WRONG
    for (const w of p.laid.wires) for (const [i, q] of w.ways.entries()) {
      const branch = fault?.line.at && fault.line.net === w.net && good.see(good.top.nets.get(w.net)!) !== fault.v && endsAt(p, fault.line, q)
      if (!wrong(w.net) && !branch) continue
      // A broken branch is wrong only from where it leaves the others.
      const own = branch && !wrong(w.net) ? leaves(q, w.ways.filter((_, k) => k !== i)) : q
      g.lineWidth = Math.max(4, Math.min(f.s * 0.62, 11))
      trace(own.map(([x, y]) => [f.x + x * f.s, f.y + y * f.s]))
      g.stroke()
    }
  }
  /** Is there nothing in this box around a point: no wire, no switch, no gate? */
  function clear(p: Plan, f: Fit, [x, y]: Pt, w: number, h: number) {
    const [l, r, t, b] = [(x - w - f.x) / f.s, (x + w - f.x) / f.s, (y - h - f.y) / f.s, (y + h - f.y) / f.s]
    const meets = ([a, c]: Pt, [d, e]: Pt) => Math.min(a, d) < r && Math.max(a, d) > l && Math.min(c, e) < b && Math.max(c, e) > t
    return !p.laid.nodes.some((n) => meets([n.x, n.y], [n.x + n.w, n.y + n.h])) && !p.laid.wires.some((k) => k.ways.some((q) => q.some((z, i) => i > 0 && meets(q[i - 1], z))))
  }
  /** Each line with its name, to be tapped; the broken one with the bit it is held at. */
  function names(p: Plan, t: Test, f: Fit) {
    if (f.s < 5.5) return
    for (const l of t.lines) {
      const node = p.laid.nodes.find((n) => n.id === (l.at?.gate ?? l.net))!
      const tip = l.at ? node.pins[l.at.pin] : node.tip
      const lamp = !l.at && p.laid.nodes.find((n) => n.kind === 'out' && n.from[0] === l.net)
      const size = Math.max(9, Math.min(15, f.s * 0.95))
      const held = clock.fault?.line.id === l.id
      // A result: beside the end of its line, on the first spot that no wire crosses. A branch: just inside its gate, where only its own wire is.
      const spots = [[1.15, -0.95], [1.15, 0.95], [1.15, -1.5], [1.15, 1.5], [2, -0.95], [2, 0.95]].map(([a, b]): Pt => [f.x + tip[0] * f.s + size * a, f.y + tip[1] * f.s + size * b])
      const [x, y] = l.at ? [f.x + tip[0] * f.s + size * 0.95, f.y + tip[1] * f.s - size * 0.72] : spots.find((c) => clear(p, f, c, size * (l.name.length * 0.33 + 0.1), size * 0.5)) ?? spots[0]
      if (held) {
        const text = `${l.name} = ${clock.fault!.v}`
        const w = size * (text.length * 0.56 + 0.9)
          // On a small screen there is only a switch to the left of a branch: the name goes over the gate.
        const back = l.at && f.s > 8
        const [cx, cy] = [back ? x - w / 2 + size * 0.7 : x + w / 2 + (l.at ? size * 1.3 : -size * 0.7), y - size * 0.2]
        g.globalAlpha = 1
        round(cx - w / 2, cy - size * 0.75, w, size * 1.5, size * 0.4); g.fillStyle = WRONG; g.fill()
        write(text, cx, cy, size, '#2a0808', 1, 'center', 700)
      } else if (f.s > 8 && l.net !== l.name && !lamp) write(l.name, x, y, l.at ? size * 0.8 : size, INK, 0.85)
      if (f.s > 8 && !lamp && l.net !== l.name) hits.push({ path: '', line: l.id, x: x - 13, y: y - 13, w: 26, h: 22 })
    }
  }
  function wire(q: Pt[], v: Bit, s: number, alpha: number) {
    const w = Math.max(1.1, Math.min(s * 0.17, 4))
    trace(q)
    if (v) { g.globalAlpha = alpha * 0.16; g.strokeStyle = ON; g.lineWidth = w * 4; g.lineCap = 'butt'; g.stroke(); g.lineCap = 'round' }
    g.globalAlpha = alpha
    g.strokeStyle = v ? ON : OFF
    g.lineWidth = w
    g.stroke()
  }
  /** The new value on its way: the wire has it up to here. */
  function front(q: Pt[], v: Bit, far: number, s: number, alpha: number) {
    const out: Pt[] = [q[0]]
    let left = far
    for (let i = 1; i < q.length && left > 0; i++) {
      const d = length([q[i - 1], q[i]])
      const t = d ? Math.min(1, left / d) : 1
      out.push([q[i - 1][0] + (q[i][0] - q[i - 1][0]) * t, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * t])
      left -= d
    }
    wire(out, v, s, alpha)
    if (left > 0) return
    const [x, y] = out.at(-1)!
    g.globalAlpha = alpha * 0.35
    g.fillStyle = v ? ON : DIM
    disc(x, y, Math.max(4, Math.min(s * 0.5, 12)))
    g.globalAlpha = alpha
    g.fillStyle = v ? '#fff1cc' : INK
    disc(x, y, Math.max(2, Math.min(s * 0.24, 5.5)))
  }

  function gateTile(n: Node, s: Scope, f: Fit, alpha: number, x: number, y: number, w: number, h: number) {
    const path = s.path + n.id
    const open = openedAt(n, w, h, W, H)
    const part = PARTS[n.op!]
    if (alpha > 0.5) hits.push({ path, x, y, w, h })
    g.globalAlpha = alpha
    const r = Math.min(w * 0.05, 14)
    const face = g.createLinearGradient(0, y, 0, y + h)
    face.addColorStop(0, open > 0.5 ? '#1c262c' : '#2d3940')
    face.addColorStop(1, open > 0.5 ? '#161e23' : '#212b31')
    round(x, y, w, h, r)
    g.fillStyle = face
    g.fill()
    g.lineWidth = path === hover ? 2 : 1
    g.strokeStyle = path === hover ? '#e8eef0' : '#4a5a63'
    g.stroke()
    if (h > 26) { g.globalAlpha = alpha * 0.5; g.strokeStyle = 'rgb(255 255 255 / 0.16)'; g.lineWidth = 1; trace([[x + r, y + 1.5], [x + w - r, y + 1.5]]); g.stroke() }
    const mark = s.path ? undefined : plan.circuit.marks?.[n.id]
    if (mark !== undefined) { g.globalAlpha = alpha; g.fillStyle = TONES[mark % TONES.length]; const t = Math.max(3, Math.min(f.s * 0.45, 9)); round(x + r, y + t * 0.5, w - 2 * r, t, t / 2); g.fill() }
    // Pads at the edge, where the wires are soldered on.
    g.globalAlpha = alpha
    const pad = Math.max(1.6, Math.min(f.s * 0.26, 6))
    const from = s.arrive.get(n.id)!
    const out = s.nets.get(n.id)!
    g.fillStyle = '#c98f5a'
    for (const [px, py] of [...n.pins, ...(n.tips?.map((t) => t.at) ?? [n.tip])]) g.fillRect(f.x + px * f.s - pad, f.y + py * f.s - pad, pad * 2, pad * 2)
    // A pin that is tied to a fixed bit has no wire; the bit stands beside it.
    n.from.forEach((net, i) => {
      if (net !== '0' && net !== '1') return
      const [px, py] = n.pins[i]
      const [dx, dy] = [px <= n.x ? -1 : px >= n.x + n.w ? 1 : 0, py <= n.y ? -1 : py >= n.y + n.h ? 1 : 0]
      write(net, f.x + (px + dx * 1.1) * f.s, f.y + (py + dy * 1.1) * f.s, Math.min(13, Math.max(7, f.s * 1.5)), DIM, alpha)
    })
    if (open < 1 && part) blockFace(n, part, f, alpha * (1 - open), x, y, w, h)
    if (open < 1 && !part) {
      const a = alpha * (1 - open)
      const [sw, sh] = [f.s * 3.1, f.s * Math.max(2.7, (n.pins.length - 1) * 1.1 + 1.5)]
      const [sx, sy] = [x + w / 2 - sw / 2, y + h / 2 - sh / 2]
      const reach = n.pins.length > 1 ? Math.min(1, (sh * 0.8) / ((n.pins.at(-1)![1] - n.pins[0][1]) * f.s)) : 1
      // One that looks to the left is the same drawing seen in a mirror.
      const M = (q: Pt[]): Pt[] => (n.flip ? q.map(([a, b]) => [2 * x + w - a, b]) : q)
      n.pins.forEach(([, py], i) => {
        const [y0, y1] = [f.y + py * f.s, y + h / 2 + (f.y + py * f.s - y - h / 2) * reach]
        const m = x + f.s * 0.55
        wire(M([[x, y0], [m, y0], [m, y1], [sx + sw * 0.2, y1]]), clock.see(from[i]), f.s, a)
      })
      wire(M([[sx + sw, y + h / 2], [x + w, y + h / 2]]), clock.see(out), f.s, a)
      g.globalAlpha = a
      g.save()
      if (n.flip) { g.translate(2 * x + w, 0); g.scale(-1, 1) }
      symbol(n.op as Op, sx, sy, sw, sh)
      g.restore()
      const size = Math.min(13, f.s * 0.95)
      if (size > 7.5) write(n.op!.toUpperCase(), M([[sx + sw * (n.op === 'not' || n.op === 'buf' ? 0.31 : n.op!.length > 3 ? 0.42 : 0.45), 0]])[0][0], y + h / 2, n.op === 'not' ? size * 0.85 : n.op!.length > 3 ? size * 0.82 : size, INK, a)
    }
    if (open <= 0) return
    const deep = innerPlan(n)
    const c = deep ? deep.laid : innerCmos(n)
    const q = fitIn(n, c.w, c.h)
    const inner: Fit = { x: f.x + q.x * f.s, y: f.y + q.y * f.s, s: f.s * q.s }
    g.save()
    round(x, y, w, h, r)
    g.clip()
    if (deep) scope(deep, s.inner.get(n.id)!, inner, alpha * open, { node: n, f })
    else silicon(n, c as Cmos, path, s, inner, f, alpha * open)
    g.restore()
  }

  /** A closed block: its name, and its pins by name once there is room. */
  function blockFace(n: Node, part: (typeof PARTS)[string], f: Fit, alpha: number, x: number, y: number, w: number, h: number) {
    // A name of two words takes two lines where one would be too small to read.
    const fits = (rows: string[]) => Math.min(26, w / (Math.max(...rows.map((r) => r.length)) * 0.62 + 1), (h * 0.34) / (rows.length > 1 ? 0.85 : 1))
    const words = part.short.split(' ')
    const rows = words.length === 2 && fits([part.short]) < 8 ? words : [part.short]
    const size = Math.min(fits(rows), rows.length > 1 ? 13 : 26)
    rows.forEach((r, i) => write(r, x + w / 2, y + h / 2 + (i - (rows.length - 1) / 2) * size * 1.12, size, INK, alpha, 'center', 650))
    const pin = Math.min(12, f.s * 1.1)
    if (pin < 7) return
    const all = [...n.pins.map((at, i) => ({ at, name: part.circuit.ins[i] })), ...n.tips!.map((t, i) => ({ at: t.at, name: part.circuit.outs[i].name }))]
    for (const { at: [px, py], name } of all) {
      const [sx, sy] = [f.x + px * f.s, f.y + py * f.s]
      const side = px <= n.x + 1e-6 ? 1 : px >= n.x + n.w - 1e-6 ? -1 : 0
      write(name, sx + side * f.s * 0.55, side ? sy : sy + (py <= n.y + 1e-6 ? 1 : -1) * f.s * 1.05, pin, DIM, alpha, side === 1 ? 'left' : side ? 'right' : 'center')
    }
  }
  /** The name of a pin, seen from inside the block. */
  function edgeName(n: Node, f: Fit, [x, y]: Pt, p: Plan, alpha: number) {
    const [px, py] = n.tip
    const side = px <= 0 ? 1 : px >= p.laid.w ? -1 : 0
    const size = Math.min(14, f.s * 1.5)
    if (side) write(n.name, x + side * f.s * 0.8, y - size * 0.8, size, DIM, alpha, side === 1 ? 'left' : 'right')
    else write(n.name, x + size * 0.45, y + (py <= 0 ? 1 : -1) * f.s * 1.4, size, DIM, alpha, 'left')
  }

  /** The transistors of one gate. */
  function silicon(n: Node, c: Cmos, path: string, s: Scope, f: Fit, outer: Fit, alpha: number) {
    const from = s.arrive.get(n.id)!
    const v = from.map((q) => clock.see(q))
    const out = s.nets.get(n.id)!
    const now = nodes(c, v)
    // While the output still has its old value, charge is on its way to or from it.
    const done = clock.see(out)
    const moving = now.get('out') !== null && now.get('out') !== done
    const P = ([x, y]: Pt): Pt => [f.x + x * f.s, f.y + y * f.s]
    const T = ([x, y]: Pt): Pt => [outer.x + x * outer.s, outer.y + y * outer.s]
    for (const l of c.leads) {
      const [a, b] = [T(n.pins[l.by]), P(c.pins[l.by])]
      const m = (a[0] + b[0]) / 2
      wire([a, [m, a[1]], [m, b[1]], b], v[l.by], f.s, alpha)
      for (const w of l.ways) wire(w.map(P), v[l.by], f.s, alpha)
      g.fillStyle = v[l.by] ? ON : OFF
      const [x, y] = P(l.dot)
      disc(x, y, Math.min(f.s * 0.24, 5))
    }
    for (const r of c.rails) {
      const node = now.get(r.node)
      const val = r.node === 'out' ? done : node
      if (val === null) { g.globalAlpha = alpha * 0.55; g.setLineDash([4, 5]); g.strokeStyle = OFF; g.lineWidth = Math.min(f.s * 0.17, 3); trace(r.pts.map(P)); g.stroke(); g.setLineDash([]) }
      else wire(r.pts.map(P), val!, f.s, alpha)
    }
    const [e, t] = [P(c.tip), T(n.tip)]
    const m = (e[0] + t[0]) / 2
    wire([e, [m, e[1]], [m, t[1]], t], done, f.s, alpha)
    if (f.s > 7) for (const [node, text] of [['vdd', 'supply, 1'], ['gnd', 'ground, 0']]) {
      const [x, y] = P(c.rails.find((r) => r.node === node)!.pts[0])
      write(text, x - 8, y, Math.min(12.5, f.s * 1.05), DIM, alpha, 'right')
    }
    for (const q of c.fets) fet(q, `${path}#${q.id}`, conducts(q, v), v[q.by], P([q.x, q.y]), FET * f.s, moving && [now.get(q.ends[0]), now.get(q.ends[1])].every((k) => k !== null), alpha)
  }

  function fet(q: Fet, path: string, on: boolean, plateBit: Bit, [x, y]: Pt, w: number, flows: boolean, alpha: number) {
    if (!seen(x, y, w, w)) return
    if (alpha > 0.5) hits.push({ path, x, y, w, h: w })
    const deep = clamp((w - 150) / 90)
    g.globalAlpha = alpha
    round(x, y, w, w, Math.min(w * 0.08, 10))
    g.fillStyle = on ? '#3a3115' : '#232e35'
    g.fill()
    g.strokeStyle = path === hover ? '#e8eef0' : on ? '#c99a2e' : '#51626b'
    g.lineWidth = path === hover ? 2 : 1.2
    g.stroke()
    const col = on ? ON : DIM
    const X = (u: number) => x + w * u
    const Y = (u: number) => y + w * u
    if (deep < 1) {
      const a = alpha * (1 - deep)
      g.globalAlpha = a
      g.lineWidth = Math.max(1.2, Math.min(w * 0.05, 5))
      // The plate on the left; the way from top to bottom, closed or open like a lever.
      g.strokeStyle = plateBit ? ON : DIM
      trace([[x, Y(0.5)], [X(q.type === 'p' ? 0.22 : 0.36), Y(0.5)]]); g.stroke()
      trace([[X(0.36), Y(0.27)], [X(0.36), Y(0.73)]]); g.stroke()
      if (q.type === 'p') { g.beginPath(); g.arc(X(0.29), Y(0.5), w * 0.065, 0, 7); g.stroke() }
      g.strokeStyle = col
      trace([[X(0.5), y], [X(0.5), Y(0.27)]]); g.stroke()
      trace([[X(0.5), Y(0.73)], [X(0.5), y + w]]); g.stroke()
      trace([[X(0.5), Y(0.73)], [X(on ? 0.5 : 0.74), Y(on ? 0.27 : 0.33)]]); g.stroke()
      if (flows) { g.fillStyle = '#fff1cc'; for (let i = 0; i < 3; i++) disc(X(0.5), Y((clock.now * 2.4 + i / 3) % 1), w * 0.055) }
    }
    if (deep > 0) slice(q, on, plateBit, flows, x, y, w, alpha * deep)
  }

  /** One transistor cut open, seen from the side. */
  function slice(q: Fet, on: boolean, plateBit: Bit, flows: boolean, x: number, y: number, w: number, alpha: number) {
    const n = q.type === 'n'
    const R = (u: number, v: number, a: number, b: number, fill: string, r = 0.01) => { round(x + u * w, y + v * w, a * w, b * w, r * w); g.fillStyle = fill; g.fill() }
    g.globalAlpha = alpha
    R(0.02, 0.02, 0.96, 0.96, '#10171b', 0.05)
    R(0.06, 0.52, 0.88, 0.4, n ? '#3b4a55' : '#4a4358', 0.025) // the body
    const [end, live] = n ? ['#5d8fc4', '#a9d2ff'] : ['#b9739a', '#ffc4e0']
    R(0.1, 0.52, 0.24, 0.17, end, 0.03)
    R(0.66, 0.52, 0.24, 0.17, end, 0.03)
    if (on) R(0.33, 0.52, 0.34, 0.035, live, 0)
    R(0.31, 0.485, 0.38, 0.035, '#dfe9ee', 0) // glass
    R(0.31, 0.33, 0.38, 0.155, plateBit ? '#e0a92f' : '#7b858b', 0.012) // the plate
    R(0.17, 0.3, 0.1, 0.22, '#c98f5a', 0.01)
    R(0.73, 0.3, 0.1, 0.22, '#c98f5a', 0.01)
    // Charges: many and side by side in the two ends; in the channel only while the plate holds them there.
    g.fillStyle = '#0f1518'
    const dot = (u: number, v: number) => disc(x + u * w, y + v * w, w * 0.009)
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) for (const s of [0.125, 0.685]) dot(s + i * 0.031, 0.575 + j * 0.04)
    // The upper end of the drawing's transistor is the left one here.
    const go = flows ? (clock.now * 0.9) % 1 : 0
    if (on) for (let i = 0; i < 9; i++) dot(0.345 + (((i + go * 9 * (n ? -1 : 1)) % 9 + 9) % 9) * 0.0345, 0.538)
    const size = Math.max(10, Math.min(15, w * 0.036))
    const T = (t: string, u: number, v: number, c = INK) => write(t, x + u * w, y + v * w, size, c, alpha)
    T(plateBit ? 'gate plate: 1' : 'gate plate: 0', 0.5, 0.41, plateBit ? '#221804' : '#0f1518')
    T('source', q.type === 'n' ? 0.78 : 0.22, 0.25)
    T('drain', q.type === 'n' ? 0.22 : 0.78, 0.25)
    T('thin glass', 0.5, 0.2, DIM)
    g.globalAlpha = alpha * 0.7
    g.strokeStyle = DIM
    g.lineWidth = 1
    trace([[x + w * 0.5, y + w * 0.225], [x + w * 0.5, y + w * 0.29]]); g.stroke()
    T(on ? `channel of ${n ? 'electrons' : 'holes'}` : 'no channel', 0.5, 0.755, on ? live : INK)
    T(n ? 'silicon with few free electrons' : 'silicon with few holes', 0.5, 0.86, DIM)
  }

  function key(n: Node, x: number, y: number, w: number, h: number, v: Bit, alpha: number) {
    hits.push({ path: '', input: n.id, x: x - 6, y: y - 6, w: w + 12, h: h + 12 })
    g.globalAlpha = alpha
    const press = v ? h * 0.05 : 0
    round(x, y + h * 0.07, w, h, w * 0.18); g.fillStyle = '#0c1114'; g.fill()
    round(x, y + press, w, h, w * 0.18)
    const c = g.createLinearGradient(0, y, 0, y + h)
    c.addColorStop(0, v ? '#ffd977' : '#3a4850')
    c.addColorStop(1, v ? '#f0a91c' : '#27333a')
    g.fillStyle = c; g.fill()
    g.lineWidth = hover === `in:${n.id}` ? 2 : 1
    g.strokeStyle = hover === `in:${n.id}` ? '#fff' : v ? '#ffe7ae' : '#5a6b74'
    g.stroke()
    const size = Math.max(9, Math.min(17, h * 0.36))
    // A longer name does not fit into a small switch: it stands above.
    if (h < 34 && n.name.length > 2) { write(n.name, x + w / 2, y - 7, h < 16 ? 9.5 : 11, INK, alpha); return }
    if (h < 23) { write(n.name, x + w / 2, y + press + h * 0.52, Math.max(7, h * 0.5), v ? '#2c2005' : INK, alpha); return }
    write(n.name, x + w / 2, y + press + h * 0.31, size * 0.92, v ? '#4a3607' : DIM, alpha)
    write(String(v), x + w / 2, y + press + h * 0.69, size * 1.08, v ? '#1b1405' : INK, alpha, 'center', 700)
  }
  function lamp(n: Node, x: number, y: number, w: number, h: number, v: Bit, alpha: number) {
    const [cx, cy, r] = [x + w / 2, y + h / 2, w * 0.46]
    if (v) for (const [k, a] of [[1.75, 0.1], [1.35, 0.18]]) { g.globalAlpha = alpha * a; g.fillStyle = ON; disc(cx, cy, r * k) }
    g.globalAlpha = alpha
    g.beginPath(); g.arc(cx, cy, r, 0, 7)
    const c = g.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r)
    c.addColorStop(0, v ? '#fff3cf' : '#46555e')
    c.addColorStop(1, v ? '#f5b021' : '#1f292f')
    g.fillStyle = c; g.fill()
    g.lineWidth = 1.2; g.strokeStyle = v ? '#ffe7ae' : '#5a6b74'; g.stroke()
    const size = Math.max(9, Math.min(17, h * 0.36))
    if (h < 34 && n.name.length > 2) { write(n.name, cx, y - 7, h < 16 ? 9.5 : 11, INK, alpha); return }
    if (h < 23) { write(n.name, cx, cy, Math.max(7, Math.min(h * 0.46, (w * 1.5) / n.name.length)), v ? '#2c2005' : INK, alpha); return }
    write(n.name, cx, cy - h * 0.18, Math.min(size * 0.92, (w * 1.3) / n.name.length), v ? '#4a3607' : DIM, alpha)
    write(String(v), cx, cy + h * 0.2, size * 1.08, v ? '#1b1405' : INK, alpha, 'center', 700)
  }
  /** A display of seven segments, joined to the lamps a to g. */
  function face(p: Plan, s: Scope, [x, y]: Pt, w: number, alpha: number) {
    const h = w * 1.75
    g.globalAlpha = alpha
    round(x, y, w, h, w * 0.1); g.fillStyle = '#0b1013'; g.fill()
    g.strokeStyle = '#4a5a63'; g.lineWidth = 1; g.stroke()
    const [l, r, t, m, b, d] = [x + w * 0.24, x + w * 0.76, y + h * 0.15, y + h * 0.5, y + h * 0.85, w * 0.055]
    const bars: Record<string, [Pt, Pt]> = { a: [[l, t], [r, t]], b: [[r, t], [r, m]], c: [[r, m], [r, b]], d: [[l, b], [r, b]], e: [[l, m], [l, b]], f: [[l, t], [l, m]], g: [[l, m], [r, m]] }
    for (const o of p.circuit.outs) {
      if (!bars[o.name]) continue
      const [[x0, y0], [x1, y1]] = bars[o.name]
      const v = clock.see({ net: s.nets.get(o.from)!.net, late: s.till.get(o.from)! })
      const flat = y0 === y1
      const q: Pt[] = flat ? [[x0 + d, y0], [x0 + 2 * d, y0 - d], [x1 - 2 * d, y0 - d], [x1 - d, y0], [x1 - 2 * d, y0 + d], [x0 + 2 * d, y0 + d]] : [[x0, y0 + d], [x0 + d, y0 + 2 * d], [x0 + d, y1 - 2 * d], [x0, y1 - d], [x0 - d, y1 - 2 * d], [x0 - d, y0 + 2 * d]]
      trace(q)
      g.closePath()
      g.fillStyle = v ? ON : '#1f292f'
      if (v) { g.strokeStyle = ON; g.globalAlpha = alpha * 0.22; g.lineWidth = d * 1.6; g.stroke(); g.globalAlpha = alpha }
      g.fill()
      const size = Math.min(15, w * 0.085)
      if (size > 6.5) write(o.name, (x0 + x1) / 2 + (flat ? 0 : (x0 === l ? -1 : 1) * d * 2.4), (y0 + y1) / 2 + (flat ? (o.name === 'd' ? 1 : -1) * d * 2.4 : 0), size, DIM, alpha)
      g.globalAlpha = alpha
    }
  }
  function plate(t: string, x: number, y: number, w: number, h: number, alpha: number) {
    g.globalAlpha = alpha
    round(x, y, w, h, 3); g.strokeStyle = '#5a6b74'; g.setLineDash([3, 3]); g.lineWidth = 1; g.stroke(); g.setLineDash([])
    write(t, x + w / 2, y + h / 2, Math.max(9, Math.min(17, h * 0.4)), INK, alpha, 'center', 700)
  }

  function symbol(op: Op, x: number, y: number, w: number, h: number) {
    const ring = ['nand', 'nor', 'xnor', 'not'].includes(op)
    const r = ring ? w * 0.065 : 0
    const e = x + w - r * 2
    const m = y + h / 2
    const kind = op.replace('xn', 'x').replace(/^n(?!ot)/, '')
    g.beginPath()
    if (kind === 'not' || kind === 'buf') { g.moveTo(x, y); g.lineTo(e, m); g.lineTo(x, y + h) }
    else if (kind === 'and') { const s = x + (e - x) * 0.45; g.moveTo(x, y); g.lineTo(s, y); g.bezierCurveTo(e, y, e, m - h * 0.22, e, m); g.bezierCurveTo(e, m + h * 0.22, e, y + h, s, y + h); g.lineTo(x, y + h) }
    else { g.moveTo(x, y); g.bezierCurveTo(x + (e - x) * 0.55, y, x + (e - x) * 0.85, y + h * 0.25, e, m); g.bezierCurveTo(x + (e - x) * 0.85, y + h * 0.75, x + (e - x) * 0.55, y + h, x, y + h); g.quadraticCurveTo(x + w * 0.22, m, x, y) }
    g.closePath()
    g.fillStyle = '#3b4a53'
    g.fill()
    g.strokeStyle = '#dbe4e8'
    g.lineWidth = Math.max(1, Math.min(w * 0.028, 3))
    g.stroke()
    if (kind === 'xor') { g.beginPath(); g.moveTo(x - w * 0.11, y); g.quadraticCurveTo(x + w * 0.11, m, x - w * 0.11, y + h); g.stroke() }
    if (ring) { g.beginPath(); g.arc(e + r, m, r, 0, 7); g.fill(); g.stroke() }
  }

  function write(t: string, x: number, y: number, size: number, color: string, alpha: number, align: CanvasTextAlign = 'center', weight = 600) {
    if (!t || size < 6) return
    g.globalAlpha = alpha
    g.font = `${weight} ${size}px ${FONT}`
    g.textAlign = align
    g.textBaseline = 'middle'
    g.fillStyle = color
    g.fillText(t, x, y)
  }
  function trace(q: Pt[]) { g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))) }
  function disc(x: number, y: number, r: number) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
  function round(x: number, y: number, w: number, h: number, r: number) { g.beginPath(); g.roundRect(x, y, w, h, r) }
}

const endsAt = (p: Plan, l: Line, q: Pt[]) => { const [x, y] = p.laid.nodes.find((n) => n.id === l.at!.gate)!.pins[l.at!.pin]; const e = q.at(-1)!; return Math.abs(e[0] - x) < 1e-6 && Math.abs(e[1] - y) < 1e-6 }
/** The end of a way from the last point that it shares with another. */
function leaves(q: Pt[], others: Pt[][]): Pt[] {
  const on = ([x, y]: Pt) => others.some((o) => o.some((b, i) => { if (!i) return false; const a = o[i - 1]; return x >= Math.min(a[0], b[0]) - 1e-6 && x <= Math.max(a[0], b[0]) + 1e-6 && y >= Math.min(a[1], b[1]) - 1e-6 && y <= Math.max(a[1], b[1]) + 1e-6 }))
  for (let i = q.length - 1; i > 0; i--) if (on(q[i - 1])) {
    // The two may still run together for a part of this piece.
    let [low, high] = [0, 1]
    const at = (t: number): Pt => [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * t, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * t]
    for (let k = 0; k < 20; k++) { const m = (low + high) / 2; if (on(at(m))) low = m; else high = m }
    return [at(low), ...q.slice(i)]
  }
  return q
}
/** Holes of a board, a little brighter where the eye is; it says how far the camera has moved. */
function grid(g: CanvasRenderingContext2D, W: number, H: number, cam: Camera) {
  const step = 2 * 4 ** Math.round(Math.log(26 / (2 * cam.k)) / Math.log(4)) * cam.k
  g.fillStyle = 'rgb(255 255 255 / 0.05)'
  const [ox, oy] = [(((W / 2 - cam.x * cam.k) % step) + step) % step, (((H / 2 - cam.y * cam.k) % step) + step) % step]
  for (let x = ox; x < W; x += step) for (let y = oy; y < H; y += step) g.fillRect(x - 0.8, y - 0.8, 1.6, 1.6)
}

/** Signals over the last while, as an oscilloscope shows them. */
export function paintWave(g: CanvasRenderingContext2D, W: number, H: number, clock: Clock, rows: { name: string; net: string }[], span: number, rest: string[]) {
  g.clearRect(0, 0, W, H)
  const left = Math.min(120, Math.max(44, ...rows.map((r) => { g.font = `600 13px ${FONT}`; return g.measureText(r.name).width + 18 })))
  const high = H / rows.length
  const X = (t: number) => W - 8 - (clock.now - t) * ((W - left - 8) / span)
  g.strokeStyle = 'rgb(255 255 255 / 0.07)'
  g.lineWidth = 1
  for (let t = Math.ceil(clock.now - span), every = span > 40 ? 9 : 1; t <= clock.now; t += t % every ? 1 : every) if (!(t % every)) { g.beginPath(); g.moveTo(X(t), 0); g.lineTo(X(t), H); g.stroke() }
  rows.forEach((r, i) => {
    const [top, low] = [high * i + high * 0.22, high * i + high * 0.78]
    const y = (v: Bit) => (v ? top : low)
    g.font = `600 13px ${FONT}`
    g.textBaseline = 'middle'
    g.fillStyle = rest.includes(r.net) ? ON : INK
    g.fillText(r.name, 2, (top + low) / 2)
    const h = clock.history(r.net).filter(([t], k, a) => (a[k + 1]?.[0] ?? Infinity) > clock.now - span && t <= clock.now)
    g.beginPath()
    h.forEach(([t, v], k) => {
      const x = Math.max(left, X(t))
      if (k) g.lineTo(x, y(v))
      else g.moveTo(left, y(v))
      g.lineTo(k + 1 < h.length ? Math.max(left, X(h[k + 1][0])) : W - 8, y(v))
    })
    g.strokeStyle = rest.includes(r.net) ? ON : '#cdd8dd'
    g.lineWidth = 2
    g.lineJoin = 'miter'
    g.stroke()
  })
}

/** Two circuits that got the same change at the same moment: when each of their lamps moved, and when the last one did. */
export interface Lane { name: string; clock: Clock; lamps: string[] }
export function paintRace(g: CanvasRenderingContext2D, W: number, H: number, lanes: Lane[], t0: number, span: number) {
  g.clearRect(0, 0, W, H)
  const small = W < 420
  const left = small ? 12 : 128
  const X = (t: number) => left + (t / span) * (W - left - 16)
  const high = (H - 22) / lanes.length
  const T = (t: string, x: number, y: number, size: number, c: string, align: CanvasTextAlign = 'left', weight = 600) => { g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y) }
  for (let t = 0; t <= span; t++) {
    g.fillStyle = 'rgb(255 255 255 / 0.08)'
    g.fillRect(X(t), 0, 1, H - 20)
    if (!small || t % 2 === 0) T(String(t), X(t), H - 9, 11.5, DIM, 'center', 500)
  }
  lanes.forEach((l, i) => {
    const mid = high * i + high * (small ? 0.68 : 0.5)
    const now = Math.max(0, Math.min(span, l.clock.now - t0))
    const moves = l.lamps.flatMap((net) => { const h = l.clock.history(net).filter(([t], k) => k && t > t0 + 1e-6 && t <= l.clock.now); return h.length ? [h.at(-1)![0] - t0] : [] })
    const done = l.clock.still
    const last = Math.max(0, ...moves)
    T(l.name, small ? left : 4, small ? high * i + 11 : mid - (done ? 8 : 0), 13, INK)
    if (done) T(moves.length ? `done after ${+last.toFixed(1)}` : 'no lamp moved', small ? W - 12 : 4, small ? high * i + 11 : mid + 9, 12, ON, small ? 'right' : 'left')
    g.fillStyle = 'rgb(255 255 255 / 0.07)'
    g.beginPath(); g.roundRect(X(0), mid - 3, X(span) - X(0), 6, 3); g.fill()
    const end = done ? last : now
    if (end > 0) { g.fillStyle = done ? '#a8842f' : ON; g.beginPath(); g.roundRect(X(0), mid - 3, X(end) - X(0), 6, 3); g.fill() }
    for (const t of moves) { g.fillStyle = '#fff1cc'; g.beginPath(); g.arc(X(t), mid, 4.5, 0, 7); g.fill() }
  })
}
