/*
  Where everything inside a circuit is, however deep: a gate is a tile in its
  circuit, what is inside it stands within that tile, and so on down to the
  silicon of one transistor. A path names a place: "" the whole circuit, "g2"
  a gate, "g2/g1" a gate in it, "g2/g1#n0" a transistor.
*/
import { cmos, FET, type Cmos, type Fet } from './cmos.ts'
import { inside, type Circuit } from './net.ts'
import { place, type Laid, type Node, type Pt } from './place.ts'

export interface Plan { circuit: Circuit; laid: Laid }
/** The circuit with the inputs of every gate in the order in which they stand. */
export function plan(c: Circuit): Plan {
  const laid = place(c)
  const by = new Map(laid.nodes.map((n) => [n.id, n]))
  return { laid, circuit: { ...c, gates: c.gates.map((g) => ({ ...g, in: by.get(g.id)!.from })) } }
}
const plans = new Map<Circuit, Plan>()
export function innerPlan(node: Node): Plan | null {
  const c = inside(node.op!, node.from.length)
  if (!c) return null
  if (!plans.has(c)) plans.set(c, bare(c))
  return plans.get(c)!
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
  const key = `${node.op}${node.from.length}`
  if (!drawn.has(key)) drawn.set(key, cmos(node.op as 'not', node.from.length))
  return drawn.get(key)!
}

export interface Box { x: number; y: number; w: number; h: number }
/** A scale and the place of the corner: how the inside of a tile lies in it. */
export interface Fit { x: number; y: number; s: number }
export function fitIn(node: Node, w: number, h: number): Fit {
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
