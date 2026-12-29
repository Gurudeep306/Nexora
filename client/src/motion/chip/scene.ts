/*
  Where everything inside a circuit is, however deep: a gate is a tile in its
  circuit, what is inside it stands within that tile, and so on down to the
  silicon of one transistor. A path names a place: "" the whole circuit, "g2"
  a gate, "g2/g1" a gate in it, "g2/g1#n0" a transistor.
*/
import { cmos, FET, type Cmos, type Fet } from './cmos.ts'
import { inside, type Circuit, type Gate } from './net.ts'
import { PARTS, type Part } from './parts.ts'
import { place, type Laid, type Node, type Pt } from './place.ts'
import { route, type End, type Net, type Rect, type Side } from './route.ts'

export interface Plan { circuit: Circuit; laid: Laid }
/** The circuit with the inputs of every gate in the order in which they stand. */
export function plan(c: Circuit): Plan {
  if (c.board) return board(c)
  const laid = place(c)
  const by = new Map(laid.nodes.map((n) => [n.id, n]))
  return { laid, circuit: { ...c, gates: c.gates.map((g) => ({ ...g, in: by.get(g.id)!.from })) } }
}
const boards = new WeakMap<Circuit, Plan>()
/** A switch or a lamp on a board. */
const KEY = 4
const spotOn = (r: Rect, side: Side, along: number): Pt => (side === 'l' ? [r.x, r.y + along] : side === 'r' ? [r.x + r.w, r.y + along] : side === 't' ? [r.x + along, r.y] : [r.x + along, r.y + r.h])
const turn = (s: Side): Side => (s === 'l' ? 'r' : s === 'r' ? 'l' : s)
/** The parts stand where the board says; only the wires are worked out. */
function board(c: Circuit, part?: Part): Plan {
  if (boards.has(c)) return boards.get(c)!
  const b = c.board!
  const from = new Map<string, End>()
  const to = new Map<string, End[]>()
  const nodes: Node[] = []
  const goes = (net: string, e: End) => { if (net !== '0' && net !== '1') to.set(net, [...(to.get(net) ?? []), e]) }
  const corner = (id: string) => { const at = b.at[id]; if (!at) throw new Error(`${id} has no place on the board.`); return at }
  const edge = (name: string): End => { const [side, along] = part!.pins[name]; return { side, at: spotOn({ x: 0, y: 0, w: b.w, h: b.h }, side, along * part!.scale) } }
  const inward = (e: End): End => ({ at: e.at, side: ({ l: 'r', r: 'l', t: 'b', b: 't' } as const)[e.side] })
  for (const n of c.ins) {
    const key: Rect = part ? { x: edge(n).at[0], y: edge(n).at[1], w: 0, h: 0 } : { x: corner(n)[0], y: corner(n)[1], w: KEY, h: KEY }
    const end = part ? inward(edge(n)) : { side: b.sides?.[n] ?? 'b', at: spotOn(key, b.sides?.[n] ?? 'b', KEY / 2) }
    from.set(n, end)
    nodes.push({ id: n, kind: 'in', name: n, ...key, pins: [], from: [], tip: end.at })
  }
  for (const g of c.gates) {
    const [x, y, flip] = corner(g.id)
    const { rect, pins, tips } = body(g, x, y, !!flip)
    g.in.forEach((n, i) => goes(n, pins[i]))
    tips.forEach((t) => from.set(t.net, t.end))
    nodes.push({ id: g.id, kind: 'gate', name: g.id, op: g.op, ...rect, pins: pins.map((p) => p.at), from: g.in, tip: tips[0].end.at, ...(g.out ? { tips: tips.map((t) => ({ net: t.net, at: t.end.at })) } : {}), ...(flip ? { flip: true } : {}) })
  }
  for (const o of c.outs) {
    const id = `out:${o.name}`
    const lamp: Rect = part ? { x: edge(o.name).at[0], y: edge(o.name).at[1], w: 0, h: 0 } : { x: corner(id)[0], y: corner(id)[1], w: KEY, h: KEY }
    const end = part ? inward(edge(o.name)) : { side: b.sides?.[id] ?? 't', at: spotOn(lamp, b.sides?.[id] ?? 't', KEY / 2) }
    goes(o.from, end)
    nodes.push({ id, kind: 'out', name: o.name, ...lamp, pins: [end.at], from: [o.from], tip: end.at })
  }
  const nets: Net[] = [...to].map(([net, ends]) => ({ net, from: from.get(net)!, to: ends }))
  const wires = route(nets, nodes.filter((n) => n.w), b.w, b.h)
  const got: Plan = { circuit: c, laid: { w: b.w, h: b.h, nodes, wires, board: true, tags: b.tags, face: b.face } }
  boards.set(c, got)
  return got
}
/** The tile of a gate or a block, on whole units, so that every pin is on the grid. */
function body(g: Gate, x: number, y: number, flip: boolean): { rect: Rect; pins: End[]; tips: { net: string; end: End }[] } {
  const part: Part | undefined = PARTS[g.op]
  const [w, h] = part?.size ?? [6, 2 * (g.in.length + 1)]
  const rect = { x, y, w, h }
  const end = (side: Side, along: number): End => { const s = flip ? turn(side) : side; return { side: s, at: spotOn(rect, s, flip && (side === 't' || side === 'b') ? w - along : along) } }
  if (!part) return { rect, pins: g.in.map((_, i) => end('l', 2 * (i + 1))), tips: [{ net: g.id, end: end('r', h / 2) }] }
  return { rect, pins: part.circuit.ins.map((n) => end(...part.pins[n])), tips: part.circuit.outs.map((o, i) => ({ net: g.out![i], end: end(...part.pins[o.name]) })) }
}
/** The same picture seen in a mirror. */
function mirror(p: Plan): Plan {
  const { laid } = p
  const at = ([x, y]: Pt): Pt => [laid.w - x, y]
  return {
    circuit: p.circuit,
    laid: {
      ...laid, tags: laid.tags?.map(([t, x, y]) => [t, laid.w - x, y]),
      nodes: laid.nodes.map((n) => ({ ...n, x: laid.w - n.x - n.w, pins: n.pins.map(at), tip: at(n.tip), tips: n.tips?.map((t) => ({ ...t, at: at(t.at) })), flip: !n.flip })),
      wires: laid.wires.map((w) => ({ ...w, ways: w.ways.map((q) => q.map(at)), dots: w.dots.map(at) })),
    },
  }
}
const plans = new Map<Circuit, [Plan, Plan]>()
export function innerPlan(node: Node): Plan | null {
  const c = inside(node.op!, node.from.length)
  if (!c) return null
  if (!plans.has(c)) { const p = c.board ? board(c, PARTS[node.op!]) : bare(c); plans.set(c, [p, mirror(p)]) }
  return plans.get(c)![node.flip ? 1 : 0]
}
/** Inside a tile there are no switches and no lamps: only the room that gates and wires need. */
function bare(c: Circuit): Plan {
  const { circuit, laid } = plan(c)
  const pts = laid.wires.flatMap((w) => w.ways.flat())
  const gates = laid.nodes.filter((n) => n.kind === 'gate')
  const from = Math.min(...pts.map((p) => p[0])) - 0.2
  const to = Math.max(...pts.map((p) => p[0])) + 0.2
  const top = Math.min(...gates.map((n) => n.y), ...pts.map((p) => p[1])) - 0.6
  const low = Math.max(...gates.map((n) => n.y + n.h), ...pts.map((p) => p[1])) + 0.6
  const at = ([x, y]: Pt): Pt => [x - from, y - top]
  return {
    circuit,
    laid: {
      w: to - from, h: low - top,
      nodes: laid.nodes.map((n) => ({ ...n, x: n.x - from, y: n.y - top, pins: n.pins.map(at), tip: at(n.tip) })),
      wires: laid.wires.map((w) => ({ ...w, ways: w.ways.map((q) => q.map(at)), dots: w.dots.map(at) })),
    },
  }
}
const drawn = new Map<string, Cmos>()
export function innerCmos(node: Node): Cmos {
  const key = `${node.op}${node.from.length}${node.flip ? 'm' : ''}`
  if (!drawn.has(key)) {
    const c = cmos(node.op as 'not', node.from.length)
    const at = ([x, y]: Pt): Pt => [c.w - x, y]
    drawn.set(key, !node.flip ? c : {
      ...c, tip: at(c.tip), pins: c.pins.map(at), fets: c.fets.map((f) => ({ ...f, x: c.w - f.x - FET, flip: true })),
      rails: c.rails.map((r) => ({ ...r, pts: r.pts.map(at) })), leads: c.leads.map((l) => ({ ...l, dot: at(l.dot), ways: l.ways.map((w) => w.map(at)) })),
    })
  }
  return drawn.get(key)!
}

