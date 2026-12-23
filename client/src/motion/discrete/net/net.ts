/*
  Nexora Motion, discrete: the recorder of a net. It works like the other
  structures of ../../record.ts: change it, then take a step.

    const m = motion({ id, eyebrow, title })
    const g = new Net(m, circle(['a', 'b', 'c']), [['a', 'b'], ['b', 'c']])
    g.step('Three dots', 'Two edges join them.')
    g.mark('b', 'now').markEdge('a', 'b', 'on').tag('b', '2')
    g.step('b has degree 2', 'Two edges end at it.')
    return g.done()

  What `m` holds besides (m.table, m.queue, m.set) is drawn under the net and
  recorded by the same steps.
*/
import type { Motion } from '../../record.ts'
import type { NetColour, NetEdge, NetGroup, NetFace, NetLesson, NetNode, NetPicture, NetTone } from './picture.ts'

export type Places = Record<string, [number, number]>
export type Pair = [a: string, b: string, label?: string]

export class Net {
  readonly m: Motion
  readonly directed: boolean
  readonly nodes = new Map<string, NetNode>()
  readonly edges = new Map<string, NetEdge>()
  groups: NetGroup[] = []
  faces: NetFace[] = []
  ring?: string
  private readonly nets: NetPicture[] = []

  constructor(m: Motion, places: Places, edges: Pair[] = [], o: { directed?: boolean } = {}) {
    this.m = m
    this.directed = o.directed ?? false
    for (const [id, at] of Object.entries(places)) this.nodes.set(id, { id, at })
    for (const [a, b, label] of edges) this.join(a, b, { label })
  }

  /** The id of an edge; `k` is 1, 2, … for more edges between the same two dots. */
  edgeId(a: string, b: string, k = 0) {
    const [p, q] = this.directed || a <= b ? [a, b] : [b, a]
    return `${p}>${q}${k ? `#${k}` : ''}`
  }
  node(id: string): NetNode {
    const n = this.nodes.get(id)
    if (!n) throw new Error(`There is no ${id} in the drawing.`)
    return n
  }
  edge(a: string, b: string, k = 0): NetEdge {
    const e = this.edges.get(this.edgeId(a, b, k))
    if (!e) throw new Error(`There is no edge from ${a} to ${b}.`)
    return e
  }
  has(a: string, b: string) {
    return this.edges.has(this.edgeId(a, b))
  }

  add(id: string, at: [number, number], o: Partial<NetNode> = {}) {
    this.nodes.set(id, { id, at, ...o })
    return this
  }
  /** A new edge; the second one between the same dots gets a place of its own. */
  join(a: string, b: string, o: Partial<Omit<NetEdge, 'id' | 'a' | 'b'>> = {}) {
    let k = 0
    while (this.edges.has(this.edgeId(a, b, k))) k++
    const id = this.edgeId(a, b, k)
    const [p, q] = this.directed || a <= b ? [a, b] : [b, a]
    this.edges.set(id, { id, a: p, b: q, directed: this.directed || undefined, ...o })
    return this
  }
  cut(a: string, b: string, k = 0) {
    this.edges.delete(this.edgeId(a, b, k))
    return this
  }
  /** Takes a dot away, with its edges. */
  remove(id: string) {
    this.nodes.delete(id)
    for (const [k, e] of this.edges) if (e.a === id || e.b === id) this.edges.delete(k)
    if (this.ring === id) this.ring = undefined
    this.groups = this.groups.map((g) => ({ ...g, nodes: g.nodes.filter((v) => v !== id) })).filter((g) => g.nodes.length)
    this.faces = this.faces.filter((f) => !f.corners.includes(id))
    return this
  }
  /** Dots glide to new places, and their edges with them. */
  move(places: Places) {
    for (const [id, at] of Object.entries(places)) this.node(id).at = at
    return this
  }

  mark(ids: string | string[], tone: NetTone | null) {
    for (const id of [ids].flat()) this.node(id).tone = tone ?? undefined
    return this
  }
  markEdge(a: string, b: string, tone: NetTone | null, k = 0) {
    this.edge(a, b, k).tone = tone ?? undefined
    return this
  }
  colour(id: string, colour: NetColour | null) {
    this.node(id).colour = colour ?? undefined
    return this
  }
  tag(id: string, text: string | number | null) {
    this.node(id).tag = text === null ? undefined : String(text)
    return this
  }
  label(id: string, text: string) {
    this.node(id).label = text
    return this
  }
  /** Everything back to plain, except what is chosen (`on`). */
  calm(all = false) {
    for (const x of [...this.nodes.values(), ...this.edges.values()]) if (all || x.tone !== 'on') x.tone = undefined
    return this
  }
  neighbours(id: string): string[] {
    return [...this.edges.values()].flatMap((e) => (e.a === id ? [e.b] : !this.directed && e.b === id ? [e.a] : []))
  }

  /** The picture as it is now (for a task the reader taps). */
  picture(): NetPicture {
    return JSON.parse(JSON.stringify({ nodes: [...this.nodes.values()], edges: [...this.edges.values()], groups: this.groups, faces: this.faces, ring: this.ring })) as NetPicture
  }
  step(...note: Parameters<Motion['step']>) {
    this.nets.push(this.picture())
    this.m.step(...note)
    return this
  }
  done(): NetLesson {
    return { ...this.m.done(), nets: this.nets }
  }
}