export interface Box { x: number; y: number; w: number; h: number }
/** A scale and the place of the corner: how the inside of a tile lies in it. */
export interface Fit { x: number; y: number; s: number }
export function fitIn(node: Node, w: number, h: number): Fit {
  // A board is its tile, only larger.
  if (PARTS[node.op!]) return { s: node.w / w, x: node.x, y: node.y }
  const s = Math.min((node.w - 1) / w, (node.h - 0.7) / h)
  return { s, x: node.x + (node.w - w * s) / 2, y: node.y + (node.h - h * s) / 2 }
}

export interface Spot { box: Box; node?: Node; fet?: Fet; /** The circuit it stands in, and its own inside. */ around: Plan; within?: Plan; cmos?: Cmos }
export function spot(top: Plan, path: string): Spot | null {
  let at: Fit = { x: 0, y: 0, s: 1 }
  let here: Plan | undefined = top
  let out: Spot = { box: { x: 0, y: 0, w: top.laid.w, h: top.laid.h }, around: top, within: top }
  const [gates, fet] = path.split('#')
  for (const id of gates.split('/').filter(Boolean)) {
    const node: Node | undefined = here?.laid.nodes.find((n) => n.id === id && n.kind === 'gate')
    if (!node || !here) return null
    const within: Plan | null = innerPlan(node)
    const deep = within ? undefined : innerCmos(node)
    out = { box: { x: at.x + node.x * at.s, y: at.y + node.y * at.s, w: node.w * at.s, h: node.h * at.s }, node, around: here, within: within ?? undefined, cmos: deep }
    const f = fitIn(node, (within?.laid ?? deep!).w, (within?.laid ?? deep!).h)
    at = { x: at.x + f.x * at.s, y: at.y + f.y * at.s, s: at.s * f.s }
    here = within ?? undefined
  }
  if (!fet) return out
  const f = out.cmos?.fets.find((q) => q.id === fet)
  return f ? { ...out, fet: f, box: { x: at.x + f.x * at.s, y: at.y + f.y * at.s, w: FET * at.s, h: FET * at.s } } : null
}
export const up = (path: string) => (path.includes('#') ? path.split('#')[0] : path.split('/').slice(0, -1).join('/'))
/** From the whole circuit down to this place. */
export const trail = (path: string): string[] => (path ? [...trail(up(path)), path] : [''])
